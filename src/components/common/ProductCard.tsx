import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import {useNavigation} from '@react-navigation/native';
import {colors, spacing, typography} from '../../theme';
import {formatPrice, calculateDiscount} from '../../utils/helpers';
import type {Product} from '../../api/types';
import type {StackProps} from '../../navigation/types';

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({product}) => {
  const navigation = useNavigation<StackProps<'ProductDetail'>['navigation']>();

  const imageUrl =
    product.images?.edges?.[0]?.node?.url ||
    product.variants?.edges?.[0]?.node?.image?.url ||
    '';

  const variant = product.variants?.edges?.[0]?.node;
  const price = parseFloat(variant?.price?.amount || '0');
  const compareAtPrice = parseFloat(variant?.compareAtPrice?.amount || '0');
  const discount = compareAtPrice > 0 ? calculateDiscount(price, compareAtPrice) : 0;

  const handlePress = () => {
    navigation.navigate('ProductDetail', {
      handle: product.handle,
    });
  };

  return (
    <Pressable style={styles.container} onPress={handlePress}>
      <View style={styles.imageContainer}>
        <FastImage
          source={imageUrl ? {uri: imageUrl} : undefined}
          style={styles.image}
          resizeMode={FastImage.resizeMode.cover}
        />
        {!imageUrl && (
          <View style={styles.imageFallback}>
            <Text style={styles.imageFallbackText}>
              {product.title.charAt(0)}
            </Text>
          </View>
        )}
        {discount > 0 && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>-{discount}%</Text>
          </View>
        )}
      </View>
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={2}>
          {product.title}
        </Text>
        {product.vendor ? (
          <Text style={styles.vendor} numberOfLines={1}>
            {product.vendor}
          </Text>
        ) : null}
        <View style={styles.priceRow}>
          <Text style={styles.salePrice}>
            {formatPrice(price, variant?.price?.currencyCode)}
          </Text>
          {compareAtPrice > 0 && compareAtPrice > price && (
            <Text style={styles.originalPrice}>
              {formatPrice(compareAtPrice, variant?.compareAtPrice?.currencyCode)}
            </Text>
          )}
        </View>
        <TouchableOpacity
          style={styles.quickBuyButton}
          onPress={handlePress}
          activeOpacity={0.7}>
          <Text style={styles.quickBuyText}>Quick Buy</Text>
        </TouchableOpacity>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 10,
    overflow: 'hidden',
    marginHorizontal: spacing.xs,
    marginBottom: spacing.sm,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.06,
    shadowRadius: 3,
    elevation: 2,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1 / 1.3,
    position: 'relative',
    backgroundColor: colors.backgroundSecondary,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageFallback: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageFallbackText: {
    ...typography.h1,
    color: colors.textLight,
  },
  discountBadge: {
    position: 'absolute',
    top: spacing.xs,
    right: spacing.xs,
    backgroundColor: colors.sale,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  discountText: {
    ...typography.caption,
    color: colors.white,
    fontWeight: '700',
    fontSize: 10,
  },
  info: {
    padding: spacing.sm,
  },
  title: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '500',
    lineHeight: 16,
    height: 32,
  },
  vendor: {
    ...typography.caption,
    color: colors.textLight,
    fontSize: 10,
    marginTop: 2,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
    gap: spacing.xs,
  },
  salePrice: {
    ...typography.priceSmall,
    color: colors.text,
  },
  originalPrice: {
    ...typography.caption,
    color: colors.textLight,
    textDecorationLine: 'line-through',
  },
  quickBuyButton: {
    marginTop: spacing.sm,
    backgroundColor: colors.primary,
    paddingVertical: spacing.sm - 2,
    borderRadius: 6,
    alignItems: 'center',
  },
  quickBuyText: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.black,
    textTransform: 'uppercase',
    fontSize: 11,
  },
});

export default ProductCard;
