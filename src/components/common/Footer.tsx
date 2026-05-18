import React from 'react';
import {View, Text, TouchableOpacity, ScrollView, StyleSheet, Linking} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useNavigation} from '@react-navigation/native';
import {colors, spacing, typography} from '../../theme';
import type {StackProps} from '../../navigation/types';

interface FooterLink {
  label: string;
  route?: string;
  url?: string;
}

const HELP_LINKS: FooterLink[] = [
  {label: 'FAQ', route: 'FAQ'},
  {label: 'Contact Us', route: 'Contact'},
  {label: 'Track Order', route: 'TrackOrder'},
  {label: 'Delivery & Returns', route: 'Policies'},
  {label: 'Terms & Conditions', route: 'Policies'},
  {label: 'Privacy Policy', route: 'Policies'},
];

const ABOUT_LINKS: FooterLink[] = [
  {label: 'About ZARR', route: 'About'},
  {label: 'Our Brands', route: 'Categories'},
];

const SOCIAL_LINKS = [
  {icon: 'logo-instagram' as const, url: 'https://www.instagram.com/zarr.official'},
  {icon: 'logo-tiktok' as const, url: 'https://www.tiktok.com/@zarr.official'},
  {icon: 'logo-pinterest' as const, url: 'https://www.pinterest.com/zarr.official'},
  {icon: 'logo-facebook' as const, url: 'https://www.facebook.com/zarr.official'},
  {icon: 'logo-youtube' as const, url: 'https://www.youtube.com/@zarr.official'},
  {icon: 'logo-linkedin' as const, url: 'https://www.linkedin.com/company/zarr.official'},
];

const Footer: React.FC = () => {
  const navigation = useNavigation<StackProps<'MainTabs'>['navigation']>();

  const handleLinkPress = (link: FooterLink) => {
    if (link.route) {
      (navigation as any).navigate(link.route);
    } else if (link.url) {
      Linking.openURL(link.url).catch(() => {});
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.columnsWrap}>
        {/* Help & Information */}
        <View style={styles.column}>
          <Text style={styles.columnTitle}>Help & Information</Text>
          {HELP_LINKS.map(link => (
            <TouchableOpacity
              key={link.label}
              onPress={() => handleLinkPress(link)}
              activeOpacity={0.7}>
              <Text style={styles.linkText}>{link.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* About ZARR */}
        <View style={styles.column}>
          <Text style={styles.columnTitle}>About ZARR</Text>
          {ABOUT_LINKS.map(link => (
            <TouchableOpacity
              key={link.label}
              onPress={() => handleLinkPress(link)}
              activeOpacity={0.7}>
              <Text style={styles.linkText}>{link.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Social Icons */}
      <View style={styles.socialRow}>
        {SOCIAL_LINKS.map(social => (
          <TouchableOpacity
            key={social.icon}
            onPress={() => Linking.openURL(social.url).catch(() => {})}
            style={styles.socialIcon}
            activeOpacity={0.7}>
            <Ionicons name={social.icon} size={20} color={colors.white} />
          </TouchableOpacity>
        ))}
      </View>

      {/* Copyright */}
      <Text style={styles.copyright}>
        © 2025 ZARR, All rights reserved
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.footer,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxxl,
    paddingHorizontal: spacing.md,
  },
  columnsWrap: {
    gap: spacing.xxxl,
    paddingBottom: spacing.lg,
  },
  column: {
    minWidth: 150,
  },
  columnTitle: {
    ...typography.bodyBold,
    color: colors.white,
    fontSize: 13,
    marginBottom: spacing.md,
    letterSpacing: 0.5,
  },
  linkText: {
    ...typography.caption,
    color: '#AAAAAA',
    marginBottom: spacing.sm,
    lineHeight: 18,
  },
  socialRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: '#333333',
  },
  socialIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#555555',
    alignItems: 'center',
    justifyContent: 'center',
  },
  copyright: {
    ...typography.caption,
    color: '#666666',
    marginTop: spacing.lg,
  },
});

export default Footer;
