import React, {useState, useEffect, useCallback, useRef} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Keyboard,
  FlatList,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {colors, spacing, typography} from '../theme';
import {SearchBar, PopularSearches, PredictiveResults} from '../components/search';
import {predictiveSearch} from '../api/services/searchService';
import type {Product, SearchResult} from '../api/types';
import type {StackProps} from '../navigation/types';

const RECENT_SEARCHES_KEY = '@zarr_recent_searches';
const MAX_RECENT = 10;

const SearchScreen: React.FC = () => {
  const navigation = useNavigation<StackProps<'SearchResults'>['navigation']>();
  const [query, setQuery] = useState('');
  const [predictiveResults, setPredictiveResults] = useState<
    (SearchResult & {queries: Array<{text: string; styledText: string}>}) | null
  >(null);
  const [isPredicting, setIsPredicting] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isNavigatingRef = useRef(false);

  // Load recent searches on mount
  useEffect(() => {
    loadRecentSearches();
  }, []);

  const loadRecentSearches = async () => {
    try {
      const stored = await AsyncStorage.getItem(RECENT_SEARCHES_KEY);
      if (stored) {
        setRecentSearches(JSON.parse(stored));
      }
    } catch {
      // ignore
    }
  };

  const saveRecentSearch = async (term: string) => {
    try {
      const updated = [
        term,
        ...recentSearches.filter(s => s.toLowerCase() !== term.toLowerCase()),
      ].slice(0, MAX_RECENT);
      setRecentSearches(updated);
      await AsyncStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const removeRecentSearch = async (term: string) => {
    try {
      const updated = recentSearches.filter(s => s !== term);
      setRecentSearches(updated);
      await AsyncStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  // Debounced predictive search
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (query.trim().length === 0) {
      setPredictiveResults(null);
      setIsPredicting(false);
      return;
    }

    setIsPredicting(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const result = await predictiveSearch({
          query: query.trim(),
          limit: 10,
          types: ['PRODUCT', 'COLLECTION', 'QUERY'],
        });
        setPredictiveResults(result);
      } catch {
        setPredictiveResults(null);
      } finally {
        setIsPredicting(false);
      }
    }, 300);

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, [query]);

  const handleSearch = useCallback(() => {
    const trimmed = query.trim();
    if (trimmed.length === 0) return;

    Keyboard.dismiss();
    saveRecentSearch(trimmed);
    isNavigatingRef.current = true;
    navigation.navigate('SearchResults', {query: trimmed});
  }, [query, navigation, recentSearches]);

  const handlePopularSelect = useCallback((term: string) => {
    setQuery(term);
    Keyboard.dismiss();
    saveRecentSearch(term);
    isNavigatingRef.current = true;
    navigation.navigate('SearchResults', {query: term});
  }, [navigation, recentSearches]);

  const handleRecentSelect = useCallback((term: string) => {
    setQuery(term);
    Keyboard.dismiss();
    saveRecentSearch(term);
    isNavigatingRef.current = true;
    navigation.navigate('SearchResults', {query: term});
  }, [navigation, recentSearches]);

  const handleProductPress = useCallback(
    (product: Product) => {
      Keyboard.dismiss();
      saveRecentSearch(query.trim());
      navigation.navigate('ProductDetail', {handle: product.handle});
    },
    [navigation, query],
  );

  const handleCollectionPress = useCallback(
    (collection: {id: string; title: string; handle: string}) => {
      Keyboard.dismiss();
      saveRecentSearch(query.trim());
      navigation.navigate('Collection', {handle: collection.handle, title: collection.title});
    },
    [navigation, query],
  );

  const handleQueryPress = useCallback(
    (q: string) => {
      setQuery(q);
      Keyboard.dismiss();
      saveRecentSearch(q);
      navigation.navigate('SearchResults', {query: q});
    },
    [navigation],
  );

  const showPredictive = query.trim().length > 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Search Bar */}
      <View style={styles.searchBarContainer}>
        <SearchBar
          value={query}
          onChangeText={setQuery}
          onSubmit={handleSearch}
          autoFocus
        />
      </View>

      {showPredictive ? (
        <PredictiveResults
          results={predictiveResults}
          loading={isPredicting}
          onProductPress={handleProductPress}
          onCollectionPress={handleCollectionPress}
          onQueryPress={handleQueryPress}
        />
      ) : (
        <View style={styles.content}>
          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <View style={styles.recentSection}>
              <View style={styles.recentHeader}>
                <Text style={styles.recentTitle}>Recent searches</Text>
              </View>
              {recentSearches.map(term => (
                <View key={term} style={styles.recentRow}>
                  <TouchableOpacity
                    style={styles.recentItem}
                    onPress={() => handleRecentSelect(term)}
                    activeOpacity={0.6}>
                    <Ionicons
                      name="time-outline"
                      size={16}
                      color={colors.textLight}
                      style={styles.recentIcon}
                    />
                    <Text style={styles.recentText} numberOfLines={1}>
                      {term}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => removeRecentSearch(term)}
                    hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
                    <Ionicons
                      name="close"
                      size={16}
                      color={colors.textLight}
                    />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          {/* Popular Searches */}
          <PopularSearches onSelect={handlePopularSelect} />
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  searchBarContainer: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.md,
  },
  recentSection: {
    marginTop: spacing.lg,
  },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  recentTitle: {
    ...typography.bodyBold,
    fontSize: 16,
    color: colors.text,
  },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  recentItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  recentIcon: {
    marginRight: spacing.sm,
  },
  recentText: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
});

export default SearchScreen;
