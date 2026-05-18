import React, {useState, useEffect, useCallback, useMemo} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {colors, spacing, typography} from '../theme';
import {formatPrice, calculateDiscount} from '../utils/helpers';
import {getProductByHandle} from '../api/services/productService';
import {createCart} from '../api/services/cartService';
import {useCartStore} from '../store/useCartStore';
import Header from '../components/common/Header';
import {
  ImageGallery,
  ColorSwatches,
  VariantSelector,
  QuantitySelector,
  ProductAccordion,
  RelatedProducts,
} from '../components/product';
import type {StackProps} from '../navigation/types';
import type {
  Product,
  ProductVariant,
  ProductOption,
  ShopifyImage,
} from '../api/types';

const ProductDetailScreen: React.FC<StackProps<'ProductDetail'>> = ({
  route,
  navigation,
}) => {
  const handle = route.params?.handle;
  const addItem = useCartStore(state => state.addItem);

  // Product state
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);

  // Selection state
  const [selectedOptions, setSelectedOptions] = useState<
    Record<string, string>
  >({});
  const [quantity, setQuantity] = useState(1);

  // Fetch product
  useEffect(() => {
    let cancelled = false;
    const fetchProduct = async () => {
      if (!handle) return;
      try {
        setLoading(true);
        const result = await getProductByHandle(handle);
        if (!cancelled && result) {
          setProduct(result);
          // Initialize selected options with first value of each option
          const initialOptions: Record<string, string> = {};
          result.options?.forEach(option => {
            if (option.values && option.values.length > 0) {
              initialOptions[option.name] = option.values[0];
            }
          });
          setSelectedOptions(initialOptions);
        }
      } catch (error) {
        console.error('[ProductDetail] fetch failed:', error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    fetchProduct();
    return () => {
      cancelled = true;
    };
  }, [handle]);

  // Reset quantity when variant changes
  useEffect(() => {
    setQuantity(1);
  }, [selectedOptions]);

  // Find matching variant based on selected options
  const selectedVariant = useMemo((): ProductVariant | null => {
    if (!product?.variants?.edges) return null;
    return (
      product.variants.edges.find(edge => {
        const variant = edge.node;
        return variant.selectedOptions?.every(
          opt => selectedOptions[opt.name] === opt.value,
        );
      })?.node ?? null
    );
  }, [product, selectedOptions]);

  // Extract images
  const productImages = useMemo((): ShopifyImage[] => {
    if (!product?.images?.edges) return [];
    return product.images.edges.map(edge => edge.node);
  }, [product]);

  // Price calculations
  const price = parseFloat(selectedVariant?.price?.amount || '0');
  const compareAtPrice = parseFloat(
    selectedVariant?.compareAtPrice?.amount || '0',
  );
  const discount =
    compareAtPrice > 0 ? calculateDiscount(price, compareAtPrice) : 0;
  const isAvailable = selectedVariant?.availableForSale ?? false;
  const maxQuantity = selectedVariant?.quantityAvailable ?? 99;

  // Determine which option is "Color" (case-insensitive check)
  const colorOption = useMemo((): ProductOption | null => {
    if (!product?.options) return null;
    return (
      product.options.find(
        opt => opt.name.toLowerCase() === 'color' || opt.name.toLowerCase() === 'colour',
      ) ?? null
    );
  }, [product]);

  // Non-color options for variant selectors
  const nonColorOptions = useMemo((): ProductOption[] => {
    if (!product?.options) return [];
    return product.options.filter(
      opt =>
        opt.name.toLowerCase() !== 'color' &&
        opt.name.toLowerCase() !== 'colour',
    );
  }, [product]);

  // Find unavailable values for each option
  const getUnavailableValues = useCallback(
    (optionName: string): string[] => {
      if (!product?.variants?.edges) return [];
      const unavailable: string[] = [];
      const option = product.options?.find(o => o.name === optionName);
      if (!option) return [];

      option.values.forEach(value => {
        // Check if any variant with this value AND current other selections is available
        const hasAvailable = product.variants.edges.some(edge => {
          const variant = edge.node;
          const matchesThisValue = variant.selectedOptions?.some(
            opt => opt.name === optionName && opt.value === value,
          );
          const matchesOtherSelections = variant.selectedOptions?.every(
            opt =>
              opt.name === optionName ||
              selectedOptions[opt.name] === opt.value,
          );
          return matchesThisValue && matchesOtherSelections && variant.availableForSale;
        });
        if (!hasAvailable) {
          unavailable.push(value);
        }
      });
      return unavailable;
    },
    [product, selectedOptions],
  );

  // Handle option change
  const handleOptionSelect = useCallback(
    (optionName: string, value: string) => {
      setSelectedOptions(prev => ({...prev, [optionName]: value}));
    },
    [],
  );

  // ADD TO CART
  const handleAddToCart = useCallback(async () => {
    if (!selectedVariant || !product) return;
    try {
      setAddingToCart(true);
      await addItem({
        id: `${product.id}-${selectedVariant.id}`,
        variantId: selectedVariant.id,
        title: product.title,
        variantTitle: selectedVariant.title !== 'Default Title' ? selectedVariant.title : undefined,
        price,
        compareAtPrice: compareAtPrice > 0 ? compareAtPrice : undefined,
        image: selectedVariant.image?.url || productImages[0]?.url,
        vendor: product.vendor,
        selectedOptions: selectedVariant.selectedOptions,
      });
      Alert.alert('Added to Cart', `${product.title} has been added to your cart.`);
    } catch (error) {
      Alert.alert('Error', 'Failed to add item to cart.');
    } finally {
      setAddingToCart(false);
    }
  }, [selectedVariant, product, price, compareAtPrice, productImages, addItem]);

  // BUY IT NOW — creates a Shopify cart and opens checkout URL
  const handleBuyNow = useCallback(async () => {
    if (!selectedVariant) return;
    try {
      setAddingToCart(true);
      const cart = await createCart([
        {merchandiseId: selectedVariant.id, quantity},
      ]);
      if (cart?.checkoutUrl) {
        const supported = await Linking.canOpenURL(cart.checkoutUrl);
        if (supported) {
          await Linking.openURL(cart.checkoutUrl);
        }
      } else {
        Alert.alert('Error', 'Could not start checkout. Please try again.');
      }
    } catch (error) {
      Alert.alert('Error', 'Could not start checkout. Please try again.');
    } finally {
      setAddingToCart(false);
    }
  }, [selectedVariant, quantity]);

  // Size Guide
  const handleSizeGuide = () => {
    if (handle) {
      navigation.navigate('SizeGuide', {productHandle: handle});
    }
  };

  // Breadcrumb navigation
  const handleBreadcrumbPress = (target: string) => {
    if (target === 'home') {
      navigation.navigate('MainTabs');
    } else if (target === 'collection' && product?.productType) {
      navigation.navigate('Collection', {
        handle: product.productType.toLowerCase().replace(/\s+/g, '-'),
        title: product.productType,
      });
    }
  };

  // ── Loading skeleton ──
  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <Header showBack title="Product Details" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Loading product...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ── Error state ──
  if (!product) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <Header showBack title="Product Details" />
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.textLight} />
          <Text style={styles.errorText}>Product not found</Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => navigation.goBack()}>
            <Text style={styles.retryText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ── Accordion sections ──
  const accordionSections = [
    {
      title: 'Description',
      content: product.description || 'No description available.',
    },
    {
      title: 'Details',
      content: [
        product.vendor && `Brand: ${product.vendor}`,
        product.productType && `Type: ${product.productType}`,
        product.tags?.length > 0 && `Tags: ${product.tags.join(', ')}`,
      ]
        .filter(Boolean)
        .join('\n') || 'No additional details available.',
    },
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header showBack title={product.vendor || 'Product Details'} />

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        bounces={false}>
        {/* Image Gallery */}
        <ImageGallery images={productImages} />

        <View style={styles.body}>
          {/* Breadcrumb */}
          <View style={styles.breadcrumb}>
            <TouchableOpacity onPress={() => handleBreadcrumbPress('home')}>
              <Text style={styles.breadcrumbLink}>Home</Text>
            </TouchableOpacity>
            <Text style={styles.breadcrumbSeparator}> / </Text>
            {product.productType ? (
              <TouchableOpacity
                onPress={() => handleBreadcrumbPress('collection')}>
                <Text style={styles.breadcrumbLink}>{product.productType}</Text>
              </TouchableOpacity>
            ) : null}
            <Text style={styles.breadcrumbSeparator}> / </Text>
            <Text style={styles.breadcrumbCurrent} numberOfLines={1}>
              {product.title}
            </Text>
          </View>

          {/* Brand/Vendor */}
          {product.vendor ? (
            <Text style={styles.vendor}>{product.vendor}</Text>
          ) : null}

          {/* Title */}
          <Text style={styles.title}>{product.title}</Text>

          {/* Pricing Row */}
          <View style={styles.priceRow}>
            <Text style={styles.salePrice}>
              {formatPrice(price, selectedVariant?.price?.currencyCode)}
            </Text>
            {compareAtPrice > 0 && compareAtPrice > price && (
              <Text style={styles.originalPrice}>
                {formatPrice(
                  compareAtPrice,
                  selectedVariant?.compareAtPrice?.currencyCode,
                )}
              </Text>
            )}
            {discount > 0 && (
              <View style={styles.discountBadge}>
                <Text style={styles.discountText}>-{discount}%</Text>
              </View>
            )}
          </View>
          <Text style={styles.taxText}>Tax included</Text>

          {/* Color Swatches */}
          {colorOption && (
            <ColorSwatches
              colors={colorOption.values}
              selectedColor={selectedOptions[colorOption.name] || ''}
              onColorSelect={value =>
                handleOptionSelect(colorOption.name, value)
              }
            />
          )}

          {/* Variant Selectors (non-color options) */}
          {nonColorOptions.map(option => (
            <VariantSelector
              key={option.id}
              optionName={option.name}
              values={option.values}
              selectedValue={selectedOptions[option.name] || ''}
              onSelect={value => handleOptionSelect(option.name, value)}
              unavailableValues={getUnavailableValues(option.name)}
            />
          ))}

          {/* Quantity Selector */}
          <QuantitySelector
            quantity={quantity}
            onQuantityChange={setQuantity}
            maxQuantity={maxQuantity > 0 ? maxQuantity : 99}
          />

          {/* Sold Out indicator */}
          {!isAvailable && selectedVariant && (
            <View style={styles.soldOutBanner}>
              <Text style={styles.soldOutText}>SOLD OUT</Text>
            </View>
          )}

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[
                styles.addToCartButton,
                (!isAvailable || addingToCart) && styles.buttonDisabled,
              ]}
              onPress={handleAddToCart}
              disabled={!isAvailable || addingToCart}
              activeOpacity={0.8}>
              {addingToCart ? (
                <ActivityIndicator size="small" color={colors.white} />
              ) : (
                <Text style={styles.addToCartText}>
                  {isAvailable ? 'ADD TO CART' : 'SOLD OUT'}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.buyNowButton,
                (!isAvailable || addingToCart) && styles.buttonDisabled,
              ]}
              onPress={handleBuyNow}
              disabled={!isAvailable || addingToCart}
              activeOpacity={0.8}>
              <Text style={styles.buyNowText}>
                {isAvailable ? 'BUY IT NOW' : 'UNAVAILABLE'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Size Guide Link */}
          <TouchableOpacity
            style={styles.sizeGuideLink}
            onPress={handleSizeGuide}
            activeOpacity={0.7}>
            <Ionicons name="ruler-outline" size={16} color={colors.textSecondary} />
            <Text style={styles.sizeGuideText}>Size Guide</Text>
          </TouchableOpacity>

          {/* Product Accordion */}
          <ProductAccordion sections={accordionSections} />

          {/* Related Products */}
          {product.id && <RelatedProducts productId={product.id} />}

          {/* Bottom spacer */}
          <View style={styles.bottomSpacer} />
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
  scroll: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
  },
  loadingText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.xl,
  },
  errorText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  retryButton: {
    backgroundColor: colors.black,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm + 2,
    borderRadius: 8,
  },
  retryText: {
    ...typography.button,
    color: colors.white,
    fontSize: 14,
  },
  body: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  breadcrumb: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: spacing.sm,
  },
  breadcrumbLink: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 12,
  },
  breadcrumbSeparator: {
    ...typography.caption,
    color: colors.textLight,
    fontSize: 12,
  },
  breadcrumbCurrent: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 12,
    flexShrink: 1,
  },
  vendor: {
    ...typography.body,
    color: colors.textSecondary,
    fontSize: 14,
    marginBottom: spacing.xs,
  },
  title: {
    ...typography.h2,
    color: colors.text,
    fontSize: 20,
    marginBottom: spacing.sm,
    lineHeight: 26,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: 2,
  },
  salePrice: {
    ...typography.price,
    fontSize: 18,
    color: colors.sale,
  },
  originalPrice: {
    ...typography.priceSmall,
    color: colors.textSecondary,
    textDecorationLine: 'line-through',
  },
  discountBadge: {
    backgroundColor: colors.sale,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  discountText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  taxText: {
    ...typography.caption,
    color: colors.textLight,
    marginBottom: spacing.md,
  },
  soldOutBanner: {
    backgroundColor: colors.backgroundSecondary,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: 6,
    marginBottom: spacing.md,
    alignItems: 'center',
  },
  soldOutText: {
    ...typography.bodyBold,
    color: colors.sale,
    letterSpacing: 1,
  },
  actionButtons: {
    marginVertical: spacing.md,
    gap: spacing.sm,
  },
  addToCartButton: {
    backgroundColor: colors.black,
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addToCartText: {
    ...typography.button,
    color: colors.white,
    fontSize: 15,
  },
  buyNowButton: {
    backgroundColor: colors.white,
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.black,
  },
  buyNowText: {
    ...typography.button,
    color: colors.black,
    fontSize: 15,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  sizeGuideLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    alignSelf: 'flex-start',
  },
  sizeGuideText: {
    ...typography.caption,
    color: colors.textSecondary,
    textDecorationLine: 'underline',
  },
  bottomSpacer: {
    height: 40,
  },
});

export default ProductDetailScreen;
