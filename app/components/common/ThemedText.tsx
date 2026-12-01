import React, { createContext, forwardRef, useContext } from 'react';
import {
  Text as NativeText, TextInput as NativeTextInput, StyleSheet,
  TextProps, TextInputProps, TextStyle,
} from 'react-native';
import { FONTS, FontWeight, FONT_FAMILY, TypographyVariant, resolveFontFamily } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

// React Native inherits nested text styles. Preserve that inheritance while
// resolving legacy weight overrides to the corresponding bundled Poppins file.
const ParentTextStyle = createContext<TextStyle | null>(null);

export type ThemedTextProps = TextProps & {
  variant?: TypographyVariant;
  weight?: FontWeight;
};

export const ThemedText = forwardRef<NativeText, ThemedTextProps>(
  ({ variant, weight, style, children, ...props }, ref) => {
    const { colors } = useTheme();
    const parent = useContext(ParentTextStyle);
    const own = StyleSheet.flatten(style) ?? {};
    const resolved: TextStyle = {
      ...(parent ?? { ...FONTS.body, color: colors.text }),
      ...(variant?.startsWith('h') ? { color: colors.title } : {}),
      ...(variant ? FONTS[variant] : {}),
      ...own,
    };
    if (own.fontSize !== undefined && own.lineHeight === undefined) {
      resolved.lineHeight = Math.ceil(own.fontSize * 1.5);
    }
    if (weight) {
      resolved.fontFamily = FONT_FAMILY[weight];
      resolved.fontWeight = undefined;
    }
    resolved.fontFamily = resolveFontFamily(resolved);
    // Each static font is already the correct weight/style.
    resolved.fontWeight = 'normal';
    resolved.fontStyle = 'normal';
    // Only typography inherits; copying layout would duplicate a parent's
    // padding, background, borders, and transforms on nested labels.
    const inherited: TextStyle = {
      fontFamily: resolved.fontFamily, fontSize: resolved.fontSize,
      lineHeight: resolved.lineHeight, color: resolved.color,
      letterSpacing: resolved.letterSpacing, textAlign: resolved.textAlign,
      textDecorationLine: resolved.textDecorationLine, textTransform: resolved.textTransform,
    };
    return (
      <ParentTextStyle.Provider value={inherited}>
        <NativeText ref={ref} {...props} style={resolved}>{children}</NativeText>
      </ParentTextStyle.Provider>
    );
  },
);
ThemedText.displayName = 'ThemedText';

// Retain the native imperative ref API (focus, blur, clear, etc.).
export type ThemedTextInput = NativeTextInput;
export const ThemedTextInput = forwardRef<NativeTextInput, TextInputProps>(
  ({ style, placeholderTextColor, ...props }, ref) => {
    const { colors } = useTheme();
    const resolved: TextStyle = { ...FONTS.body, color: colors.text, ...StyleSheet.flatten(style) };
    const own = StyleSheet.flatten(style);
    if (own?.fontSize !== undefined && own.lineHeight === undefined) {
      resolved.lineHeight = Math.ceil(own.fontSize * 1.5);
    }
    resolved.fontFamily = resolveFontFamily(resolved);
    resolved.fontWeight = 'normal';
    resolved.fontStyle = 'normal';
    return (
      <NativeTextInput
        ref={ref} {...props} style={resolved}
        placeholderTextColor={placeholderTextColor ?? colors.placeholder}
      />
    );
  },
);
ThemedTextInput.displayName = 'ThemedTextInput';
