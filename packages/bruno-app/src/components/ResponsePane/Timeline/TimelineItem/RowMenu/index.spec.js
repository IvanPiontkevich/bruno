import '@testing-library/jest-dom';
import { render, fireEvent } from '@testing-library/react';
import RowMenu from './index';

const candidate = (timestamp) => ({ type: 'request', timestamp, data: { request: { method: 'GET' } } });

describe('Timeline RowMenu', () => {
  it('S1/AC-1 enables Compare selected only when two runs are selected', () => {
    const { getByTestId, rerender } = render(
      <RowMenu canCompareSelected={false} onCompareSelected={() => {}} candidates={[]} onCompareWith={() => {}} onClose={() => {}} />
    );
    expect(getByTestId('row-menu-compare-selected')).toBeDisabled();
    rerender(
      <RowMenu canCompareSelected onCompareSelected={() => {}} candidates={[]} onCompareWith={() => {}} onClose={() => {}} />
    );
    expect(getByTestId('row-menu-compare-selected')).toBeEnabled();
  });

  it('S1/AC-1 lists the runs of the same request and opens a diff with the chosen one', () => {
    const onCompareWith = jest.fn();
    const onClose = jest.fn();
    const chosen = candidate(2);
    const { getByTestId, getAllByTestId } = render(
      <RowMenu canCompareSelected={false} onCompareSelected={() => {}} candidates={[chosen, candidate(3)]} onCompareWith={onCompareWith} onClose={onClose} />
    );
    fireEvent.click(getByTestId('row-menu-compare-with'));
    expect(getAllByTestId('row-menu-candidate')).toHaveLength(2);
    fireEvent.click(getAllByTestId('row-menu-candidate')[0]);
    expect(onCompareWith).toHaveBeenCalledWith(chosen);
    expect(onClose).toHaveBeenCalled();
  });
});
