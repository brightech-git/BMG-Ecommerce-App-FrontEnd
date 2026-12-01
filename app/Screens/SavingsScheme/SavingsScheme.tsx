import React, { useEffect, useState } from 'react';
import { Alert, Image, Linking, Platform, RefreshControl, ScrollView, StatusBar, StyleSheet, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { StackScreenProps } from '@react-navigation/stack';
import { useQuery } from '@tanstack/react-query';
import { RootStackParamList } from '../../Navigations/RootStackParamList';
import { ThemedText as Text } from '../../components/common/ThemedText';
import { useTheme } from '../../context/ThemeContext';
import { RADII, SIZES, SPACING } from '../../constants/theme';
import { getSchemeContent, SchemeLanguage, SchemeRecord, schemeImageUrl, SCHEME_ANDROID_URL, SCHEME_IOS_URL, SCHEME_PAGE_URL } from '../../api/services/schemeService';
import { SCHEME_FAQS } from './schemeFaqs';
import AppStoreBadge from '../../assets/badges/app-store.svg';
import GooglePlayBadge from '../../assets/badges/google-play.svg';

type Props = StackScreenProps<RootStackParamList, 'SavingsScheme'>;
const openLink = async (url: string) => {
  try { await Linking.openURL(url); }
  catch { Alert.alert('Unable to open link', 'Please try again when a browser or app store is available.'); }
};

// Give remote posters explicit dimensions, preserving their original aspect
// ratio so scheme terms and embedded text are never cropped.
const SchemeImage = ({ record, height, landscape = false }: { record: SchemeRecord; height?: number; landscape?: boolean }) => {
  const { colors: C } = useTheme();
  const uri = schemeImageUrl(landscape ? record.BigSchemeImage || record.SchemeImage : record.SchemeImage || record.BigSchemeImage);
  const [width, setWidth] = useState(0);
  const [ratio, setRatio] = useState(0.8);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    setFailed(false);
    setRatio(0.8);
  }, [uri]);
  if (!uri) return null;
  return (
    <View onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)} style={[styles.imageWrap, { backgroundColor: C.card }]}>
      {failed ? (
        <TouchableOpacity style={[styles.imageRetry, height ? { height } : undefined]} onPress={() => { setFailed(false); setAttempt(value => value + 1); }}>
          <Feather name="image" size={28} color={C.textLight} />
          <Text style={{ color: C.text }}>Image unavailable. Tap to retry.</Text>
        </TouchableOpacity>
      ) : width > 0 && (
        <Image key={`${uri}-${attempt}`} source={{ uri }} resizeMode="contain"
          style={{ width, height: height ?? width / ratio }}
          accessibilityLabel={record.schemeName?.trim() || 'BMG savings scheme information'} accessible
          onLoad={({ nativeEvent }) => {
            const { width: imageWidth, height: imageHeight } = nativeEvent.source;
            if (imageWidth > 0 && imageHeight > 0) setRatio(imageWidth / imageHeight);
          }}
          onError={() => setFailed(true)} />
      )}
    </View>
  );
};

