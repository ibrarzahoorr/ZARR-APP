import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {colors, spacing, typography} from '../../theme';
import {formatPrice} from '../../utils/helpers';
import type {Order} from '../../api/types';

interface OrderCardProps {
  order: Order;
  onPress: (orderId: string) => void;
}

const OrderCard: React.FC<OrderCardProps> = ({order, onPress}) => {
  const formattedDate = order.processedAt
    ? new Date(order.processedAt).toLocaleDateString('en-PK', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : '';

  const financialStatus = order.financialStatus || 'PENDING';
  const fulfillmentStatus = order.fulfillmentStatus || 'UNFULFILLED';

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress(order.orderNumber)}
      activeOpacity={0.7}>
      <View style={styles.header}>
        <View>
          <Text style={styles.orderNumber}>Order #{order.orderNumber}</Text>
          <Text style={styles.date}>{formattedDate}</Text>
        </View>
        <Ionicons name="chevron-forward-outline" size={20} color={colors.textLight} />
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

      <Text style={styles.total}>
        Total: {formatPrice(order.totalPrice?.amount || '0', order.totalPrice?.currencyCode)}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  orderNumber: {
    ...typography.bodyBold,
    color: colors.text,
  },
  date: {
    ...typography.caption,
    color: colors.textLight,
    marginTop: 2,
  },
  badges: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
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
  total: {
    ...typography.bodyBold,
    color: colors.text,
  },
});

export default OrderCard;
