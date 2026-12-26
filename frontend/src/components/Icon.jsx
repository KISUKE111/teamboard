// Our own small icons, so we need no icon library.
// Each icon is one line drawing on a 24 x 24 grid: M = move to, L/H/V = line, A = arc, Z = close.
const PATHS = {
  back: 'M19 12H5 M11 6L5 12L11 18',
  board: 'M4 4H9V20H4Z M15 4H20V14H15Z',
  check: 'M5 13L10 18L19 7',
  clock: 'M12 3A9 9 0 1 0 12 21A9 9 0 1 0 12 3Z M12 7V12L15 14',
  comment: 'M4 5H20V16H11L7 20V16H4Z',
  cross: 'M6 6L18 18 M18 6L6 18',
  download: 'M12 4V15 M7 10L12 15L17 10 M4 20H20',
  edit: 'M4 20L5 15L16 4L20 8L9 19Z M14 6L18 10',
  file: 'M6 3H14L19 8V21H6Z M14 3V8H19',
  list: 'M4 6L5 7L7 5 M4 12L5 13L7 11 M4 18L5 19L7 17 M11 6H20 M11 12H20 M11 18H20',
  logout: 'M14 4H5V20H14 M10 12H21 M17 8L21 12L17 16',
  moon: 'M20 14A8 8 0 1 1 10 4A6.5 6.5 0 0 0 20 14Z',
  next: 'M9 6L15 12L9 18',
  pin: 'M9 3H15L14 10L18 14H6L10 10Z M12 14V21',
  plus: 'M12 5V19 M5 12H19',
  projects: 'M4 4H10V10H4Z M14 4H20V10H14Z M4 14H10V20H4Z M14 14H20V20H14Z',
  shield: 'M12 3L20 6V12C20 16 17 19 12 21C7 19 4 16 4 12V6Z M9 12L11 14L15 10',
  team: 'M9 4A3.5 3.5 0 1 0 9 11A3.5 3.5 0 1 0 9 4Z M2 20C2 16 5 14 9 14C13 14 16 16 16 20 M16 4A3.5 3.5 0 0 1 16 11 M19 14C21 15 22 17 22 20',
  trash: 'M4 7H20 M9 7V4H15V7 M6 7L7 21H17L18 7 M10 11V17 M14 11V17',
  upload: 'M12 16V5 M7 10L12 5L17 10 M4 20H20',
  user: 'M12 4A4 4 0 1 0 12 12A4 4 0 1 0 12 4Z M4 21C4 17 7 15 12 15C17 15 20 17 20 21',
  warning: 'M12 4L21 20H3Z M12 10V14 M12 17V17.5',
};

// "isFilled" colors the inside too. We use it to show that a project is pinned.
export default function Icon({ name, size = 16, isFilled = false }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={isFilled ? 'currentColor' : 'none'}
      stroke="currentColor" // the same color as the text next to it
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true" // screen readers read the text or label of the button
      style={{ flexShrink: 0, verticalAlign: '-0.15em' }}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
