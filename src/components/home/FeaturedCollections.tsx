import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import {useNavigation} from '@react-navigation/native';
import {colors, spacing, typography} from '../../theme';
import type {Collection} from '../../api/types';
import type {StackProps} from '../../navigation/types';

interface FeaturedCollectionsProps {
  collections: Omit<Collection, 'products'>[];
  loading?: boolean;
}

const PLACEHOLDER_COUNT = 4;

const FeaturedCollections: React.FC<FeaturedCollectionsProps> = ({
  collections,
  loading = false,
}) => {
  const navigation = useNavigation<StackProps<'Collection'>['navigation']>();

  const handleCollectionPress = (collection: Omit<Collection, 'products'>) => {
    navigation.navigate('Collection', {
      handle: collection.handle,
      title: collection.title,
    });
  };

  const renderPlaceholder = () => (
    <View style={styles.placeholderCard}>
      <View style={styles.placeholderImage} />
      <View style={styles.placeholderTitle} />
    </View>
  );

  const renderCollection = ({
    item,
  }: {
    item: Omit<Collection, 'products'>;
  }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => handleCollectionPress(item)}
      activeOpacity={0.7}>
      <View style={styles.imageContainer}>
        <FastImage
          source={{
            uri: item.image?.url || '',
          }}
          style={styles.image}
          resizeMode={FastImage.resizeMode.cover}
        />
        {item.image?.url ? null : (
          <View style={styles.imageFallback}>
            <Text style={styles.imageFallbackText}>
              {item.title.charAt(0)}
            </Text>
          </View>
        )}
      </View>
      <Text style={styles.collectionTitle} numberOfLines={1}>
        {item.title}
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <FlatList
        data={Array.from({length: PLACEHOLDER_COUNT})}
        keyExtractor={(_, i) => `placeholder-${i}`}
        renderItem={renderPlaceholder}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
      />
    );
  }

  return (
    <FlatList
      data={collections}
      keyExtractor={item => item.id}
      renderItem={renderCollection}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.listContent}
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
  },
  card: {
    width: 150,
    marginRight: spacing.sm,
  },
  imageContainer: {
    width: 150,
    height: 180,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.backgroundSecondary,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageFallback: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.backgroundSecondary,
  },
  imageFallbackText: {
    ...typography.h1,
    color: colors.textLight,
  },
  collectionTitle: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '600',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  placeholderCard: {
    width: 150,
    marginRight: spacing.sm,
  },
  placeholderImage: {
    width: 150,
    height: 180,
    borderRadius: 12,
    backgroundColor: colors.backgroundSecondary,
  },
  placeholderTitle: {
    width: 100,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.backgroundSecondary,
    marginTop: spacing.sm,
  },
});

export default FeaturedCollections;
