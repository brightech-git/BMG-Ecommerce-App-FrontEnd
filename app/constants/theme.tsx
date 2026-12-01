import { Dimensions, TextStyle } from 'react-native';
const { width, height } = Dimensions.get('screen');

// Usage: const { colors, fonts, spacing, radii } = useTheme();
// <ThemedText variant="h5" weight="semiBold" style={{ color: colors.title }} />
// Static styles: { ...FONTS.font, ...FONTS.fontMedium, padding: SPACING.lg }
// Font styles intentionally omit color so nested text and dark mode inherit correctly.

// All brand and light/dark colors are defined here. ThemeContext only selects a mode.
export const PRIMARY       = '#ea580c';
export const PRIMARY_LIGHT_LT = 'rgba(234,88,12,0.10)';
export const PRIMARY_LIGHT_DK = 'rgba(234,88,12,0.15)';
export const SECONDARY     = '#041f60';
export const DANGER        = '#FF3131';
export const SUCCESS       = '#159E42';
export const WARNING       = '#ffb02c';
export const INFO          = '#2B39B9';

/* ── Colour tokens ───────────────────────────────────────────── */
export const LIGHT_COLORS = {
  // Brand
  primary:      PRIMARY,
  primaryLight: PRIMARY_LIGHT_LT,
  secondary:    SECONDARY,
  success:      SUCCESS,
  danger:       DANGER,
  warning:      WARNING,
  info:         INFO,
  white:        '#ffffff',
  black:        '#000000',
  // Surface
  background:   '#F9F6F1',
  card:         '#ffffff',
  input:        '#FFF9F4',
  // Text
  title:        '#000000',
  text:         '#000000',
  textLight:    '#8A8A8A',
  placeholder:  'rgba(0,0,0,0.50)',
  // Borders
  borderColor:  '#F0DFC0',
  // Status bar
  statusBar:    'dark-content' as 'dark-content' | 'light-content',
  textPrimary: '#000000',
  textSecondary: '#4B5563',
  textTertiary: '#6B7280',
  textDisabled: '#9CA3AF',
  border: '#F0DFC0',
  borderLight: '#F5EBDD',
  borderMedium: '#DDC8AA',
  inputBackground: '#FFF9F4',
  inputPlaceholder: '#6B7280',
  error: DANGER,
  errorLight: 'rgba(255,49,49,0.12)',
  infoLight: 'rgba(43,57,185,0.12)',
  primaryDark: '#C2410C',
  primaryLighter: 'rgba(234,88,12,0.08)',
  primaryPale: 'rgba(234,88,12,0.05)',
  secondaryLighter: 'rgba(4,31,96,0.10)',
  goldLight: '#E8C88A',
  gold: '#C9B15D',
  goldDark: '#A0893A',
  jewelryGold: '#B8872B',
  productInk: '#1A1208',
  productMuted: '#8A7A65',
  sale: '#D64933',
  imagePlaceholder: '#EDE8DF',
  silver: '#94A3B8',
  offerBackground: '#FEF3DB',
  goldOpacity20: 'rgba(212,175,55,0.20)',
  orangeIce: 'rgba(234,88,12,0.05)',
  orangeOpacity10: 'rgba(234,88,12,0.10)',
  orangeOpacity20: 'rgba(234,88,12,0.20)',
  whiteOpacity20: 'rgba(255,255,255,0.20)',
  whiteOpacity70: 'rgba(255,255,255,0.70)',
  gray50: '#F9FAFB',
  gray100: '#F3F4F6',
  gray200: '#E5E7EB',
  gray300: '#D1D5DB',
  gray400: '#9CA3AF',

};

