import '@testing-library/jest-dom';
import { render, fireEvent } from '@testing-library/react';
import ChangeNavigation from './ChangeNavigation';

describe('Compare ChangeNavigation', () => {
  it('S1/AC-3 shows the position of the current change and moves with Next and Previous', () => {
    const onPrev = jest.fn();
    const onNext = jest.fn();
    const { getByTestId } = render(<ChangeNavigation count={3} position={1} onPrev={onPrev} onNext={onNext} />);
    expect(getByTestId('compare-change-position')).toHaveTextContent('2 of 3');
    fireEvent.click(getByTestId('compare-next-change'));
    fireEvent.click(getByTestId('compare-prev-change'));
    expect(onNext).toHaveBeenCalledTimes(1);
    expect(onPrev).toHaveBeenCalledTimes(1);
  });

  it('S1/AC-3 disables navigation when there are no changes', () => {
    const { getByTestId } = render(<ChangeNavigation count={0} position={0} onPrev={() => {}} onNext={() => {}} />);
    expect(getByTestId('compare-next-change')).toBeDisabled();
    expect(getByTestId('compare-prev-change')).toBeDisabled();
    expect(getByTestId('compare-change-position')).toHaveTextContent('0 changes');
  });
});
