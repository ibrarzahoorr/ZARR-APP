import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {colors, spacing, typography} from '../../theme';
import {formatPrice} from '../../utils/helpers';
import type {Product, SearchResult} from '../../api/types';

interface PredictiveResultsProps {
  results: SearchResult & {queries: Array<{text: string; styledText: string}>} | null;
  loading: boolean;
  onProductPress: (product: Product) => void;
  onCollectionPress: (collection: {id: string; title: string; handle: string}) => void;
  onQueryPress: (query: string) => void;
}

const PredictiveResults: React.FC<PredictiveResultsProps> = ({
  results,
  loading,
  onProductPress,
  onCollectionPress,
  onQueryPress,
}) => {
  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={colors.textSecondary} />
        </View>
      </View>
    );
  }

  if (!results) {
    return null;
  }

  const hasContent =
    (results.queries && results.queries.length > 0) ||
    (results.products && results.products.length > 0) ||
    (results.collections && results.collections.length > 0);

  if (!hasContent) {
    return null;
  }

  return (
    <View style={styles.container}>
      {/* Suggestions */}
      {results.queries && results.queries.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Suggestions</Text>
          {results.queries.map((query, index) => (
            <TouchableOpacity
              key={`query-${index}`}
              style={styles.suggestionRow}
              onPress={() => onQueryPress(query.text)}
              activeOpacity={0.6}>
              <Ionicons
                name="search-outline"
                size={16}
                color={colors.textLight}
                style={styles.suggestionIcon}
              />
              <Text style={styles.suggestionText} numberOfLines={1}>
                {query.text}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Products */}
      {results.products && results.products.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Products</Text>
          {results.products.slice(0, 4).map(product => {
            const imageUrl =
              product.images?.edges?.[0]?.node?.url ||
              product.variants?.edges?.[0]?.node?.image?.url ||
              '';
            const variant = product.variants?.edges?.[0]?.node;
            const price = parseFloat(variant?.price?.amount || '0');

            return (
              <TouchableOpacity
                key={product.id}
                style={styles.productRow}
                onPress={() => onProductPress(product)}
                activeOpacity={0.6}>
                <FastImage
                  source={imageUrl ? {uri: imageUrl} : undefined}
                  style={styles.productThumb}
                  resizeMode={FastImage.resizeMode.cover}
                />
                <View style={styles.productInfo}>
                  <Text style={styles.productTitle} numberOfLines={1}>
                    {product.title}
                  </Text>
                  <Text style={styles.productPrice}>
                    {formatPrice(price, variant?.price?.currencyCode)}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {/* Collections */}
      {results.collections && results.collections.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Collections</Text>
          {results.collections.slice(0, 3).map(collection => (
            <TouchableOpacity
              key={collection.id}
              style={styles.suggestionRow}
              onPress={() => onCollectionPress(collection)}
              activeOpacity={0.6}>
              <Ionicons
                name="grid-outline"
                size={16}
                color={colors.textLight}
                style={styles.suggestionIcon}
              />
              <Text style={styles.suggestionText} numberOfLines={1}>
                {collection.title}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    borderRadius: 8,
    marginTop: spacing.xs,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    maxHeight: 400,
  },
  loadingContainer: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  section: {
    paddingVertical: spacing.sm,
  },
  sectionTitle: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.textSecondary,
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xs,
  },
  suggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
  },
  suggestionIcon: {
    marginRight: spacing.sm,
  },
  suggestionText: {
    ...typography.body,
    color: colors.text,
    flex: 1,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
  },
  productThumb: {
    width: 50,
    height: 50,
    borderRadius: 4,
    backgroundColor: colors.backgroundSecondary,
  },
  productInfo: {
    flex: 1,
    marginLeft: spacing.sm,
  },
  productTitle: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '500',
    marginBottom: 2,
  },
  productPrice: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
  },
});

export default PredictiveResults;