const SchemeCarousel = ({ records, banner = false }: { records: SchemeRecord[]; banner?: boolean }) => {
  const { colors: C } = useTheme();
  const { height: windowHeight } = useWindowDimensions();
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState(0);
  useEffect(() => { setActive(0); }, [width]);
  const slideHeight = banner ? width * 5 / 16 : Math.min(width * 1.35, windowHeight * 0.68);
  if (!records.length) return null;
  return (
    <View style={styles.carousel} onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}>
      {width > 0 && (
        <ScrollView key={width} horizontal pagingEnabled showsHorizontalScrollIndicator={false}
          directionalLockEnabled nestedScrollEnabled
          style={{ height: slideHeight }}
          onMomentumScrollEnd={({ nativeEvent }) => setActive(Math.max(0, Math.min(records.length - 1, Math.round(nativeEvent.contentOffset.x / width))))}>
          {records.map(record => (
            <View key={record.Id} style={{ width, height: slideHeight }}>
              <SchemeImage record={record} height={slideHeight} landscape={banner} />
            </View>
          ))}
        </ScrollView>
      )}
      {records.length > 1 && (
        <View style={styles.pagination}>
          <View style={styles.dots}>
            {records.map((record, index) => <View key={record.Id} style={[styles.dot, { backgroundColor: active === index ? C.primary : C.borderColor, width: active === index ? SPACING.lg : SPACING.sm }]} />)}
          </View>
          <Text variant="caption" style={{ color: C.textLight }}>Swipe to explore {active + 1} / {records.length}</Text>
        </View>
      )}
      {!banner && !!records[active]?.SchemeDescription && <Text style={{ color: C.text }}>{records[active].SchemeDescription}</Text>}
    </View>
  );
};

