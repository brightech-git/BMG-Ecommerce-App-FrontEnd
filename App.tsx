import 'react-native-gesture-handler';
import { useFonts } from 'expo-font';
import { FONT_ASSETS, FONTS } from './app/constants/theme';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import { QueryClientProvider } from '@tanstack/react-query';
import FlashMessage from 'react-native-flash-message';
import store from './app/redux/store';
import { queryClient } from './app/api/queryClient';
import Route from './app/Navigations/Route';
import { ToastProvider } from './app/components/commoncomponents/Toast';
import { ThemeProvider, useTheme } from './app/context/ThemeContext';

// Inner component so useTheme() can read the Provider above it
function AppShell() {
  const { isDark, colors, isReady } = useTheme();
  if (!isReady) return null;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.card }}>
      <StatusBar style={isDark ? 'light' : 'dark'} backgroundColor={colors.card} />
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <ToastProvider>
            <Route />
          </ToastProvider>
        </QueryClientProvider>
      </Provider>
    </SafeAreaView>
  );
}

export default function App() {
  const [loaded, fontError] = useFonts(FONT_ASSETS);
  if (fontError) throw fontError;

  if (!loaded) return null;

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AppShell />
      </ThemeProvider>
      <FlashMessage position="top" floating titleStyle={FONTS.fontSemiBold} textStyle={FONTS.fontRegular} />
    </SafeAreaProvider>
  );
}
