import '@testing-library/jest-dom';
import { render, fireEvent } from '@testing-library/react';
import SelectRun from './index';

describe('Timeline SelectRun', () => {
  it('S1/AC-1 shows the checked state and reports a toggle', () => {
    const onToggle = jest.fn();
    const { getByTestId } = render(<SelectRun checked={false} onToggle={onToggle} />);
    const box = getByTestId('timeline-select-run');
    expect(box).not.toBeChecked();
    fireEvent.click(box);
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it('S1/AC-1 shows a selected run as checked', () => {
    const { getByTestId } = render(<SelectRun checked onToggle={() => {}} />);
    expect(getByTestId('timeline-select-run')).toBeChecked();
  });
});
