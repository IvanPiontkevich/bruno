import { ThemeProvider } from 'styled-components';
import theme from 'themes/dark/dark';
import { ThemeContext } from 'providers/Theme';
import '@testing-library/jest-dom';
import { render, fireEvent, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import Timeline from '../index';

jest.mock('utils/compare/createDiffWorker', () => ({
  createDiffWorker: () => ({ postMessage: () => {}, terminate: () => {} })
}));

jest.mock('components/ResponsePane/QueryResult/QueryResultPreview', () => () => null);
jest.mock('providers/ReduxStore', () => ({
  __esModule: true,
  default: { getState: () => ({}), subscribe: () => () => {}, dispatch: () => {} }
}));

const store = configureStore({ reducer: (state = {}) => state });

const entry = (timestamp, body, headers = {}) => ({
  type: 'request',
  itemUid: 'item-1',
  timestamp,
  data: {
    request: { method: 'GET', url: 'https://x.test/api?page=1', headers, data: undefined },
    response: { status: 200, statusText: 'OK', headers: { 'content-type': 'application/json' }, data: body, duration: 100, size: 2048 }
  }
});

const item = { uid: 'item-1', type: 'http-request', name: 'Get', request: { method: 'GET', auth: { mode: 'none' } } };

const renderTimeline = (timeline) =>
  render(
    <ThemeContext.Provider value={{ theme }}>
      <ThemeProvider theme={theme}>
        <Provider store={store}>
          <Timeline item={item} collection={{ uid: 'c1', pathname: '/c', timeline, root: {} }} />
        </Provider>
      </ThemeProvider>
    </ThemeContext.Provider>
  );

describe('Timeline compare integration', () => {
  it('S1/AC-1 selects two runs of the same request and opens the diff with its summary', () => {
    const { getAllByTestId, getByTestId, getByText } = renderTimeline([
      entry(2, '{"ok":false}'),
      entry(1, '{"ok":true}')
    ]);
    const boxes = getAllByTestId('timeline-select-run');
    fireEvent.click(boxes[0]);
    fireEvent.click(boxes[1]);
    expect(getByTestId('timeline-compare-runs')).not.toBeDisabled();
    fireEvent.click(getByTestId('timeline-compare-runs'));

    const diff = getByTestId('compare-diff');
    expect(within(diff).getByTestId('compare-summary')).toHaveTextContent('Response: 1 changes');
    expect(within(diff).getByTestId('compare-body')).toHaveTextContent('$.ok: true');
    expect(diff.querySelector('.is-changed')).not.toBeNull();
    expect(getByText('Compare runs')).toBeInTheDocument();
  });

  it('S1/AC-2 keeps Compare Runs disabled until exactly two runs are selected', () => {
    const { getAllByTestId, getByTestId } = renderTimeline([entry(2, 'a'), entry(1, 'b')]);
    expect(getByTestId('timeline-compare-runs')).toBeDisabled();
    fireEvent.click(getAllByTestId('timeline-select-run')[0]);
    expect(getByTestId('timeline-compare-runs')).toBeDisabled();
  });

  it('S1/AC-4 shows neither Authorization value in the open diff', () => {
    const { getAllByTestId, getByTestId } = renderTimeline([
      entry(2, 'a', { Authorization: 'Bearer top-secret-2' }),
      entry(1, 'a', { Authorization: 'Bearer top-secret-1' })
    ]);
    getAllByTestId('timeline-select-run').forEach((box) => fireEvent.click(box));
    fireEvent.click(getByTestId('timeline-compare-runs'));
    const text = getByTestId('compare-diff').textContent;
    expect(text).not.toContain('top-secret-1');
    expect(text).not.toContain('top-secret-2');
  });
});
