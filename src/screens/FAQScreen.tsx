import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Header from '../components/common/Header';
import {colors, spacing, typography} from '../theme';

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQCategory {
  title: string;
  items: FAQItem[];
}

const FAQ_DATA: FAQCategory[] = [
  {
    title: 'Orders & Shipping',
    items: [
      {
        question: 'How do I place an order?',
        answer:
          'Browse our collections, add items to your cart, and proceed to checkout. You can pay via COD, credit/debit card, or bank transfer.',
      },
      {
        question: 'How long does delivery take?',
        answer:
          'Standard delivery takes 2–7 business days depending on your location. Major cities usually receive orders within 2–3 days.',
      },
      {
        question: 'How can I track my order?',
        answer:
          'Once your order is shipped, you will receive a tracking number via email and SMS. You can also track your order in the Account section under My Orders.',
      },
      {
        question: 'Do you ship nationwide?',
        answer:
          'Yes, we deliver across Pakistan. Delivery to remote areas may take an additional 1–2 days.',
      },
      {
        question: 'Can I change my delivery address after placing an order?',
        answer:
          'Please contact our support team within 2 hours of placing your order. After that, changes may not be possible if the order has already been processed.',
      },
      {
        question: 'What are the shipping charges?',
        answer:
          'Shipping is PKR 250 for orders under Rs.5,000. Orders above Rs.5,000 qualify for free shipping.',
      },
      {
        question: 'What if my order is delayed?',
        answer:
          'Unforeseen delays can occur due to weather, holidays, or courier issues. Contact our support team if your order exceeds the expected delivery window.',
      },
      {
        question: 'Can I cancel my order?',
        answer:
          'Orders can be cancelled within 2 hours of placement. After processing begins, cancellation is not guaranteed. Please contact support for assistance.',
      },
      {
        question: 'Do you offer same-day delivery?',
        answer:
          'Same-day delivery is available in select cities for orders placed before 12 PM. Check availability at checkout.',
      },
      {
        question: 'Will I be notified when my order arrives?',
        answer:
          'Yes, you will receive SMS and email notifications when your order is out for delivery and upon delivery.',
      },
      {
        question: 'What if I am not home at the time of delivery?',
        answer:
          'The courier will attempt delivery up to 3 times. You can also authorize someone else to receive the package on your behalf.',
      },
    ],
  },
  {
    title: 'Returns & Exchanges',
    items: [
      {
        question: 'What is your return policy?',
        answer:
          'We offer a 7-day easy return policy. Items must be unworn, unwashed, and in original packaging with tags attached.',
      },
      {
        question: 'How do I initiate a return?',
        answer:
          'Go to My Orders, select the order, and click "Return." Fill in the reason and our team will arrange a pickup.',
      },
      {
        question: 'Do I get a refund or store credit?',
        answer:
          'Returns are issued as store credit that you can use for future purchases. Refunds to original payment method are available for prepaid orders within 5–7 business days.',
      },
      {
        question: 'Can I exchange an item for a different size?',
        answer:
          'Yes, size exchanges are available. Initiate a return and place a new order for the desired size. Store credit from the return can be applied.',
      },
      {
        question: 'Who pays for return shipping?',
        answer:
          'If the item is defective or we sent the wrong product, we cover return shipping. For other returns, a PKR 200 fee may apply.',
      },
      {
        question: 'What items are non-returnable?',
        answer:
          'Fragrances, beauty products, underwear, and sale/clearance items cannot be returned for hygiene and policy reasons.',
      },
    ],
  },
  {
    title: 'Payment',
    items: [
      {
        question: 'What payment methods do you accept?',
        answer:
          'We accept Cash on Delivery (COD), Visa, Mastercard, JazzCash, EasyPaisa, and bank transfer.',
      },
      {
        question: 'Is Cash on Delivery available?',
        answer:
          'Yes, COD is available across Pakistan. An additional PKR 100 handling fee applies for COD orders.',
      },
      {
        question: 'Is it safe to use my credit/debit card?',
        answer:
          'Absolutely. We use SSL encryption and partner with certified payment gateways to protect your financial information.',
      },
      {
        question: 'Can I use multiple payment methods?',
        answer:
          'Currently, only one payment method can be used per order. Store credit can be combined with another payment method.',
      },
      {
        question: 'My payment failed but I was charged. What do I do?',
        answer:
          'Contact our support team immediately. Failed transaction amounts are usually reversed within 5–7 business days.',
      },
    ],
  },
  {
    title: 'Products',
    items: [
      {
        question: 'Are your products authentic?',
        answer:
          'Yes, all products sold on ZARR are 100% authentic. We source directly from brands and authorized distributors.',
      },
      {
        question: 'How do I find my size?',
        answer:
          'Each product page has a size guide. You can also check our general Size Guide accessible from the product detail page.',
      },
      {
        question: 'Do you restock sold-out items?',
        answer:
          'Some items are restocked based on demand. You can sign up for "Back in Stock" notifications on the product page.',
      },
      {
        question: 'Are product colors accurate on screen?',
        answer:
          'We strive for accurate representation, but slight color variations may occur due to screen settings and lighting.',
      },
      {
        question: 'Do you sell unstitched fabric?',
        answer:
          'Yes, we offer both ready-to-wear and unstitched collections. Use the filter options to narrow your search.',
      },
    ],
  },
  {
    title: 'Account & General',
    items: [
      {
        question: 'How do I create an account?',
        answer:
          'Click "Create Account" on the login page. Fill in your name, email, and password to register.',
      },
      {
        question: 'I forgot my password. How do I reset it?',
        answer:
          'Click "Forgot Your Password?" on the login page and enter your email. You will receive a password reset link.',
      },
      {
        question: 'Can I update my account details?',
        answer:
          'Yes, go to Account Details in your profile to update your name, email, phone number, and addresses.',
      },
      {
        question: 'How do I unsubscribe from newsletters?',
        answer:
          'Click the unsubscribe link at the bottom of any marketing email, or update your preferences in Account Settings.',
      },
      {
        question: 'How do I contact customer support?',
        answer:
          'You can reach us via WhatsApp at +92 300 6010300, email at support@zarr.pk, or through the Contact Us page. Our support hours are Mon–Sat, 10 AM – 7 PM.',
      },
    ],
  },
];

