import { Page, expect } from '../../../playwright';

export const buildCompareDiffLocators = (page: Page) => {
  const runCheckboxes = () => page.getByRole('checkbox', { name: 'Select run to compare' });
  const compareRunsButton = () => page.getByTestId('timeline-compare-runs');
  const progress = () => page.getByTestId('compare-progress');
  const summary = () => page.getByTestId('compare-summary');
  const diff = () => page.getByTestId('compare-diff');
  const nextChange = () => page.getByTestId('compare-next-change');

  const selectRunsToCompare = async (first = 0, second = 1) => {
    await runCheckboxes().nth(first).check();
    await runCheckboxes().nth(second).check();
  };

  const closeDiff = async () => {
    await page.keyboard.press('Escape');
    await expect(diff()).toBeHidden();
  };

  return { runCheckboxes, compareRunsButton, progress, summary, diff, nextChange, selectRunsToCompare, closeDiff };
};
