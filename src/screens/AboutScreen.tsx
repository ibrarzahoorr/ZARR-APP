import React from 'react';
import {View, Text, ScrollView, StyleSheet} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Header from '../components/common/Header';
import {colors, spacing, typography} from '../theme';

const AboutScreen: React.FC = () => {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header showBack title="About ZARR" />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Hero Banner */}
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>ZARR</Text>
          <Text style={styles.heroTagline}>Fashion Without Limits</Text>
        </View>

        {/* Mission Statement */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Our Mission</Text>
          <Text style={styles.bodyText}>
            At ZARR, we believe that great fashion should be accessible to
            everyone. Our mission is to bring you the best of Pakistani and
            international fashion — curated, authentic, and delivered to your
            doorstep.
          </Text>
          <Text style={styles.bodyText}>
            We partner with over 100 of Pakistan's most loved brands to offer a
            shopping experience that is seamless, reliable, and exciting. From
            everyday essentials to statement pieces, ZARR is your one-stop
            destination for all things fashion.
          </Text>
        </View>

        {/* Values */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What We Stand For</Text>
          <View style={styles.valueCard}>
            <Text style={styles.valueTitle}>Authenticity First</Text>
            <Text style={styles.valueDesc}>
              Every product on ZARR is 100% genuine, sourced directly from
              brands and authorized distributors.
            </Text>
          </View>
          <View style={styles.valueCard}>
            <Text style={styles.valueTitle}>Customer Obsessed</Text>
            <Text style={styles.valueDesc}>
              Your satisfaction drives everything we do. From easy returns to
              responsive support, we put you at the center.
            </Text>
          </View>
          <View style={styles.valueCard}>
            <Text style={styles.valueTitle}>Inclusive Fashion</Text>
            <Text style={styles.valueDesc}>
              We celebrate diversity in style. Our collections span women's,
              men's, and kids' fashion — from eastern wear to western styles.
            </Text>
          </View>
          <View style={styles.valueCard}>
            <Text style={styles.valueTitle}>Sustainability</Text>
            <Text style={styles.valueDesc}>
              We are committed to reducing our environmental footprint through
              responsible packaging and ethical sourcing practices.
            </Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>100+</Text>
            <Text style={styles.statLabel}>Brands</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>50K+</Text>
            <Text style={styles.statLabel}>Products</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>500K+</Text>
            <Text style={styles.statLabel}>Happy Customers</Text>
          </View>
        </View>

        {/* Footer note */}
        <View style={styles.section}>
          <Text style={styles.bodyText}>
            Founded in 2024, ZARR is headquartered in Lahore, Pakistan. We
            deliver across the nation and are continuously expanding our
            offerings to serve you better.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  hero: {
    backgroundColor: colors.black,
    paddingVertical: spacing.xxxl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: {
    fontSize: 36,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 8,
  },
  heroTagline: {
    ...typography.body,
    color: colors.white,
    marginTop: spacing.xs,
    letterSpacing: 2,
  },
  section: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xl,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.md,
  },
  bodyText: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  valueCard: {
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  valueTitle: {
    ...typography.bodyBold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  valueDesc: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: spacing.xl,
    marginHorizontal: spacing.md,
    backgroundColor: colors.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: spacing.md,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.primary,
  },
  statLabel: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
});

export default AboutScreen;
