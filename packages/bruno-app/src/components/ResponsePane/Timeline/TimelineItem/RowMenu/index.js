import { useEffect, useRef, useState } from 'react';
import useOnClickOutside from 'hooks/useOnClickOutside';
import { SELECTION_HINT } from '../../CompareRuns/index';

const runLabel = (entry) => `${entry.data?.request?.method || ''} ${new Date(entry.timestamp).toLocaleTimeString()}`.trim();

const RowMenu = ({ canCompareSelected, onCompareSelected, candidates, onCompareWith, onClose, triggerRef }) => {
  const [showCandidates, setShowCandidates] = useState(false);
  const menuRef = useRef(null);

  // The trigger toggles the menu itself; closing on its mousedown would reopen the menu on click
  useOnClickOutside(menuRef, (event) => {
    if (!triggerRef.current.contains(event.target)) onClose();
  });

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      triggerRef.current.focus();
      onClose();
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose, triggerRef]);

  return (
    <div ref={menuRef} className="tl-row-menu" role="menu" data-testid="timeline-row-menu" onClick={(ev) => ev.stopPropagation()}>
      <button
        type="button"
        role="menuitem"
        disabled={!canCompareSelected}
        title={canCompareSelected ? undefined : SELECTION_HINT}
        onClick={() => {
          onCompareSelected();
          onClose();
        }}
        data-testid="row-menu-compare-selected"
      >
        Compare selected
      </button>
      <button
        type="button"
        role="menuitem"
        disabled={candidates.length === 0}
        onClick={() => setShowCandidates((value) => !value)}
        data-testid="row-menu-compare-with"
      >
        Compare with...
      </button>
      {showCandidates && candidates.map((candidate) => (
        <button
          key={`${candidate.timestamp}`}
          type="button"
          role="menuitem"
          className="tl-row-menu-candidate"
          onClick={() => {
            onCompareWith(candidate);
            onClose();
          }}
          data-testid="row-menu-candidate"
        >
          {runLabel(candidate)}
        </button>
      ))}
    </div>
  );
};

export default RowMenu;
