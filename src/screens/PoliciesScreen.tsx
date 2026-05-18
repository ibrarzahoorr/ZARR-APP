import React, {useState} from 'react';
import {View, Text, ScrollView, StyleSheet, TouchableOpacity} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Header from '../components/common/Header';
import {colors, spacing, typography} from '../theme';

type PolicyTab = 'delivery' | 'terms' | 'privacy';

const PoliciesScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<PolicyTab>('delivery');

  const renderContent = () => {
    switch (activeTab) {
      case 'delivery':
        return (
          <View style={styles.content}>
            <Text style={styles.contentTitle}>Delivery & Returns Policy</Text>

            <Text style={styles.contentHeading}>Delivery</Text>
            <Text style={styles.paragraph}>
              We deliver across Pakistan. Standard delivery takes 2–7 business
              days depending on your location. Orders placed before 12 PM in
              select cities may qualify for same-day delivery.
            </Text>
            <Text style={styles.paragraph}>
              Shipping is PKR 250 for orders under Rs.5,000. Orders above
              Rs.5,000 enjoy free standard shipping.
            </Text>

            <Text style={styles.contentHeading}>Returns</Text>
            <Text style={styles.paragraph}>
              We offer a 7-day easy return policy from the date of delivery.
              Items must be unworn, unwashed, and in their original packaging
              with all tags attached.
            </Text>
            <Text style={styles.paragraph}>
              Returns are processed as store credit. Refunds to the original
              payment method are available for prepaid orders and may take 5–7
              business days.
            </Text>

            <Text style={styles.contentHeading}>Non-Returnable Items</Text>
            <Text style={styles.paragraph}>
              Fragrances, beauty products, underwear, and clearance items cannot
              be returned for hygiene and policy reasons.
            </Text>

            <Text style={styles.contentHeading}>Exchanges</Text>
            <Text style={styles.paragraph}>
              Size exchanges are available. Initiate a return for the original
              item and place a new order for the desired size. Store credit from
              the return can be applied to the new purchase.
            </Text>

            <Text style={styles.contentHeading}>Return Shipping</Text>
            <Text style={styles.paragraph}>
              If the item is defective or we sent the wrong product, we cover
              return shipping costs. For other returns, a PKR 200 fee may apply.
            </Text>
          </View>
        );
      case 'terms':
        return (
          <View style={styles.content}>
            <Text style={styles.contentTitle}>Terms & Conditions</Text>

            <Text style={styles.contentHeading}>1. General</Text>
            <Text style={styles.paragraph}>
              By accessing and using the ZARR mobile application and website,
              you agree to be bound by these Terms & Conditions. These terms
              apply to all users and govern your use of our services.
            </Text>

            <Text style={styles.contentHeading}>2. Account</Text>
            <Text style={styles.paragraph}>
              You are responsible for maintaining the confidentiality of your
              account credentials. You agree to provide accurate and complete
              information when creating an account and to update it as necessary.
            </Text>

            <Text style={styles.contentHeading}>3. Orders</Text>
            <Text style={styles.paragraph}>
              All orders are subject to availability and confirmation. ZARR
              reserves the right to cancel any order due to stock issues,
              pricing errors, or suspected fraudulent activity.
            </Text>

            <Text style={styles.contentHeading}>4. Pricing</Text>
            <Text style={styles.paragraph}>
              All prices are listed in Pakistani Rupees (PKR) and include
              applicable taxes. Prices are subject to change without prior
              notice. Promotional offers are subject to specific terms.
            </Text>

            <Text style={styles.contentHeading}>5. Intellectual Property</Text>
            <Text style={styles.paragraph}>
              All content on the ZARR platform, including logos, text, images,
              and designs, is the property of ZARR or its licensors and is
              protected by intellectual property laws.
            </Text>

            <Text style={styles.contentHeading}>6. Limitation of Liability</Text>
            <Text style={styles.paragraph}>
              ZARR shall not be liable for any indirect, incidental, or
              consequential damages arising from the use of our services. Our
              total liability shall not exceed the amount paid by you for the
              relevant order.
            </Text>

            <Text style={styles.contentHeading}>7. Governing Law</Text>
            <Text style={styles.paragraph}>
              These terms are governed by the laws of Pakistan. Any disputes
              shall be subject to the exclusive jurisdiction of the courts in
              Lahore, Pakistan.
            </Text>
          </View>
        );
      case 'privacy':
        return (
          <View style={styles.content}>
            <Text style={styles.contentTitle}>Privacy Policy</Text>

            <Text style={styles.contentHeading}>1. Information We Collect</Text>
            <Text style={styles.paragraph}>
              We collect personal information you provide, such as your name,
              email address, phone number, delivery address, and payment details.
              We also collect device information and usage data automatically.
            </Text>

            <Text style={styles.contentHeading}>2. How We Use Your Information</Text>
            <Text style={styles.paragraph}>
              Your information is used to process orders, deliver products,
              communicate with you, improve our services, and personalize your
              shopping experience.
            </Text>

            <Text style={styles.contentHeading}>3. Data Sharing</Text>
            <Text style={styles.paragraph}>
              We do not sell your personal data. We share information with
              trusted third parties only as necessary to fulfill orders (e.g.,
              courier partners, payment processors) and comply with legal
              requirements.
            </Text>

            <Text style={styles.contentHeading}>4. Data Security</Text>
            <Text style={styles.paragraph}>
              We implement industry-standard security measures to protect your
              personal information. However, no method of electronic
              transmission or storage is 100% secure.
            </Text>

            <Text style={styles.contentHeading}>5. Cookies & Tracking</Text>
            <Text style={styles.paragraph}>
              We use cookies and similar technologies to analyze usage patterns
              and improve your experience. You can manage cookie preferences
              through your device settings.
            </Text>

            <Text style={styles.contentHeading}>6. Your Rights</Text>
            <Text style={styles.paragraph}>
              You have the right to access, correct, or delete your personal
              data. To exercise these rights, contact us at support@zarr.pk.
            </Text>

            <Text style={styles.contentHeading}>7. Policy Updates</Text>
            <Text style={styles.paragraph}>
              We may update this privacy policy from time to time. Continued use
              of our services after changes constitutes acceptance of the
              updated policy.
            </Text>
          </View>
        );
    }
  };

  const tabs: {key: PolicyTab; label: string}[] = [
    {key: 'delivery', label: 'Delivery & Returns'},
    {key: 'terms', label: 'Terms & Conditions'},
    {key: 'privacy', label: 'Privacy Policy'},
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header showBack title="Policies" />
      <View style={styles.tabBar}>
        {tabs.map(tab => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.tab,
              activeTab === tab.key && styles.activeTab,
            ]}
            onPress={() => setActiveTab(tab.key)}
            activeOpacity={0.7}>
            <Text
              style={[
                styles.tabText,
                activeTab === tab.key && styles.activeTabText,
              ]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {renderContent()}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: colors.primary,
  },
  tabText: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  activeTabText: {
    color: colors.text,
    fontWeight: '700',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  contentTitle: {
    ...typography.h2,
    color: colors.text,
    marginBottom: spacing.lg,
  },
  contentHeading: {
    ...typography.bodyBold,
    color: colors.text,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  paragraph: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 20,
    marginBottom: spacing.sm,
  },
});

export default PoliciesScreen;