const FAQScreen: React.FC = () => {
  const [expandedCategory, setExpandedCategory] = useState<number | null>(null);
  const [expandedQuestion, setExpandedQuestion] = useState<string | null>(null);

  const toggleCategory = (index: number) => {
    setExpandedCategory(expandedCategory === index ? null : index);
    setExpandedQuestion(null);
  };

  const toggleQuestion = (key: string) => {
    setExpandedQuestion(expandedQuestion === key ? null : key);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header showBack title="FAQ" />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <Text style={styles.subtitle}>
          Find answers to commonly asked questions
        </Text>

        {FAQ_DATA.map((category, catIndex) => {
          const isCatOpen = expandedCategory === catIndex;
          return (
            <View key={category.title} style={styles.categoryBlock}>
              <TouchableOpacity
                style={styles.categoryHeader}
                onPress={() => toggleCategory(catIndex)}
                activeOpacity={0.7}>
                <Text style={styles.categoryTitle}>{category.title}</Text>
                <Ionicons
                  name={isCatOpen ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={colors.text}
                />
              </TouchableOpacity>

              {isCatOpen && (
                <View style={styles.categoryContent}>
                  {category.items.map((item, qIndex) => {
                    const qKey = `${catIndex}-${qIndex}`;
                    const isOpen = expandedQuestion === qKey;
                    return (
                      <View key={qKey} style={styles.faqItem}>
                        <TouchableOpacity
                          onPress={() => toggleQuestion(qKey)}
                          activeOpacity={0.7}
                          style={styles.questionRow}>
                          <Text style={styles.questionText}>
                            {item.question}
                          </Text>
                          <Ionicons
                            name={isOpen ? 'remove' : 'add'}
                            size={18}
                            color={colors.primary}
                          />
                        </TouchableOpacity>
                        {isOpen && (
                          <Text style={styles.answerText}>{item.answer}</Text>
                        )}
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          );
        })}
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
  subtitle: {
    ...typography.body,
    color: colors.textSecondary,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  categoryBlock: {
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.white,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
  },
  categoryTitle: {
    ...typography.bodyBold,
    color: colors.text,
    fontSize: 15,
  },
  categoryContent: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  faqItem: {
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  questionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingRight: spacing.xs,
  },
  questionText: {
    ...typography.body,
    color: colors.text,
    flex: 1,
    fontWeight: '500',
    paddingRight: spacing.sm,
  },
  answerText: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 18,
    marginTop: spacing.xs,
    paddingRight: spacing.lg,
  },
});

export default FAQScreen;
