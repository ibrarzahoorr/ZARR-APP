import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {colors, spacing, typography} from '../theme';
import {getCollections} from '../api/services/collectionService';
import {getProducts} from '../api/services/productService';
import type {Product, Collection} from '../api/types';
import {
  HeroCarousel,
  CategorySelector,
  FeaturedCollections,
  BrandSlider,
  NewsletterSignup,
} from '../components/home';
import {ProductGrid, Footer, AnnouncementBar} from '../components/common';
import type {BannerItem} from '../components/home/HeroCarousel';

const PLACEHOLDER_BANNERS: BannerItem[] = [
  {
    id: '1',
    imageUrl:
      'https://cdn.shopify.com/s/files/1/0885/0964/6654/files/zarr-hero-1.jpg',
    title: 'New Arrivals',
    linkHandle: 'new-arrivals',
  },
  {
    id: '2',
    imageUrl:
      'https://cdn.shopify.com/s/files/1/0885/0964/6654/files/zarr-hero-2.jpg',
    title: 'Women Collection',
    linkHandle: 'women',
  },
  {
    id: '3',
    imageUrl:
      'https://cdn.shopify.com/s/files/1/0885/0964/6654/files/zarr-hero-3.jpg',
    title: 'Sale',
    linkHandle: 'sale',
  },
];

const HomeScreen: React.FC = () => {
  const [collections, setCollections] = useState<
    Omit<Collection, 'products'>[]
  >([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [collectionsLoading, setCollectionsLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchCollections = useCallback(async () => {
    const result = await getCollections(10);
    if (result) {
      setCollections(result);
    }
    setCollectionsLoading(false);
  }, []);

  const fetchProducts = useCallback(async () => {
    const result = await getProducts({
      first: 8,
      sortKey: 'CREATED_AT',
      reverse: true,
    });
    if (result) {
      setProducts(result.products);
    }
    setProductsLoading(false);
  }, []);

  useEffect(() => {
    fetchCollections();
    fetchProducts();
  }, [fetchCollections, fetchProducts]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    setCollectionsLoading(true);
    setProductsLoading(true);
    await Promise.all([fetchCollections(), fetchProducts()]);
    setRefreshing(false);
  }, [fetchCollections, fetchProducts]);

  return (
    <SafeAreaView style={styles.container} edges={[]}>
      <AnnouncementBar />
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }>
        {/* Hero Carousel */}
        <HeroCarousel banners={PLACEHOLDER_BANNERS} />

        {/* Shop By Category */}
        <View style={styles.section}>
          <Text style={styles.sectionHeading}>Shop By Category</Text>
          <CategorySelector />
        </View>

        {/* Featured Collections */}
        <View style={styles.section}>
          <Text style={styles.sectionHeading}>Featured Collections</Text>
          <FeaturedCollections
            collections={collections}
            loading={collectionsLoading}
          />
        </View>

        {/* New Arrivals */}
        <View style={styles.section}>
          <Text style={styles.sectionHeading}>New Arrivals</Text>
          <ProductGrid products={products} loading={productsLoading} />
        </View>

        {/* Brand Slider */}
        <BrandSlider />

        {/* Newsletter Signup */}
        <NewsletterSignup />

        {/* Footer */}
        <Footer />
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
  section: {
    paddingTop: spacing.xl,
    paddingBottom: spacing.sm,
  },
  sectionHeading: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md,
  },
});

export default HomeScreen;
