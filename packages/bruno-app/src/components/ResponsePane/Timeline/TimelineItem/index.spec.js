import '@testing-library/jest-dom';
import { render, fireEvent } from '@testing-library/react';
import { ThemeProvider as SCThemeProvider } from 'styled-components';
import TimelineItem from './index';

const theme = {
  bg2: '#111111',
  text: '#eeeeee',
  textLink: '#3399ff',
  dropdown: { bg: '#111111', color: '#eeeeee', hoverBg: '#222222', shadow: 'none' },
  border: { border1: '#333333' },
  colors: { text: { muted: '#888888', green: '#22c55e', purple: '#a855f7', yellow: '#eab308' } },
  font: { size: { xs: '10px', sm: '12px', base: '14px' }, weight: '400' },
  tabs: { active: { border: '#3399ff', color: '#eeeeee' } }
};

jest.mock('react-redux', () => ({ useDispatch: () => jest.fn() }));
jest.mock('./Common/Method/index', () => () => null);
jest.mock('./Common/Status/index', () => () => null);
jest.mock('./Common/Time/index', () => ({ RelativeTime: () => null }));
jest.mock('./Network/index', () => () => null);
jest.mock('./Request/index', () => () => null);
jest.mock('./Response/index', () => () => null);
jest.mock('./RowMenu/index', () => () => <div data-testid="row-menu" />);
jest.mock('./SelectRun/index', () => ({ checked, onToggle }) => (
  <input type="checkbox" data-testid="select-run" checked={checked} onChange={onToggle} />
));

const props = {
  timestamp: 1700000000000,
  request: {},
  response: {},
  item: {},
  collection: null,
  selection: { checked: false, onToggle: jest.fn() },
  menu: null
};

const renderItem = (extra) => render(
  <SCThemeProvider theme={theme}>
    <TimelineItem {...props} {...extra} />
  </SCThemeProvider>
);

describe('Timeline TimelineItem keyboard', () => {
  beforeEach(() => localStorage.clear());

  it('S1/AC-1 toggles the row with Enter on the row itself', () => {
    const { getByTestId } = renderItem();
    const header = getByTestId('timeline-item-header');
    expect(header).toHaveAttribute('aria-expanded', 'false');
    fireEvent.keyDown(header, { key: 'Enter' });
    expect(header).toHaveAttribute('aria-expanded', 'true');
  });

  it('S1/AC-1 ignores key events from the selection checkbox', () => {
    const { getByTestId } = renderItem();
    const header = getByTestId('timeline-item-header');
    fireEvent.keyDown(getByTestId('select-run'), { key: 'Enter' });
    expect(header).toHaveAttribute('aria-expanded', 'false');
  });
});