// Warm charcoal surfaces complement the orange brand. Surface tokens are opaque
// so cards and inputs remain distinct regardless of what is behind them.
export const DARK_COLORS = {
  primary: PRIMARY,
  primaryLight: PRIMARY_LIGHT_DK,
  secondary: '#FDBA8C',
  success: '#69DB9B',
  danger: '#FF8580',
  warning: '#F6C76F',
  info: '#A5BFFF',
  white: '#FFFFFF',
  black: '#000000',
  background: '#151210',
  card: '#211C19',
  input: '#2B2420',
  title: '#FFF7F0',
  text: '#E8DED6',
  textLight: '#B8AAA0',
  placeholder: '#B8AAA0',
  borderColor: '#493C33',
  statusBar: 'light-content' as 'dark-content' | 'light-content',
  textPrimary: '#FFF7F0',
  textSecondary: '#E8DED6',
  textTertiary: '#B8AAA0',
  textDisabled: '#85776D',
  border: '#493C33',
  borderLight: '#352C26',
  borderMedium: '#695345',
  inputBackground: '#2B2420',
  inputPlaceholder: '#B8AAA0',
  error: '#FF8580',
  errorLight: '#3B2220',
  infoLight: '#242D40',
  primaryDark: '#C2410C',
  primaryLighter: '#392319',
  primaryPale: '#2E2019',
  secondaryLighter: '#3D2B20',
  goldLight: '#F3D8A3',
  gold: '#DDBD76',
  goldDark: '#C8A25B',
  jewelryGold: '#DDBD76',
  productInk: '#FFF7F0',
  productMuted: '#B8AAA0',
  sale: '#FF9C86',
  imagePlaceholder: '#2B2420',
  silver: '#BAC4D1',
  offerBackground: '#33271B',
  goldOpacity20: 'rgba(221,189,118,0.20)',
  orangeIce: '#2B201A',
  orangeOpacity10: 'rgba(234,88,12,0.10)',
  orangeOpacity20: 'rgba(234,88,12,0.20)',
  whiteOpacity20: 'rgba(255,255,255,0.20)',
  whiteOpacity70: 'rgba(255,255,255,0.70)',
  // Compatibility surface ramp used by shared inputs, chips, and sheets.
  gray50: '#261F1B',
  gray100: '#2E2621',
  gray200: '#40342C',
  gray300: '#8F7D70',
  gray400: '#B8AAA0',
};

export type ThemeColors = typeof LIGHT_COLORS;

export const COLORS = {
  ...LIGHT_COLORS,
  dark: '#2f2f2f', light: '#E6E6E6', label: LIGHT_COLORS.textLight,
  backgroundColor: LIGHT_COLORS.background,
  darkCard: DARK_COLORS.card, darkBackground: DARK_COLORS.background,
  darkText: DARK_COLORS.text, darkTextLight: DARK_COLORS.textLight,
  darkTitle: DARK_COLORS.title, darkBorder: DARK_COLORS.borderColor,
  darkInput: DARK_COLORS.input, darkborderColor: DARK_COLORS.borderColor,
  darkPlaceholder: DARK_COLORS.placeholder,
};

