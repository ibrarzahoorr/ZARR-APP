import React, {useState, useCallback, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {colors, spacing, typography} from '../theme';
import Header from '../components/common/Header';
import ProductCard from '../components/common/ProductCard';
import FilterDrawer, {ActiveFilter} from '../components/collection/FilterDrawer';
import SortOptions, {SortOption, SORT_OPTIONS} from '../components/collection/SortOptions';
import {getCollectionByHandle} from '../api/services/collectionService';
import type {Product, Filter, ShopifyImage} from '../api/types';
import type {StackProps} from '../navigation/types';

const PAGE_SIZE = 20;

interface CollectionData {
  id: string;
  title: string;
  handle: string;
  description: string;
  image: ShopifyImage | null;
}

const CollectionScreen: React.FC<StackProps<'Collection'>> = ({route}) => {
  const handle = route.params?.handle;
  const routeTitle = route.params?.title;

  // Data state
  const [collection, setCollection] = useState<CollectionData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [availableFilters, setAvailableFilters] = useState<Filter[]>([]);
  const [endCursor, setEndCursor] = useState<string | null>(null);
  const [hasNextPage, setHasNextPage] = useState(false);

  // Loading states
  const [initialLoading, setInitialLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Sort & filter state
  const [currentSort, setCurrentSort] = useState<SortOption>(SORT_OPTIONS[0]);
  const [activeFilters, setActiveFilters] = useState<ActiveFilter>({});
  const [priceRange, setPriceRange] = useState<{min: string; max: string}>({
    min: '',
    max: '',
  });

  // Modal visibility
  const [filterVisible, setFilterVisible] = useState(false);
  const [sortVisible, setSortVisible] = useState(false);

  // Track active fetch to avoid race conditions
  const fetchIdRef = useRef(0);

  // Build Shopify filter array from active filters
  const buildShopifyFilters = useCallback(
    (filters: ActiveFilter): Array<Record<string, unknown>> => {
      const result: Array<Record<string, unknown>> = [];

      // Availability filter
      if (filters['availability']?.includes('in_stock')) {
        result.push({available: true});
      }

      // Price range filter
      if (priceRange.min || priceRange.max) {
        const priceFilter: Record<string, unknown> = {};
        if (priceRange.min) {
          priceFilter.min = parseFloat(priceRange.min);
        }
        if (priceRange.max) {
          priceFilter.max = parseFloat(priceRange.max);
        }
        if (Object.keys(priceFilter).length > 0) {
          result.push({price: priceFilter});
        }
      }

      // Dynamic filters from API
      for (const [filterId, selectedValues] of Object.entries(filters)) {
        if (filterId === 'availability') continue;

        const filterDef = availableFilters.find(f => f.id === filterId);
        if (!filterDef) continue;

        // Group by filter type to build proper Shopify filter
        const selectedFilterValues = filterDef.values.filter(v =>
          selectedValues.includes(v.id),
        );

        if (selectedFilterValues.length > 0) {
          // Parse the input from the first value to determine the filter key
          try {
            const parsed = JSON.parse(selectedFilterValues[0].input);
            const key = Object.keys(parsed)[0];
            if (key) {
              const values = selectedFilterValues.map(v => {
                const p = JSON.parse(v.input);
                return p[key];
              });
              result.push({[key]: values.length === 1 ? values[0] : values});
            }
          } catch {
            // Fallback: use label-based approach
            result.push({
              [filterId.toLowerCase()]: selectedFilterValues.map(v => v.label),
            });
          }
        }
      }

      return result;
    },
    [availableFilters, priceRange],
  );

  // Fetch collection data
  const fetchCollection = useCallback(
    async (
      cursor: string | null = null,
      append: boolean = false,
      sort: SortOption = currentSort,
      filters: ActiveFilter = activeFilters,
    ) => {
      const fetchId = ++fetchIdRef.current;

      try {
        const shopifyFilters = buildShopifyFilters(filters);

        const result = await getCollectionByHandle({
          handle,
          first: PAGE_SIZE,
          after: cursor,
          sortKey: sort.sortKey || undefined,
          reverse: sort.reverse,
          filters: shopifyFilters.length > 0 ? shopifyFilters : null,
        });

        // Discard stale responses
        if (fetchId !== fetchIdRef.current) return;

        if (result) {
          if (!append) {
            setCollection(result.collection);
            setProducts(result.products);
          } else {
            setProducts(prev => [...prev, ...result.products]);
          }
          setAvailableFilters(result.filters);
          setEndCursor(result.pageInfo.endCursor);
          setHasNextPage(result.pageInfo.hasNextPage);
        }
      } catch (error) {
        console.error('[CollectionScreen] fetchCollection failed:', error);
      } finally {
        if (fetchId === fetchIdRef.current) {
          setInitialLoading(false);
          setLoadingMore(false);
          setRefreshing(false);
        }
      }
    },
    [handle, buildShopifyFilters, currentSort, activeFilters],
  );

  // Initial fetch
  React.useEffect(() => {
    if (handle) {
      setInitialLoading(true);
      fetchCollection(null, false);
    }
  }, [handle]); // eslint-disable-line react-hooks/exhaustive-deps

  // Pull to refresh
  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    fetchCollection(null, false);
  }, [fetchCollection]);

  // Load more on scroll
  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !loadingMore && !initialLoading) {
      setLoadingMore(true);
      fetchCollection(endCursor, true);
    }
  }, [hasNextPage, loadingMore, initialLoading, endCursor, fetchCollection]);

  // Sort change
  const handleSortSelect = useCallback(
    (option: SortOption) => {
      setCurrentSort(option);
      setInitialLoading(true);
      fetchCollection(null, false, option, activeFilters);
    },
    [fetchCollection, activeFilters],
  );

  // Filter apply
  const handleFilterApply = useCallback(
    (filters: ActiveFilter) => {
      setActiveFilters(filters);
      setInitialLoading(true);
      fetchCollection(null, false, currentSort, filters);
    },
    [fetchCollection, currentSort],
  );

  // Count active filters
  const activeFilterCount = Object.values(activeFilters).reduce(
    (sum, arr) => sum + arr.length,
    0,
  );

  // Render collection banner
  const renderBanner = () => {
    if (!collection) return null;
    return (
      <View style={styles.banner}>
        {collection.image?.url ? (
          <FastImage
            source={{uri: collection.image.url}}
            style={styles.bannerImage}
            resizeMode={FastImage.resizeMode.cover}
          />
        ) : (
          <View style={styles.bannerFallback} />
        )}
        <View style={styles.bannerOverlay}>
          <Text style={styles.bannerTitle}>{collection.title}</Text>
          <Text style={styles.bannerCount}>
            {products.length}+ {routeTitle ? '' : 'Products'}
          </Text>
        </View>
      </View>
    );
  };

  // Render filter & sort bar
  const renderFilterSortBar = () => (
    <View style={styles.filterSortBar}>
      <TouchableOpacity
        style={styles.filterButton}
        onPress={() => setFilterVisible(true)}
        activeOpacity={0.7}>
        <Ionicons name="filter-outline" size={16} color={colors.text} />
        <Text style={styles.filterButtonText}>Filter</Text>
        {activeFilterCount > 0 && (
          <View style={styles.filterBadge}>
            <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
          </View>
        )}
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.sortButton}
        onPress={() => setSortVisible(true)}
        activeOpacity={0.7}>
        <Text style={styles.sortButtonText}>{currentSort.label}</Text>
        <Ionicons name="chevron-down" size={14} color={colors.text} />
      </TouchableOpacity>
    </View>
  );

  // Render header (banner + filter bar)
  const renderHeader = () => (
    <View>
      {renderBanner()}
      {renderFilterSortBar()}
    </View>
  );

  // Render footer (loading more indicator)
  const renderFooter = () => {
    if (!loadingMore) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={colors.primary} />
      </View>
    );
  };

  // Render empty state
  const renderEmpty = () => {
    if (initialLoading) return null;
    return (
      <View style={styles.emptyContainer}>
        <Ionicons
          name="search-outline"
          size={48}
          color={colors.textLight}
        />
        <Text style={styles.emptyTitle}>No products found</Text>
        <Text style={styles.emptySubtitle}>
          Try adjusting your filters or browse a different collection.
        </Text>
      </View>
    );
  };

  // Initial loading skeleton
  if (initialLoading && products.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <Header showBack title={routeTitle || 'Collection'} />
        <View style={styles.skeletonBanner} />
        <View style={styles.filterSortBar}>
          <View style={styles.skeletonFilter} />
          <View style={styles.skeletonSort} />
        </View>
        <View style={styles.skeletonGrid}>
          {Array.from({length: 4}).map((_, i) => (
            <View key={i} style={styles.skeletonCard}>
              <View style={styles.skeletonCardImage} />
              <View style={styles.skeletonCardInfo}>
                <View style={styles.skeletonLine1} />
                <View style={styles.skeletonLine2} />
              </View>
            </View>
          ))}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header showBack title={collection?.title || routeTitle || 'Collection'} />
      <FlatList
        data={products}
        keyExtractor={item => item.id}
        renderItem={({item}) => <ProductCard product={item} />}
        numColumns={2}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={renderEmpty}
        columnWrapperStyle={styles.row}
        contentContainerStyle={
          products.length === 0 ? styles.emptyList : styles.gridList
        }
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      />

      {/* Filter Drawer */}
      <FilterDrawer
        visible={filterVisible}
        onClose={() => setFilterVisible(false)}
        filters={availableFilters}
        activeFilters={activeFilters}
        onApply={handleFilterApply}
        priceRange={priceRange}
        onPriceRangeChange={setPriceRange}
      />

      {/* Sort Options */}
      <SortOptions
        visible={sortVisible}
        onClose={() => setSortVisible(false)}
        selectedSort={currentSort}
        onSortSelect={handleSortSelect}
      />
    </SafeAreaView>
  );
};