const SavingsScheme = ({ navigation }: Props) => {
  const { colors: C } = useTheme();
  const [language, setLanguage] = useState<SchemeLanguage>('en');
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const query = useQuery({
    queryKey: ['savingsSchemes', language],
    queryFn: ({ signal }) => getSchemeContent(language, signal),
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
  const stores = Platform.OS === 'ios' ? ['ios', 'android'] as const : ['android', 'ios'] as const;
  return (
    <View style={[styles.safe, { backgroundColor: C.background }]}>
      <StatusBar barStyle={C.statusBar} backgroundColor={C.card} />
      <View style={[styles.header, { backgroundColor: C.card, borderBottomColor: C.borderColor }]}>
        <TouchableOpacity style={styles.headerButton} onPress={() => navigation.goBack()} accessibilityLabel="Go back" accessibilityRole="button">
          <Feather name="arrow-left" size={22} color={C.title} />
        </TouchableOpacity>
        <Text variant="h5" style={styles.headerTitle}>Savings Schemes</Text>
        <View style={styles.headerButton} />
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} tintColor={C.primary} colors={[C.primary]} />}>
        <View style={styles.intro}>
          <Text variant="h3">Save for something special</Text>
          <Text style={{ color: C.textLight }}>Explore BMG Jewellers savings plans and join through the BMG Digi Scheme app.</Text>
          <View style={styles.languages}>
            {(['en', 'tm'] as const).map(value => (
              <TouchableOpacity key={value} accessibilityRole="button" accessibilityState={{ selected: language === value }}
                onPress={() => { setLanguage(value); setOpenFaq(null); }}
                style={[styles.language, { backgroundColor: language === value ? C.primaryLight : C.card, borderColor: language === value ? C.primary : C.borderColor }]}>
                <Text weight="medium" style={{ color: language === value ? C.primary : C.text }}>{value === 'en' ? 'English' : '\u0BA4\u0BAE\u0BBF\u0BB4\u0BCD'}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        {/* {query.isLoading && <Text style={[styles.notice, { color: C.textLight }]}>Loading scheme information...</Text>}
        {query.isError && (
          <View style={[styles.notice, { backgroundColor: C.card }]}>
            <Text style={{ color: C.text }}>{query.data ? 'Unable to refresh. Showing the last loaded schemes.' : 'Unable to load schemes. Please try again.'}</Text>
            <TouchableOpacity onPress={() => void query.refetch()} style={styles.retryButton}><Text weight="semiBold" style={{ color: C.primary }}>Retry</Text></TouchableOpacity>
          </View>
        )}
        {query.data && <SchemeCarousel key={`banners-${language}`} records={query.data.banners} banner />} */}

        {!!query.data && <Text variant="h5">Available Schemes</Text>}
        {query.data && query.data.schemes.length === 0 && <Text style={{ color: C.textLight }}>No schemes are published in this language yet. Try another language or check again later.</Text>}
        {query.data && <SchemeCarousel key={language} records={query.data.schemes} />}

        <View style={[styles.download, { backgroundColor: C.card, borderColor: C.borderColor }]}>
          <Feather name="smartphone" size={28} color={C.primary} />
          <Text variant="h5">Join with BMG Digi Scheme</Text>
          <Text style={{ color: C.text }}>Download the app to join a scheme and manage your payments.</Text>
          <View style={styles.storeBadges}>
            {stores.map(store => (
              <TouchableOpacity key={store} accessibilityRole="link"
                accessibilityLabel={store === 'ios' ? 'Download BMG Digi Scheme on the App Store' : 'Get BMG Digi Scheme on Google Play'}
                onPress={() => void openLink(store === 'ios' ? SCHEME_IOS_URL : SCHEME_ANDROID_URL)}
                style={styles.storeBadgeButton} activeOpacity={0.8}>
                {store === 'ios' ? <AppStoreBadge width={156} height={48} /> : <GooglePlayBadge width={156} height={48} />}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <Text variant="h5">Frequently Asked Questions</Text>
        <View style={[styles.faqs, { backgroundColor: C.card, borderColor: C.borderColor }]}>
          {SCHEME_FAQS[language].map((faq, index) => (
            <View key={`${language}-${index}`} style={index > 0 ? { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.borderColor } : undefined}>
              <TouchableOpacity accessibilityRole="button" accessibilityState={{ expanded: openFaq === index }} style={styles.question} onPress={() => setOpenFaq(openFaq === index ? null : index)}>
                <Text weight="medium" style={styles.questionText}>{faq.question}</Text>
                <Feather name={openFaq === index ? 'minus' : 'plus'} size={18} color={C.primary} />
              </TouchableOpacity>
              {openFaq === index && <Text style={[styles.answer, { color: C.text }]}>{faq.answer}</Text>}
            </View>
          ))}
        </View>
        {/* <TouchableOpacity accessibilityRole="link" onPress={() => void openLink(SCHEME_PAGE_URL)} style={styles.websiteLink}>
          <Text style={{ color: C.secondary }}>View the scheme website</Text><Feather name="external-link" size={16} color={C.secondary} />
        </TouchableOpacity> */}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', padding: SPACING.sm, borderBottomWidth: StyleSheet.hairlineWidth },
  headerButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, textAlign: 'center' },
  content: { padding: SPACING.lg, gap: SPACING.xl, paddingBottom: SIZES.TAB_BAR_HEIGHT + SPACING.xl },
  intro: { gap: SPACING.md },
  languages: { flexDirection: 'row', gap: SPACING.sm },
  language: { paddingVertical: SPACING.sm, paddingHorizontal: SPACING.lg, borderWidth: 1, borderRadius: RADII.full },
  imageWrap: { width: '100%', borderRadius: RADII.md, overflow: 'hidden' },
  imageRetry: { minHeight: 180, padding: SPACING.lg, alignItems: 'center', justifyContent: 'center', gap: SPACING.md },
  notice: { padding: SPACING.lg, borderRadius: RADII.md, gap: SPACING.sm },
  retryButton: { alignSelf: 'flex-start', paddingVertical: SPACING.sm },
  download: { padding: SPACING.lg, borderRadius: RADII.lg, borderWidth: StyleSheet.hairlineWidth, gap: SPACING.md },
  storeBadges: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: SPACING.md },
  storeBadgeButton: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  carousel: { gap: SPACING.md },
  pagination: { alignItems: 'center', gap: SPACING.sm },
  dots: { flexDirection: 'row', gap: SPACING.xs, alignItems: 'center', justifyContent: 'center' },
  dot: { height: SPACING.sm, borderRadius: RADII.full },
  faqs: { borderRadius: RADII.md, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  question: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, padding: SPACING.lg },
  questionText: { flex: 1 },
  answer: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.lg },
  websiteLink: { flexDirection: 'row', gap: SPACING.sm, alignItems: 'center', justifyContent: 'center', padding: SPACING.sm },
});

export default SavingsScheme;