export const SPACING = { none: 0, xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;
export const RADII = { sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, full: 9999, button: 12 } as const;
export const TYPE_SCALE = { micro: 8, tiny: 9, badge: 10, smallLabel: 11, caption: 12, small: 13, body: 14, bodyMedium: 15, bodyLarge: 16, subtitle: 18, title: 20, titleLarge: 22, heading: 24, displaySmall: 26, display: 28, hero: 40, displayLarge: 48 } as const;

// Existing names stay compatible with current screens.
export const SIZES = {
  fontLg: TYPE_SCALE.bodyLarge, font: TYPE_SCALE.body,
  fontSm: TYPE_SCALE.small, fontXs: TYPE_SCALE.caption,
  radius_sm: RADII.sm, radius: 6, radius_lg: 15,
  padding: 15, margin: 15,
  h1: TYPE_SCALE.hero, h2: TYPE_SCALE.display, h3: TYPE_SCALE.heading,
  h4: TYPE_SCALE.title, h5: TYPE_SCALE.subtitle, h6: TYPE_SCALE.bodyLarge,
  width, height, container: 800, TAB_BAR_HEIGHT: 85,
};

export const FONT_FAMILY = {
  thin: 'PoppinsThin',
  extraLight: 'PoppinsExtraLight',
  light: 'PoppinsLight',
  regular: 'PoppinsRegular',
  medium: 'PoppinsMedium',
  semiBold: 'PoppinsSemiBold',
  bold: 'PoppinsBold',
  extraBold: 'PoppinsExtraBold',
  black: 'PoppinsBlack'
} as const;

// Static require paths allow Metro to bundle every font for offline startup.
export const FONT_ASSETS = {
  PoppinsThin: require('../assets/fonts/Poppins-Thin.ttf'),
  PoppinsExtraLight: require('../assets/fonts/Poppins-ExtraLight.ttf'),
  PoppinsLight: require('../assets/fonts/Poppins-Light.ttf'),
  PoppinsRegular: require('../assets/fonts/Poppins-Regular.ttf'),
  PoppinsMedium: require('../assets/fonts/Poppins-Medium.ttf'),
  PoppinsSemiBold: require('../assets/fonts/Poppins-SemiBold.ttf'),
  PoppinsBold: require('../assets/fonts/Poppins-Bold.ttf'),
  PoppinsExtraBold: require('../assets/fonts/Poppins-ExtraBold.ttf'),
  PoppinsBlack: require('../assets/fonts/Poppins-Black.ttf'),
  PoppinsThinItalic: require('../assets/fonts/Poppins-ThinItalic.ttf'),
  PoppinsExtraLightItalic: require('../assets/fonts/Poppins-ExtraLightItalic.ttf'),
  PoppinsLightItalic: require('../assets/fonts/Poppins-LightItalic.ttf'),
  PoppinsItalic: require('../assets/fonts/Poppins-Italic.ttf'),
  PoppinsMediumItalic: require('../assets/fonts/Poppins-MediumItalic.ttf'),
  PoppinsSemiBoldItalic: require('../assets/fonts/Poppins-SemiBoldItalic.ttf'),
  PoppinsBoldItalic: require('../assets/fonts/Poppins-BoldItalic.ttf'),
  PoppinsExtraBoldItalic: require('../assets/fonts/Poppins-ExtraBoldItalic.ttf'),
  PoppinsBlackItalic: require('../assets/fonts/Poppins-BlackItalic.ttf')
};

// Use the actual bundled file for each weight instead of synthetic fontWeight.
const textStyle = (fontSize: number, lineHeight: number, fontFamily: string = FONT_FAMILY.regular): TextStyle => ({ fontSize, lineHeight, fontFamily });
export const FONTS = {
  family: FONT_FAMILY,
  fontLg: textStyle(SIZES.fontLg, 24),
  font: textStyle(SIZES.font, 22),
  fontSm: textStyle(SIZES.fontSm, 20),
  fontXs: textStyle(SIZES.fontXs, 18),
  h1: textStyle(SIZES.h1, 56, FONT_FAMILY.semiBold),
  h2: textStyle(SIZES.h2, 40, FONT_FAMILY.semiBold),
  h3: textStyle(SIZES.h3, 34, FONT_FAMILY.semiBold),
  h4: textStyle(SIZES.h4, 30, FONT_FAMILY.semiBold),
  h5: textStyle(SIZES.h5, 28, FONT_FAMILY.semiBold),
  h6: textStyle(SIZES.h6, 24, FONT_FAMILY.semiBold),
  fontThin: { fontFamily: FONT_FAMILY.thin },
  fontExtraLight: { fontFamily: FONT_FAMILY.extraLight },
  fontLight: { fontFamily: FONT_FAMILY.light },
  fontRegular: { fontFamily: FONT_FAMILY.regular },
  fontMedium: { fontFamily: FONT_FAMILY.medium },
  fontSemiBold: { fontFamily: FONT_FAMILY.semiBold },
  fontBold: { fontFamily: FONT_FAMILY.bold },
  fontExtraBold: { fontFamily: FONT_FAMILY.extraBold },
  fontBlack: { fontFamily: FONT_FAMILY.black },
  fontTitle: { fontFamily: FONT_FAMILY.medium },
  bodyLarge: textStyle(TYPE_SCALE.bodyLarge, 24),
  body: textStyle(TYPE_SCALE.body, 22),
  bodyMedium: textStyle(TYPE_SCALE.body, 22, FONT_FAMILY.medium),
  bodySmall: textStyle(TYPE_SCALE.small, 20),
  caption: textStyle(TYPE_SCALE.caption, 18),
  captionBold: textStyle(TYPE_SCALE.caption, 18, FONT_FAMILY.bold),
  label: textStyle(TYPE_SCALE.small, 20, FONT_FAMILY.medium),
  labelUppercase: { ...textStyle(TYPE_SCALE.caption, 18, FONT_FAMILY.semiBold), textTransform: 'uppercase' as const, letterSpacing: 1 },
  button: textStyle(TYPE_SCALE.body, 22, FONT_FAMILY.semiBold),
  buttonLarge: textStyle(TYPE_SCALE.bodyLarge, 24, FONT_FAMILY.semiBold),
  buttonSmall: textStyle(TYPE_SCALE.caption, 18, FONT_FAMILY.semiBold),
};

export type TypographyVariant = Exclude<keyof typeof FONTS, 'family'>;
export type FontWeight = keyof typeof FONT_FAMILY;

export function resolveFontFamily(style: TextStyle): string {
  const weights: Record<string, FontWeight> = { '100': 'thin', '200': 'extraLight', '300': 'light', '400': 'regular', normal: 'regular', '500': 'medium', '600': 'semiBold', '700': 'bold', bold: 'bold', '800': 'extraBold', '900': 'black' };
  let family: string = style.fontFamily ?? FONT_FAMILY.regular;
  if (style.fontWeight !== undefined) family = FONT_FAMILY[weights[String(style.fontWeight)] ?? 'regular'];
  if (style.fontStyle === 'italic' && !family.endsWith('Italic')) family = family === FONT_FAMILY.regular ? 'PoppinsItalic' : family + 'Italic';
  return family;
}

export const NAVIGATION_FONTS = {
  regular: { fontFamily: FONT_FAMILY.regular, fontWeight: 'normal' as const },
  medium: { fontFamily: FONT_FAMILY.medium, fontWeight: 'normal' as const },
  bold: { fontFamily: FONT_FAMILY.bold, fontWeight: 'normal' as const },
  heavy: { fontFamily: FONT_FAMILY.extraBold, fontWeight: 'normal' as const },
};

export const SHADOWS = {
  none: { elevation: 0, shadowOpacity: 0 },
  sm: { elevation: 2, shadowColor: COLORS.black, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.08, shadowRadius: 3 },
  md: { elevation: 4, shadowColor: COLORS.black, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.12, shadowRadius: 6 },
  xl: { elevation: 8, shadowColor: COLORS.black, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.16, shadowRadius: 12 },
  gold: { elevation: 3, shadowColor: '#D4AF37', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 6 },
  orange: { elevation: 3, shadowColor: PRIMARY, shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.15, shadowRadius: 6 },
};

// Compatibility for the shared appcomponents' nested token API.
export const COMPONENT_SIZES = {
  ...SIZES,
  xs: SPACING.xs, sm: SPACING.sm,
  font: { xxs: TYPE_SCALE.badge, xs: TYPE_SCALE.caption, sm: TYPE_SCALE.small, md: TYPE_SCALE.body, lg: TYPE_SCALE.bodyLarge, xl: TYPE_SCALE.title },
  heading: { h1: SIZES.h1, h2: SIZES.h2, h3: SIZES.h3, h4: SIZES.h4, h5: SIZES.h5, h6: SIZES.h6 },
  padding: { ...SPACING, container: SIZES.padding },
  margin: SPACING,
  radius: RADII,
  button: { sm: 36, md: 44, lg: 52 },
};

// Optional layout scaling for shared components designed at 375 x 812.
// Clamp tablet scaling; accessible font scaling remains controlled by the OS.
export const moderateScale = (value: number, factor = 0.5) =>
  value + (value * Math.min(Math.max(width / 375, 0.9), 1.2) - value) * factor;
export const verticalScale = (value: number) =>
  value * Math.min(Math.max(height / 812, 0.9), 1.2);

export const ICONS = {
	user: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 11C14.2091 11 16 9.20914 16 7C16 4.79086 14.2091 3 12 3C9.79086 3 8 4.79086 8 7C8 9.20914 9.79086 11 12 11Z" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
	lock: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" clip-rule="evenodd" d="M5 12C4.44772 12 4 12.4477 4 13V20C4 20.5523 4.44772 21 5 21H19C19.5523 21 20 20.5523 20 20V13C20 12.4477 19.5523 12 19 12H5ZM2 13C2 11.3431 3.34315 10 5 10H19C20.6569 10 22 11.3431 22 13V20C22 21.6569 20.6569 23 19 23H5C3.34315 23 2 21.6569 2 20V13Z"/><path fill-rule="evenodd" clip-rule="evenodd" d="M12 3C10.9391 3 9.92172 3.42143 9.17157 4.17157C8.42143 4.92172 8 5.93913 8 7V11C8 11.5523 7.55228 12 7 12C6.44772 12 6 11.5523 6 11V7C6 5.4087 6.63214 3.88258 7.75736 2.75736C8.88258 1.63214 10.4087 1 12 1C13.5913 1 15.1174 1.63214 16.2426 2.75736C17.3679 3.88258 18 5.4087 18 7V11C18 11.5523 17.5523 12 17 12C16.4477 12 16 11.5523 16 11V7C16 5.93913 15.5786 4.92172 14.8284 4.17157C14.0783 3.42143 13.0609 3 12 3Z" /></svg>`,
	eyeOpen: `<svg width="24" height="16" viewBox="0 0 24 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M23.8475 7.43335C23.6331 7.1411 18.5245 0.277466 11.9999 0.277466C5.47529 0.277466 0.366469 7.1411 0.152297 7.43307C-0.0507657 7.71032 -0.0507657 8.08637 0.152297 8.36362C0.366469 8.65587 5.47529 15.5195 11.9999 15.5195C18.5245 15.5195 23.6331 8.65582 23.8475 8.36386C24.0508 8.08665 24.0508 7.71032 23.8475 7.43335ZM11.9999 13.9427C7.19382 13.9427 3.03127 9.38722 1.79907 7.89795C3.02968 6.40737 7.18351 1.85422 11.9999 1.85422C16.8057 1.85422 20.968 6.40896 22.2007 7.89902C20.9701 9.38955 16.8162 13.9427 11.9999 13.9427Z" fill="#FE4487"/><path d="M11.9998 3.16821C9.38224 3.16821 7.25256 5.29005 7.25256 7.89801C7.25256 10.506 9.38224 12.6278 11.9998 12.6278C14.6174 12.6278 16.7471 10.506 16.7471 7.89801C16.7471 5.29005 14.6174 3.16821 11.9998 3.16821ZM11.9998 11.0512C10.2547 11.0512 8.83502 9.6367 8.83502 7.89801C8.83502 6.15932 10.2547 4.74484 11.9998 4.74484C13.7449 4.74484 15.1646 6.15932 15.1646 7.89801C15.1646 9.6367 13.745 11.0512 11.9998 11.0512Z" fill="#FE4487"/></svg>`,
	eyeClose: `<svg width="24" height="21" viewBox="0 0 24 21" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M23.8475 10.4333C23.6331 10.1411 18.5245 3.27747 11.9999 3.27747C5.47529 3.27747 0.366469 10.1411 0.152297 10.4331C-0.0507657 10.7103 -0.0507657 11.0864 0.152297 11.3636C0.366469 11.6559 5.47529 18.5195 11.9999 18.5195C18.5245 18.5195 23.6331 11.6558 23.8475 11.3639C24.0508 11.0866 24.0508 10.7103 23.8475 10.4333ZM11.9999 16.9427C7.19382 16.9427 3.03127 12.3872 1.79907 10.8979C3.02968 9.40737 7.18351 4.85422 11.9999 4.85422C16.8057 4.85422 20.968 9.40896 22.2007 10.899C20.9701 12.3896 16.8162 16.9427 11.9999 16.9427Z" fill="#FE4487"/><path d="M11.9998 6.16821C9.38224 6.16821 7.25256 8.29005 7.25256 10.898C7.25256 13.506 9.38224 15.6278 11.9998 15.6278C14.6174 15.6278 16.7471 13.506 16.7471 10.898C16.7471 8.29005 14.6174 6.16821 11.9998 6.16821ZM11.9998 14.0512C10.2547 14.0512 8.83502 12.6367 8.83502 10.898C8.83502 9.15932 10.2547 7.74484 11.9998 7.74484C13.7449 7.74484 15.1646 9.15932 15.1646 10.898C15.1646 12.6367 13.745 14.0512 11.9998 14.0512Z" fill="#FE4487"/><path d="M5 1L18.5 20" stroke="#FE4487" stroke-width="2"/></svg>`,
	closeOpen: `<svg width="24" height="21" viewBox="0 0 24 21" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M23.8475 10.4333C23.6331 10.1411 18.5245 3.27747 11.9999 3.27747C5.47529 3.27747 0.366469 10.1411 0.152297 10.4331C-0.0507657 10.7103 -0.0507657 11.0864 0.152297 11.3636C0.366469 11.6559 5.47529 18.5195 11.9999 18.5195C18.5245 18.5195 23.6331 11.6558 23.8475 11.3639C24.0508 11.0866 24.0508 10.7103 23.8475 10.4333ZM11.9999 16.9427C7.19382 16.9427 3.03127 12.3872 1.79907 10.8979C3.02968 9.40737 7.18351 4.85422 11.9999 4.85422C16.8057 4.85422 20.968 9.40896 22.2007 10.899C20.9701 12.3896 16.8162 16.9427 11.9999 16.9427Z" fill="#FE9063"/><path d="M11.9998 6.16821C9.38224 6.16821 7.25256 8.29005 7.25256 10.898C7.25256 13.506 9.38224 15.6278 11.9998 15.6278C14.6174 15.6278 16.7471 13.506 16.7471 10.898C16.7471 8.29005 14.6174 6.16821 11.9998 6.16821ZM11.9998 14.0512C10.2547 14.0512 8.83502 12.6367 8.83502 10.898C8.83502 9.15932 10.2547 7.74484 11.9998 7.74484C13.7449 7.74484 15.1646 9.15932 15.1646 10.898C15.1646 12.6367 13.745 14.0512 11.9998 14.0512Z" fill="#FE9063"/><path d="M5 1L18.5 20" stroke="#FE9063" stroke-width="2"/></svg>`,
	email: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 6L12 13L2 6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
}

const appTheme = { COLORS, LIGHT_COLORS, DARK_COLORS, SIZES, FONTS, FONT_FAMILY, FONT_ASSETS, SPACING, RADII, TYPE_SCALE, SHADOWS };
export default appTheme;
