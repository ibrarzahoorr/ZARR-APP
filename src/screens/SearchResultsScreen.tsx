import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {colors, spacing, typography} from '../theme';
import Header from '../components/common/Header';
import SearchBar from '../components/search/SearchBar';
import ProductCard from '../components/common/ProductCard';
import {searchProducts} from '../api/services/searchService';
import type {Product, Filter} from '../api/types';
import type {RootStackProps} from '../navigation/types';

const SORT_OPTIONS = [
  {label: 'Relevance', sortKey: 'RELEVANCE', reverse: false},
  {label: 'Price Low-High', sortKey: 'PRICE', reverse: false},
  {label: 'Price High-Low', sortKey: 'PRICE', reverse: true},
  {label: 'Newest', sortKey: 'CREATED_AT', reverse: true},
] as const;

const SearchResultsScreen: React.FC<RootStackProps<'SearchResults'>> = ({
  route,
  navigation,
}) => {
  const initialQuery = route.params.query;

  const [query, setQuery] = useState(initialQuery);
  const [products, setProducts] = useState<Product[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [endCursor, setEndCursor] = useState<string | null>(null);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [selectedSort, setSelectedSort] = useState(0);
  const [filters, setFilters] = useState<Filter[]>([]);

  const fetchData = useCallback(
    async (searchQuery: string, after?: string | null) => {
      try {
        if (!after) {
          setLoading(true);
        } else {
          setLoadingMore(true);
        }

        const sortOption = SORT_OPTIONS[selectedSort];
        const result = await searchProducts({
          query: searchQuery,
          first: 20,
          after: after ?? null,
          sortKey: sortOption.sortKey !== 'RELEVANCE' ? sortOption.sortKey : undefined,
          reverse: sortOption.reverse,
        });

        if (result) {
          if (!after) {
            setProducts(result.products);
          } else {
            setProducts(prev => [...prev, ...result.products]);
          }
          setTotalCount(result.totalCount);
          setEndCursor(result.pageInfo.endCursor);
          setHasNextPage(result.pageInfo.hasNextPage);
          if (result.filters) {
            setFilters(result.filters);
          }
        } else if (!after) {
          setProducts([]);
          setTotalCount(0);
        }
      } catch (error) {
        console.error('[SearchResults] fetch error:', error);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [selectedSort],
  );

  useEffect(() => {
    if (query.trim().length > 0) {
      fetchData(query.trim());
    }
  }, [query, selectedSort, fetchData]);

  // Reset when route params change
  useEffect(() => {
    if (initialQuery !== query) {
      setQuery(initialQuery);
    }
  }, [initialQuery]);

  const handleSearch = useCallback(() => {
    const trimmed = query.trim();
    if (trimmed.length > 0) {
      fetchData(trimmed);
    }
  }, [query, fetchData]);

  const handleLoadMore = useCallback(() => {
    if (hasNextPage && !loadingMore && !loading) {
      fetchData(query.trim(), endCursor);
    }
  }, [hasNextPage, loadingMore, loading, query, endCursor, fetchData]);

  const handleSortSelect = useCallback((index: number) => {
    setSelectedSort(index);
    setShowSortMenu(false);
  }, []);

  const renderProduct = useCallback(
    ({item}: {item: Product}) => <ProductCard product={item} />,
    [],
  );

  const keyExtractor = useCallback((item: Product) => item.id, []);

  const renderFooter = useCallback(() => {
    if (!loadingMore) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={colors.textSecondary} />
      </View>
    );
  }, [loadingMore]);

  const isEmpty = !loading && products.length === 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header showBack title="" />

      {/* Search Bar */}
      <View style={styles.searchBarWrap}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          onSubmit={handleSearch}
          placeholder="search brands, style, categories..."
          autoFocus={false}
        />
      </View>

      {/* Results count + Sort bar */}
      {!loading && (
        <View style={styles.toolbar}>
          <Text style={styles.resultCount}>
            {totalCount} results for &apos;{initialQuery}&apos;
          </Text>
          <TouchableOpacity
            style={styles.sortButton}
            onPress={() => setShowSortMenu(prev => !prev)}
            activeOpacity={0.7}>
            <Ionicons name="swap-vertical" size={16} color={colors.text} />
            <Text style={styles.sortButtonText}>
              {SORT_OPTIONS[selectedSort].label}
            </Text>
            <Ionicons
              name={showSortMenu ? 'chevron-up' : 'chevron-down'}
              size={14}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
        </View>
      )}

      {/* Sort dropdown */}
      {showSortMenu && (
        <View style={styles.sortDropdown}>
          {SORT_OPTIONS.map((option, index) => (
            <TouchableOpacity
              key={option.label}
              style={[
                styles.sortOption,
                index === selectedSort && styles.sortOptionActive,
              ]}
              onPress={() => handleSortSelect(index)}
              activeOpacity={0.6}>
              <Text
                style={[
                  styles.sortOptionText,
                  index === selectedSort && styles.sortOptionTextActive,
                ]}>
                {option.label}
              </Text>
              {index === selectedSort && (
                <Ionicons
                  name="checkmark"
                  size={18}
                  color={colors.text}
                />
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Loading state */}
      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.textSecondary} />
        </View>
      )}

      {/* Empty state */}
      {isEmpty && (
        <View style={styles.emptyContainer}>
          <Ionicons
            name="search-outline"
            size={64}
            color={colors.border}
          />
          <Text style={styles.emptyTitle}>
            No results found for &apos;{initialQuery}&apos;
          </Text>
          <Text style={styles.emptySubtitle}>
            Try different keywords or browse our categories
          </Text>
        </View>
      )}

      {/* Product Grid */}
      {!loading && products.length > 0 && (
        <FlatList
          data={products}
          keyExtractor={keyExtractor}
          renderItem={renderProduct}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.gridContainer}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={renderFooter}
          keyboardShouldPersistTaps="handled"
          onScrollBeginDrag={() => {}}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  searchBarWrap: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  resultCount: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  sortButtonText: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '500',
  },
  sortDropdown: {
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: spacing.xs,
  },
  sortOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
  },
  sortOptionActive: {
    backgroundColor: colors.backgroundSecondary,
  },
  sortOptionText: {
    ...typography.body,
    color: colors.textSecondary,
  },
  sortOptionTextActive: {
    color: colors.text,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  emptyTitle: {
    ...typography.h3,
    color: colors.text,
    marginTop: spacing.lg,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  gridContainer: {
    paddingBottom: spacing.md,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  footerLoader: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
});

export default SearchResultsScreen;
