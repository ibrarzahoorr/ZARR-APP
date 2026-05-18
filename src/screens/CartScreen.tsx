import React, {useEffect, useCallback} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Linking,
  Alert,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {colors, spacing, typography} from '../theme';
import {useCartStore} from '../store/useCartStore';
import {
  EmptyCart,
  FreeShippingBar,
  CartItem,
  DiscountCode,
  CartSummary,
} from '../components/cart';
import type {BottomTabProps} from '../navigation/types';

type CartScreenProps = BottomTabProps<'Cart'>;

const CartScreen: React.FC<CartScreenProps> = () => {
  const navigation = useNavigation<CartScreenProps['navigation']>();

  // Store selectors
  const items = useCartStore(s => s.items);
  const subtotal = useCartStore(s => s.subtotal);
  const total = useCartStore(s => s.total);
  const tax = useCartStore(s => s.tax);
  const discountCodes = useCartStore(s => s.discountCodes);
  const checkoutUrl = useCartStore(s => s.checkoutUrl);
  const isLoading = useCartStore(s => s.isLoading);
  const syncCart = useCartStore(s => s.syncCart);
  const updateQuantity = useCartStore(s => s.updateQuantity);
  const removeItem = useCartStore(s => s.removeItem);
  const applyDiscount = useCartStore(s => s.applyDiscount);
  const removeDiscount = useCartStore(s => s.removeDiscount);

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);

  // Sync cart on mount
  useEffect(() => {
    syncCart();
  }, [syncCart]);

  const handleLogin = useCallback(() => {
    navigation.getParent()?.navigate('Login');
  }, [navigation]);

  const handleContinueShopping = useCallback(() => {
    navigation.navigate('Home');
  }, [navigation]);

  const handleCheckout = useCallback(() => {
    if (checkoutUrl) {
      Linking.openURL(checkoutUrl).catch(() => {
        Alert.alert('Error', 'Unable to open checkout. Please try again.');
      });
    } else {
      Alert.alert('Error', 'Checkout is not available. Please try again.');
    }
  }, [checkoutUrl]);

  const handleUpdateQuantity = useCallback(
    (lineId: string, quantity: number) => {
      updateQuantity(lineId, quantity);
    },
    [updateQuantity],
  );

  const handleRemove = useCallback(
    (lineId: string) => {
      removeItem(lineId);
    },
    [removeItem],
  );

  const handleApplyDiscount = useCallback(
    async (code: string) => {
      await applyDiscount(code);
    },
    [applyDiscount],
  );

  const handleRemoveDiscount = useCallback(async () => {
    await removeDiscount();
  }, [removeDiscount]);

  // ── Empty state ──
  if (items.length === 0 && !isLoading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <EmptyCart
          onLogin={handleLogin}
          onContinueShopping={handleContinueShopping}
        />
      </SafeAreaView>
    );
  }

  // ── Cart with items ──
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Shopping Cart</Text>
        <Text style={styles.headerCount}>({itemCount} {itemCount === 1 ? 'item' : 'items'})</Text>
      </View>

      {/* Loading overlay */}
      {isLoading && items.length > 0 && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="small" color={colors.black} />
        </View>
      )}

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* Free shipping indicator */}
        <FreeShippingBar subtotal={subtotal} />

        {/* Cart items */}
        {items.map(item => (
          <CartItem
            key={item.id}
            item={item}
            onUpdateQuantity={handleUpdateQuantity}
            onRemove={handleRemove}
          />
        ))}

        {/* Discount code */}
        <DiscountCode
          appliedCodes={discountCodes}
          onApply={handleApplyDiscount}
          onRemove={handleRemoveDiscount}
        />

        {/* Order summary */}
        <CartSummary
          subtotal={subtotal}
          shipping={null}
          tax={tax}
          total={total}
        />
      </ScrollView>

      {/* Sticky checkout button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.checkoutButton}
          onPress={handleCheckout}
          activeOpacity={0.8}>
          <Text style={styles.checkoutButtonText}>Proceed to Checkout</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.continueLink}
          onPress={handleContinueShopping}
          activeOpacity={0.7}>
          <Text style={styles.continueLinkText}>Continue Shopping</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.white,
  },
  headerTitle: {
    ...typography.h2,
    color: colors.text,
  },
  headerCount: {
    ...typography.body,
    color: colors.textSecondary,
    marginLeft: spacing.xs,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
    alignItems: 'center',
    paddingTop: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: spacing.md,
  },
  footer: {
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  checkoutButton: {
    width: '100%',
    height: 52,
    backgroundColor: colors.black,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkoutButtonText: {
    ...typography.button,
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  continueLink: {
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  continueLinkText: {
    ...typography.caption,
    color: colors.textSecondary,
    textDecorationLine: 'underline',
  },
});

export default CartScreen;
