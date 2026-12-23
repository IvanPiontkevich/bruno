import { useCallback, useMemo, useState } from 'react';
import { getRunKey } from 'utils/compare/runKey';
import { getSelectionState } from 'utils/compare/selection';

export const selectRun = (selectedKeys, entry) => {
  const key = getRunKey(entry);
  if (selectedKeys.includes(key)) {
    return { selectedKeys: selectedKeys.filter((selectedKey) => selectedKey !== key), notice: null };
  }
  if (selectedKeys.length >= 2) {
    return { selectedKeys, notice: 'third' };
  }
  return { selectedKeys: [...selectedKeys, key], notice: null };
};

export const useCompareSelection = (entries) => {
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [notice, setNotice] = useState(null);

  const selectedEntries = useMemo(
    () => selectedKeys.map((key) => entries.find((entry) => getRunKey(entry) === key)).filter(Boolean),
    [entries, selectedKeys]
  );
  const selectionState = useMemo(() => getSelectionState(selectedEntries), [selectedEntries]);

  const toggle = useCallback(
    (entry) => {
      const result = selectRun(selectedKeys, entry);
      setSelectedKeys(result.selectedKeys);
      setNotice(result.notice);
    },
    [selectedKeys]
  );

  const clear = useCallback(() => {
    setSelectedKeys([]);
    setNotice(null);
  }, []);

  const isSelected = useCallback((entry) => selectedKeys.includes(getRunKey(entry)), [selectedKeys]);

  return {
    selectedEntries,
    selectedKeys,
    canCompare: selectionState.canCompare,
    reason: notice ?? selectionState.reason,
    toggle,
    clear,
    isSelected
  };
};
