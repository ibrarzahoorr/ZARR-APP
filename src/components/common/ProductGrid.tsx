import React from 'react';
import {View, FlatList, StyleSheet} from 'react-native';
import {colors, spacing} from '../../theme';
import ProductCard from './ProductCard';
import type {Product} from '../../api/types';

interface ProductGridProps {
  products: Product[];
  loading?: boolean;
}

const SKELETON_COUNT = 4;

const SkeletonCard: React.FC = () => (
  <View style={styles.skeletonCard}>
    <View style={styles.skeletonImage} />
    <View style={styles.skeletonInfo}>
      <View style={styles.skeletonLine1} />
      <View style={styles.skeletonLine2} />
      <View style={styles.skeletonLine3} />
      <View style={styles.skeletonButton} />
    </View>
  </View>
);

const ProductGrid: React.FC<ProductGridProps> = ({products, loading = false}) => {
  if (loading) {
    return (
      <FlatList
        data={Array.from({length: SKELETON_COUNT})}
        keyExtractor={(_, i) => `skeleton-${i}`}
        renderItem={() => <SkeletonCard />}
        numColumns={2}
        scrollEnabled={false}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.gridContainer}
      />
    );
  }

  return (
    <FlatList
      data={products}
      keyExtractor={item => item.id}
      renderItem={({item}) => <ProductCard product={item} />}
      numColumns={2}
      scrollEnabled={false}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.gridContainer}
    />
  );
};

const styles = StyleSheet.create({
  gridContainer: {
    paddingBottom: spacing.sm,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
    paddingHorizontal: spacing.sm,
  },
  skeletonCard: {
    flex: 1,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 10,
    overflow: 'hidden',
    marginHorizontal: spacing.xs,
    marginBottom: spacing.sm,
  },
  skeletonImage: {
    width: '100%',
    aspectRatio: 1 / 1.3,
    backgroundColor: colors.border,
  },
  skeletonInfo: {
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
    marginBottom: spacing.xs,
  },
  skeletonLine3: {
    width: '60%',
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.border,
    marginBottom: spacing.sm,
  },
  skeletonButton: {
    width: '100%',
    height: 28,
    borderRadius: 6,
    backgroundColor: colors.border,
  },
});

export default ProductGrid;
