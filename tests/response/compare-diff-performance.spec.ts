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
});
