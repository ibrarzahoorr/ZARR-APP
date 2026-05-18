import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {colors, spacing, typography} from '../../theme';
import {formatPrice} from '../../utils/helpers';
import type {CartLineItem} from '../../store/useCartStore';

interface CartItemProps {
  item: CartLineItem;
  onUpdateQuantity: (lineId: string, quantity: number) => void;
  onRemove: (lineId: string) => void;
}

const CartItem: React.FC<CartItemProps> = ({item, onUpdateQuantity, onRemove}) => {
  const variantInfo = item.selectedOptions
    ?.filter(opt => opt.name.toLowerCase() !== 'title')
    .map(opt => opt.value)
    .join(' / ');

  return (
    <View style={styles.container}>
      {/* Thumbnail */}
      <FastImage
        source={item.image ? {uri: item.image} : undefined}
        style={styles.thumbnail}
        resizeMode={FastImage.resizeMode.cover}
      />
      {!item.image && (
        <View style={styles.thumbnailFallback}>
          <Text style={styles.thumbnailFallbackText}>
            {item.title.charAt(0)}
          </Text>
        </View>
      )}

      {/* Details */}
      <View style={styles.details}>
        <View style={styles.topRow}>
          <View style={styles.info}>
            <Text style={styles.title} numberOfLines={2}>
              {item.title}
            </Text>
            {variantInfo ? (
              <Text style={styles.variant}>{variantInfo}</Text>
            ) : null}
            {item.vendor ? (
              <Text style={styles.vendor}>{item.vendor}</Text>
            ) : null}
          </View>

          {/* Remove */}
          <TouchableOpacity
            style={styles.removeButton}
            onPress={() => onRemove(item.id)}
            hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}
            activeOpacity={0.6}>
            <Ionicons name="close" size={18} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Price + Quantity */}
        <View style={styles.bottomRow}>
          <View style={styles.priceRow}>
            <Text style={styles.price}>
              {formatPrice(item.price * item.quantity)}
            </Text>
            {item.compareAtPrice && item.compareAtPrice > item.price && (
              <Text style={styles.comparePrice}>
                {formatPrice(item.compareAtPrice * item.quantity)}
              </Text>
            )}
          </View>

          <View style={styles.quantityRow}>
            <Pressable
              style={styles.qtyButton}
              onPress={() => onUpdateQuantity(item.id, item.quantity - 1)}
              hitSlop={4}>
              <Ionicons name="remove" size={14} color={colors.text} />
            </Pressable>
            <Text style={styles.qtyText}>{item.quantity}</Text>
            <Pressable
              style={styles.qtyButton}
              onPress={() => onUpdateQuantity(item.id, item.quantity + 1)}
              hitSlop={4}>
              <Ionicons name="add" size={14} color={colors.text} />
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  thumbnail: {
    width: 70,
    height: 70,
    borderRadius: 4,
    backgroundColor: colors.backgroundSecondary,
  },
  thumbnailFallback: {
    width: 70,
    height: 70,
    borderRadius: 4,
    backgroundColor: colors.backgroundSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbnailFallbackText: {
    ...typography.h3,
    color: colors.textLight,
  },
  details: {
    flex: 1,
    marginLeft: spacing.md,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  info: {
    flex: 1,
    marginRight: spacing.sm,
  },
  title: {
    ...typography.body,
    fontWeight: '700',
    color: colors.text,
    fontSize: 14,
    lineHeight: 18,
  },
  variant: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  vendor: {
    ...typography.caption,
    color: colors.textLight,
    fontSize: 11,
    marginTop: 1,
  },
  removeButton: {
    padding: 2,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  price: {
    ...typography.priceSmall,
    fontWeight: '700',
    color: colors.text,
  },
  comparePrice: {
    ...typography.caption,
    color: colors.textLight,
    textDecorationLine: 'line-through',
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  qtyButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    ...typography.body,
    fontWeight: '600',
    color: colors.text,
    minWidth: 20,
    textAlign: 'center',
  },
});

export default CartItem;