const {width: SCREEN_WIDTH} = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  // Banner
  banner: {
    width: '100%',
    height: 150,
    position: 'relative',
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  bannerFallback: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.backgroundSecondary,
  },
  bannerOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bannerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFD700',
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  bannerCount: {
    fontSize: 14,
    color: colors.white,
    opacity: 0.85,
  },
  // Filter & Sort Bar
  filterSortBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  filterButtonText: {
    ...typography.body,
    color: colors.text,
    fontWeight: '500',
  },
  filterBadge: {
    backgroundColor: colors.black,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  filterBadgeText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: '700',
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sortButtonText: {
    ...typography.body,
    color: colors.text,
    fontWeight: '500',
  },
  // Grid
  gridList: {
    paddingBottom: spacing.xl,
  },
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: spacing.sm,
    marginBottom: spacing.xs,
  },
  emptyList: {
    flexGrow: 1,
  },
  // Footer loader
  footerLoader: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  // Empty state
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxxl,
  },
  emptyTitle: {
    ...typography.h3,
    color: colors.text,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  emptySubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  // Skeleton loading
  skeletonBanner: {
    width: '100%',
    height: 150,
    backgroundColor: colors.backgroundSecondary,
  },
  skeletonFilter: {
    width: 60,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.border,
  },
  skeletonSort: {
    width: 80,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.border,
  },
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
    gap: spacing.sm,
  },
  skeletonCard: {
    width: (SCREEN_WIDTH - spacing.sm * 3) / 2,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 10,
    overflow: 'hidden',
  },
  skeletonCardImage: {
    width: '100%',
    aspectRatio: 1 / 1.3,
    backgroundColor: colors.border,
  },
  skeletonCardInfo: {
    padding: spacing.sm,
  },
  skeletonLine1: {
    width: '80%',
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.border,
    marginBottom: spacing.xs,
  },
  skeletonLine2: {
    width: '50%',
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.border,
  },
});

export default CollectionScreen;
