import '@testing-library/jest-dom';
import { render, fireEvent } from '@testing-library/react';
import CompareRuns, { SELECTION_HINT } from './index';

describe('Timeline CompareRuns', () => {
  it('S1/AC-1 is enabled only when two runs can be compared', () => {
    const onCompare = jest.fn();
    const { getByTestId } = render(<CompareRuns canCompare onCompare={onCompare} reason={null} />);
    const button = getByTestId('timeline-compare-runs');
    expect(button).toBeEnabled();
    fireEvent.click(button);
    expect(onCompare).toHaveBeenCalledTimes(1);
  });

  it('S1/AC-1 is disabled with the selection tooltip for one selection', () => {
    const { getByTestId } = render(<CompareRuns canCompare={false} onCompare={() => {}} reason="count" />);
    const button = getByTestId('timeline-compare-runs');
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('title', SELECTION_HINT);
  });

  it('S1/AC-1 shows the third-selection notice', () => {
    const { getByTestId } = render(<CompareRuns canCompare={false} onCompare={() => {}} reason="third" />);
    expect(getByTestId('timeline-compare-notice')).toHaveTextContent('Only two runs can be selected');
  });

  it('S1/AC-1 blocks a third selection: compare stays disabled and the notice is shown', () => {
    const onCompare = jest.fn();
    const { getByTestId } = render(<CompareRuns canCompare={false} onCompare={onCompare} reason="third" />);
    const button = getByTestId('timeline-compare-runs');
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(onCompare).not.toHaveBeenCalled();
    expect(getByTestId('timeline-compare-notice')).toHaveTextContent('Only two runs can be selected');
  });

  it('S1/AC-1 shows that runs of different requests cannot be compared', () => {
    const { getByTestId } = render(<CompareRuns canCompare={false} onCompare={() => {}} reason="different" />);
    expect(getByTestId('timeline-compare-runs')).toBeDisabled();
    expect(getByTestId('timeline-compare-notice')).toHaveTextContent('Only runs of the same request can be compared');
  });
});
