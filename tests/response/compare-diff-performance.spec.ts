import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { test, expect } from '../../playwright';
import {
  closeAllCollections,
  createCollection,
  createRequest,
  selectResponsePaneTab,
  sendRequestAndWaitForResponse
} from '../utils/page/actions';
import { buildCommonLocators } from '../utils/page/locators';

const COLLECTION = 'compare-diff-performance';
const BODY_BYTES = 1024 * 1024;
const RUNS = 20;
const P95_LIMIT_MS = 1000;
const LARGE_BODY_BYTES = 5 * 1024 * 1024;
const LARGE_P_LIMIT_MS = 3000;
const FPS_MIN = 50;

const percentile = (samples: number[], p: number) => {
  const sorted = [...samples].sort((a, b) => a - b);
  return sorted[Math.ceil((p / 100) * sorted.length) - 1];
};

test.describe('Compare runs performance', () => {
  test.setTimeout(5 * 60 * 1000);

  test.afterEach(async ({ page }) => {
    await closeAllCollections(page);
  });

  test('A diff of bodies up to 1 MB renders in under 1 s (p95)', async ({ page, createTmpDir }) => {
    const compare = buildCommonLocators(page).compareDiff;

    await test.step('Create a request that returns a 1 MB body', async () => {
      await createCollection(page, COLLECTION, await createTmpDir(COLLECTION));
      await createRequest(page, 'one-megabyte-body', COLLECTION, {
        url: `http://localhost:8081/api/large-payload?size=${BODY_BYTES}`
      });
    });

    await test.step('Send the request twice so two runs exist', async () => {
      await sendRequestAndWaitForResponse(page, 200);
      await sendRequestAndWaitForResponse(page, 200);
      await selectResponsePaneTab(page, 'Timeline');
    });

    await test.step('Select two runs and time the comparison 20 times', async () => {
      await compare.selectRunsToCompare();
      await expect(compare.compareRunsButton()).toBeEnabled();

      const samples: number[] = [];
      for (let i = 0; i < RUNS; i++) {
        const start = Date.now();
        await compare.compareRunsButton().click();
        await expect(compare.summary()).toBeVisible();
        samples.push(Date.now() - start);
        await expect(compare.progress()).toBeHidden();
        await compare.closeDiff();
      }

      expect(percentile(samples, 95)).toBeLessThan(P95_LIMIT_MS);
    });
  });

  test('A diff of bodies up to 5 MB renders in under 3 s and the window keeps responding', async ({ page, createTmpDir }) => {
    const compare = buildCommonLocators(page).compareDiff;

    await test.step('Create a request that returns a 5 MB body', async () => {
      await createCollection(page, COLLECTION, await createTmpDir(COLLECTION));
      await createRequest(page, 'five-megabyte-body', COLLECTION, {
        url: `http://localhost:8081/api/large-payload?size=${LARGE_BODY_BYTES}`
      });
    });

    await test.step('Send the request twice so two runs exist', async () => {
      await sendRequestAndWaitForResponse(page, 200);
      await sendRequestAndWaitForResponse(page, 200);
      await selectResponsePaneTab(page, 'Timeline');
    });

    await test.step('Compare two runs and time the summary', async () => {
      await compare.selectRunsToCompare();
      await expect(compare.compareRunsButton()).toBeEnabled();

      const start = Date.now();
      await compare.compareRunsButton().click();
      await expect(compare.summary()).toBeVisible();
      expect(Date.now() - start).toBeLessThan(LARGE_P_LIMIT_MS);
      await compare.closeDiff();
    });

    await test.step('Keep the window responding while the comparison runs', async () => {
      await compare.selectRunsToCompare();
      await compare.compareRunsButton().click();
      await expect(compare.progress()).toBeVisible();
      const started = Date.now();
      await page.evaluate(() => document.readyState);
      expect(Date.now() - started).toBeLessThan(LARGE_P_LIMIT_MS);
      await expect(compare.summary()).toBeVisible();
    });
  });

  test('Scrolling and change navigation keep at least 50 FPS for up to 10 000 lines', async ({ page, createTmpDir }) => {
    const compare = buildCommonLocators(page).compareDiff;
    const lines = (changed: boolean) =>
      Array.from({ length: 10000 }, (_, i) => (changed && i % 100 === 0 ? `changed line ${i}` : `line ${i}`)).join('\n');
    const bodies = [lines(false), lines(true)];
    let hits = 0;
    const server = createServer((_req, res) => {
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end(bodies[hits++ % 2]);
    });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
    const { port } = server.address() as AddressInfo;

    try {
      await test.step('Create a request whose two runs have 10 000 lines with 100 changed lines', async () => {
        await createCollection(page, COLLECTION, await createTmpDir(COLLECTION));
        await createRequest(page, 'ten-thousand-lines', COLLECTION, {
          url: `http://127.0.0.1:${port}/lines`
        });
      });

      await test.step('Send the request twice so two runs exist', async () => {
        await sendRequestAndWaitForResponse(page, 200);
        await sendRequestAndWaitForResponse(page, 200);
        await selectResponsePaneTab(page, 'Timeline');
      });

      await test.step('Open the Diff view', async () => {
        await compare.selectRunsToCompare();
        await compare.compareRunsButton().click();
        await expect(compare.summary()).toBeVisible();
      });

      await test.step('Scroll and click Next change 100 times while counting frames', async () => {
        await page.evaluate(() => {
          const w = window as any;
          w.__frames = 0;
          const tick = () => {
            w.__frames++;
            w.__raf = requestAnimationFrame(tick);
          };
          w.__raf = requestAnimationFrame(tick);
          w.__t0 = performance.now();
        });

        const box = await compare.diff().boundingBox();
        if (!box) throw new Error('Diff view has no bounding box');
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        for (let i = 0; i < 200; i++) {
          await page.mouse.wheel(0, 1000);
        }
        for (let i = 0; i < 100; i++) {
          await compare.nextChange().click();
        }

        const { frames, ms } = await page.evaluate(() => {
          const w = window as any;
          cancelAnimationFrame(w.__raf);
          return { frames: w.__frames as number, ms: performance.now() - w.__t0 };
        });
        expect((frames / ms) * 1000).toBeGreaterThanOrEqual(FPS_MIN);
      });
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  test('A timeline of 1000 runs still opens the Diff view when two runs are compared', async ({ page, createTmpDir }) => {
    test.setTimeout(20 * 60 * 1000);
    const compare = buildCommonLocators(page).compareDiff;

    await test.step('Create a request and send it 1000 times', async () => {
      await createCollection(page, COLLECTION, await createTmpDir(COLLECTION));
      await createRequest(page, 'thousand-runs', COLLECTION, {
        url: 'http://localhost:8081/api/large-payload?size=1024'
      });
      for (let i = 0; i < 1000; i++) {
        await sendRequestAndWaitForResponse(page, 200);
      }
      await selectResponsePaneTab(page, 'Timeline');
    });

    await test.step('Select two runs and compare them', async () => {
      await compare.selectRunsToCompare();
      await expect(compare.compareRunsButton()).toBeEnabled();
      await compare.compareRunsButton().click();
      await expect(compare.summary()).toBeVisible();
    });
  });
});
