import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {colors, typography, spacing} from '../theme';
import {useAuthStore} from '../store/useAuthStore';
import {formatPrice} from '../utils/helpers';
import type {RootStackProps} from '../navigation/types';

const OrderDetailScreen: React.FC<RootStackProps<'OrderDetail'>> = ({route}) => {
  const {orderId} = route.params;
  const orders = useAuthStore(state => state.orders);
  const order = orders.find(o => o.orderNumber === orderId);

  if (!order) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.centerContent}>
          <Text style={styles.emptyText}>Order not found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const formattedDate = order.processedAt
    ? new Date(order.processedAt).toLocaleDateString('en-PK', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : '';

  const financialStatus = order.financialStatus || 'PENDING';
  const fulfillmentStatus = order.fulfillmentStatus || 'UNFULFILLED';
  const lineItems = order.lineItems?.edges?.map(e => e.node) || [];
  const shippingAddress = order.shippingAddress;

  const subtotal = lineItems.reduce((sum, item) => {
    const price = parseFloat(item.variant?.price?.amount || '0');
    return sum + price * item.quantity;
  }, 0);
  const total = parseFloat(order.totalPrice?.amount || '0');
  const shipping = Math.max(0, total - subtotal);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.orderNumber}>Order #{order.orderNumber}</Text>
          <Text style={styles.date}>{formattedDate}</Text>
        </View>

        <View style={styles.badges}>
          <View
            style={[
              styles.badge,
              financialStatus === 'PAID' ? styles.badgeSuccess : styles.badgeWarning,
            ]}>
            <Text style={styles.badgeText}>{financialStatus}</Text>
          </View>
          <View
            style={[
              styles.badge,
              fulfillmentStatus === 'FULFILLED' ? styles.badgeSuccess : styles.badgeNeutral,
            ]}>
            <Text style={styles.badgeText}>{fulfillmentStatus}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Items</Text>
          {lineItems.map((item, index) => (
            <View key={index} style={styles.itemRow}>
              {item.variant?.image?.url ? (
                <FastImage
                  source={{uri: item.variant.image.url}}
                  style={styles.itemImage}
                  resizeMode={FastImage.resizeMode.cover}
                />
              ) : (
                <View style={styles.itemImageFallback}>
                  <Ionicons name="image-outline" size={24} color={colors.textLight} />
                </View>
              )}
              <View style={styles.itemInfo}>
                <Text style={styles.itemTitle} numberOfLines={2}>
                  {item.title}
                </Text>
                {item.variant?.selectedOptions && item.variant.selectedOptions.length > 0 ? (
                  <Text style={styles.itemVariant}>
                    {item.variant.selectedOptions.map(o => o.value).join(' / ')}
                  </Text>
                ) : null}
                <Text style={styles.itemQuantity}>Qty: {item.quantity}</Text>
                <Text style={styles.itemPrice}>
                  {formatPrice(
                    item.variant?.price?.amount || '0',
                    item.variant?.price?.currencyCode,
                  )}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {shippingAddress && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Shipping Address</Text>
            <View style={styles.addressCard}>
              <Text style={styles.addressText}>{shippingAddress.address1}</Text>
              {shippingAddress.city ? (
                <Text style={styles.addressText}>
                  {shippingAddress.city}, {shippingAddress.province} {shippingAddress.zip}
                </Text>
              ) : null}
              <Text style={styles.addressText}>{shippingAddress.country}</Text>
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>{formatPrice(subtotal, order.totalPrice?.currencyCode)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Shipping</Text>
            <Text style={styles.summaryValue}>{formatPrice(shipping, order.totalPrice?.currencyCode)}</Text>
          </View>
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>
              {formatPrice(order.totalPrice?.amount || '0', order.totalPrice?.currencyCode)}
            </Text>
          </View>
        </View>

        {fulfillmentStatus === 'FULFILLED' && (
          <TouchableOpacity style={styles.trackButton} activeOpacity={0.8}>
            <Text style={styles.trackButtonText}>TRACK ORDER</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  scrollContent: {
    padding: spacing.md,
  },
  header: {
    marginBottom: spacing.md,
  },
  orderNumber: {
    ...typography.h2,
    color: colors.text,
  },
  date: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
  badges: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 4,
  },
  badgeSuccess: {
    backgroundColor: '#E8F5E9',
  },
  badgeWarning: {
    backgroundColor: '#FFF3E0',
  },
  badgeNeutral: {
    backgroundColor: colors.backgroundSecondary,
  },
  badgeText: {
    ...typography.caption,
    fontWeight: '600',
    fontSize: 10,
    textTransform: 'uppercase',
  },
  section: {
    marginBottom: spacing.lg,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  itemRow: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  itemImage: {
    width: 70,
    height: 90,
    borderRadius: 6,
    backgroundColor: colors.backgroundSecondary,
  },
  itemImageFallback: {
    width: 70,
    height: 90,
    borderRadius: 6,
    backgroundColor: colors.backgroundSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemInfo: {
    flex: 1,
    marginLeft: spacing.md,
  },
  itemTitle: {
    ...typography.bodyBold,
    color: colors.text,
  },
  itemVariant: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  itemQuantity: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  itemPrice: {
    ...typography.priceSmall,
    color: colors.text,
    marginTop: spacing.xs,
  },
  addressCard: {
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  addressText: {
    ...typography.body,
    color: colors.text,
    lineHeight: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  summaryLabel: {
    ...typography.body,
    color: colors.textSecondary,
  },
  summaryValue: {
    ...typography.body,
    color: colors.text,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: spacing.xs,
    paddingTop: spacing.sm,
  },
  totalLabel: {
    ...typography.bodyBold,
    color: colors.text,
  },
  totalValue: {
    ...typography.price,
    color: colors.text,
  },
  trackButton: {
    height: 50,
    backgroundColor: colors.black,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xl,
  },
  trackButtonText: {
    ...typography.button,
    color: colors.white,
  },
});

export default OrderDetailScreen;
