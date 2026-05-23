// Central design tokens for STEMM Lab.
// Keeping all colours/spacing here makes the app feel cohesive and easy to retheme.

export const colors = {
  bg: '#EEF1F8',
  card: '#FFFFFF',
  ink: '#16203A',
  inkSoft: '#5B6478',
  inkFaint: '#9AA1B2',
  line: '#E2E6F0',

  primary: '#2541B2',
  primaryDark: '#1A2E80',
  accent: '#12B5B0',

  success: '#1F9D63',
  warning: '#E0902B',
  danger: '#D8434A',

  white: '#FFFFFF',
};

// Each activity gets its own hue so the home grid is easy to scan.
export const activityColors = {
  parachute: '#3F8EF0',
  sound: '#7B6CE6',
  fan: '#12B5B0',
  earthquake: '#E8923A',
  performance: '#E5527E',
  reaction: '#1F9D63',
  breathing: '#F2734D',
};

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  pill: 999,
};

export const type = {
  display: { fontSize: 26, fontWeight: '800', letterSpacing: 0.2 },
  title: { fontSize: 20, fontWeight: '800' },
  heading: { fontSize: 16, fontWeight: '700' },
  body: { fontSize: 15, fontWeight: '400' },
  small: { fontSize: 13, fontWeight: '500' },
  tiny: { fontSize: 11, fontWeight: '600', letterSpacing: 0.6 },
};

export const shadow = {
  card: {
    shadowColor: '#1A2E80',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
};
