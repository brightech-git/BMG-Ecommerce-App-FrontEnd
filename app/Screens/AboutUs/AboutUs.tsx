import React, { useState } from 'react';
import { Image, ScrollView, StatusBar, StyleSheet, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { ThemedText as Text } from '../../components/common/ThemedText';
import { FONTS, RADII, SIZES, SPACING } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

const COMPANY_IMAGE = require('../../assets/images/about.png');
const COMPANY_IMAGE_SIZE = Image.resolveAssetSource(COMPANY_IMAGE);
const COMPANY_IMAGE_RATIO = COMPANY_IMAGE_SIZE.width / COMPANY_IMAGE_SIZE.height;

const STORY = [
  'BMG Jewellers began as a small, family-run business with a simple goal: to offer high-quality, genuine jewellery to the people of Madurai. What started as a humble endeavour has now grown into a trusted name, recognized for our dedication to craftsmanship, value, and customer care.',
  'In a city known for its cultural richness and historic landmarks, BMG Jewellers has created a legacy of trust by offering fine jewellery that embodies both tradition and modern elegance.',
  'Over the years, we have expanded our offerings while staying true to our core principles of fairness, transparency, and integrity. We take pride in the fact that we have built lasting relationships with our customers, many of whom continue to return to us for their special occasions and jewellery needs.',
];

const CRAFTSMANSHIP = [
  'Our master craftsmen blend traditional techniques with contemporary design, creating pieces that honor heritage while embracing modern aesthetics. Each jewellery item is meticulously crafted with attention to every detail.',
  'We specialize in exquisite gold jewellery, brilliant diamonds, and vibrant precious stones, ensuring that every piece meets our rigorous standards of quality and beauty.',
  "Moreover, every item in our collection is crafted using 92.5 BIS hallmark-certified silver, ensuring purity, quality, and authenticity. This certification not only guarantees the silver's purity but also reflects our commitment to providing products that meet the highest standards in the industry.",
];

const REASONS: { icon: React.ComponentProps<typeof Feather>['name']; title: string; body: string }[] = [
  { icon: 'award', title: 'Uncompromising Quality', body: 'We use only the finest materials and employ skilled artisans to create jewellery that stands the test of time.' },
  { icon: 'shield', title: 'Trust & Transparency', body: "For generations, we've built relationships based on honesty, with no hidden costs or compromises." },
  { icon: 'feather', title: 'Heritage & Innovation', body: 'We honor traditional craftsmanship while embracing innovative designs for the modern customer.' },
];

const Section = ({ title, paragraphs, lead }: { title: string; paragraphs?: string[]; lead?: string }) => {
  const { colors: C } = useTheme();
  return (
    <View style={styles.section}>
      <Text variant="h5" style={{ color: C.title }}>{title}</Text>
      {!!lead && <Text style={[styles.body, FONTS.fontSemiBold, { color: C.title }]}>{lead}</Text>}
      {paragraphs?.map((paragraph) => (
        <Text key={paragraph} style={[styles.body, { color: C.text }]}>{paragraph}</Text>
      ))}
    </View>
  );
};

const AboutUs = () => {
  const { colors: C } = useTheme();
  const navigation = useNavigation();
  const { width } = useWindowDimensions();
  const [contentWidth, setContentWidth] = useState(width);

  return (
    <View style={[styles.safe, { backgroundColor: C.background }]}>
      <StatusBar barStyle={C.statusBar} backgroundColor={C.card} />
      <View style={[styles.header, { backgroundColor: C.card, borderBottomColor: C.borderColor }]}>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
        >
          <Feather name="arrow-left" size={22} color={C.title} />
        </TouchableOpacity>
        <Text variant="h5" style={[styles.headerTitle, { color: C.title }]}>About Us</Text>
        <View style={styles.headerButton} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View
          style={[styles.hero, { backgroundColor: C.card }]}
          onLayout={({ nativeEvent }) => setContentWidth(nativeEvent.layout.width)}
        >
          <Image
            source={COMPANY_IMAGE}
            style={[
              styles.companyImage,
              { width: contentWidth, height: contentWidth / COMPANY_IMAGE_RATIO, backgroundColor: C.imagePlaceholder },
            ]}
            resizeMode="contain"
            accessible
            accessibilityLabel="BMG Jewellers company"
          />
          <View style={styles.heroText}>
            <Text variant="h3" style={{ color: C.title }}>BMG Jewellers</Text>
            <Text variant="bodySmall" style={{ color: C.textLight }}>Tradition, craftsmanship & trust in Madurai</Text>
          </View>
        </View>

        <Section title="Our Story" paragraphs={STORY} />
        <Section title="Our Craftsmanship" paragraphs={CRAFTSMANSHIP} />

        <View style={styles.section}>
          <Text variant="h5" style={{ color: C.title }}>Why Choose Us</Text>
          {REASONS.map((reason, index) => (
            <View key={reason.title} style={[styles.reason, index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.borderColor }]}>
              <View style={[styles.reasonIcon, { backgroundColor: C.primaryLight }]}>
                <Feather name={reason.icon} size={20} color={C.primary} />
              </View>
              <View style={styles.reasonContent}>
                <Text variant="bodyMedium" style={{ color: C.title }}>{reason.title}</Text>
                <Text style={[styles.body, { color: C.text }]}>{reason.body}</Text>
              </View>
            </View>
          ))}
        </View>

        <Section
          title="Our Mission"
          lead="At BMG Jewellers, our mission is to make high-quality, beautifully designed jewellery accessible to everyone."
          paragraphs={[
            "We believe in offering our customers genuine products without hidden costs or extra charges. Moreover, every item in our collection is crafted using 92.5 BIS hallmark-certified silver, ensuring purity, quality, and authenticity. This certification not only guarantees the silver's purity but also reflects our commitment to providing products that meet the highest standards in the industry.",
          ]}
        />
        <Section
          title="Our Vision"
          lead="As we continue to grow, our vision is to become a leading name in the jewellery industry, known for our unwavering commitment to quality, transparency, and customer satisfaction."
          paragraphs={[
            'We aim to expand our reach beyond Madurai, bringing our exceptional services and products to customers across South India and beyond, while always maintaining the same personal touch that has defined us since day one.',
          ]}
        />

        <View style={[styles.promise, { backgroundColor: C.card, borderColor: C.borderColor }]}>
          <Feather name="heart" size={24} color={C.primary} />
          <Text variant="h5" style={{ color: C.title }}>Our Promise</Text>
          <Text style={[styles.body, { color: C.text }]}>
            We promise to continue delivering exceptional value, maintaining the highest standards of craftsmanship, and upholding the trust that our customers have placed in us for generations. Your satisfaction is our ultimate goal, and we strive to make every interaction with BMG Jewellers a memorable experience.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.sm, paddingVertical: SPACING.sm, borderBottomWidth: StyleSheet.hairlineWidth },
  headerButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, textAlign: 'center' },
  scroll: { paddingBottom: SIZES.TAB_BAR_HEIGHT + SPACING.xl },
  hero: { overflow: 'hidden' },
  companyImage: { alignSelf: 'center', flexShrink: 0 },
  heroText: { padding: SPACING.lg, gap: SPACING.xs },
  section: { marginTop: SPACING.xl, paddingHorizontal: SPACING.lg, gap: SPACING.md },
  body: { ...FONTS.body, lineHeight: 24 },
  reason: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md, paddingVertical: SPACING.md },
  reasonIcon: { width: 40, height: 40, borderRadius: RADII.md, alignItems: 'center', justifyContent: 'center' },
  reasonContent: { flex: 1, gap: SPACING.xs },
  promise: { marginTop: SPACING.xl, marginHorizontal: SPACING.lg, padding: SPACING.lg, gap: SPACING.md, borderRadius: RADII.lg, borderWidth: StyleSheet.hairlineWidth },
});

export default AboutUs;
