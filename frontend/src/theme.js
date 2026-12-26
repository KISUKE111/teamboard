import { theme } from 'antd';

const THEME_KEY = 'teamboard_theme';

export function loadIsDark() {
  return localStorage.getItem(THEME_KEY) === 'dark';
}

export function saveIsDark(isDark) {
  localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light');
}

// The accent color of the main buttons and the open menu item. Dark text on it is easy to read.
// To change it, also change #ffd84d in styles.css.
export const ACCENT = '#ffd84d';
export const INK = '#23232b';

const SHARED = {
  borderRadius: 10,
  borderRadiusLG: 18, // panels and pop-ups
  linkDecoration: 'underline', // so everybody sees what they can click
  fontFamily:
    '"Avenir Next", "Segoe UI Variable Text", "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif',
};

// Ant Design calculates all other colors from these few.
const LIGHT_TOKENS = {
  colorPrimary: INK,
  colorLink: '#2f5fd0',
  colorBgLayout: '#eff0f3',
  colorTextBase: INK,
};
const DARK_TOKENS = {
  colorPrimary: '#d9a91c',
  colorLink: '#9db8ff',
  colorBgBase: '#17171c',
};

const ACCENT_COLORS = {
  colorPrimary: ACCENT,
  colorPrimaryHover: '#ffe278',
  colorPrimaryActive: '#f2c730',
};

export function getTheme(isDark) {
  return {
    algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: { ...SHARED, ...(isDark ? DARK_TOKENS : LIGHT_TOKENS) },
    components: {
      Button: { ...ACCENT_COLORS, primaryColor: INK, primaryShadow: 'none', fontWeight: 600 },
      Progress: { defaultColor: ACCENT },
    },
  };
}
