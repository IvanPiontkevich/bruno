const SelectRun = ({ checked, onToggle }) => (
  <input
    type="checkbox"
    className="tl-select-run"
    checked={checked}
    aria-label="Select run to compare"
    data-testid="timeline-select-run"
    onClick={(ev) => ev.stopPropagation()}
    onChange={onToggle}
  />
);

export default SelectRun;
