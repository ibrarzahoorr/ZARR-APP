import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {colors, spacing, typography} from '../../theme';
import type {StackProps} from '../../navigation/types';

type CategoryTab = 'Women' | 'Men' | 'Kids';

interface Subcategory {
  label: string;
  handle: string;
}

const SUBCATEGORIES: Record<CategoryTab, Subcategory[]> = {
  Women: [
    {label: 'Ready To Wear', handle: 'women-ready-to-wear'},
    {label: 'Unstitched', handle: 'women-unstitched'},
    {label: 'Footwear', handle: 'women-footwear'},
    {label: 'Fragrances', handle: 'women-fragrances'},
    {label: 'Beauty', handle: 'women-beauty'},
    {label: 'Western', handle: 'women-western'},
    {label: 'Loungewear', handle: 'women-loungewear'},
    {label: 'Accessories', handle: 'women-accessories'},
  ],
  Men: [
    {label: 'Western', handle: 'men-western'},
    {label: 'Eastern', handle: 'men-eastern'},
    {label: 'Shoes', handle: 'men-shoes'},
    {label: 'Accessories', handle: 'men-accessories'},
    {label: 'Grooming', handle: 'men-grooming'},
  ],
  Kids: [
    {label: 'Boys Western', handle: 'kids-boys-western'},
    {label: 'Boys Eastern', handle: 'kids-boys-eastern'},
    {label: 'Girls Western', handle: 'kids-girls-western'},
    {label: 'Girls Eastern', handle: 'kids-girls-eastern'},
    {label: 'Shoes', handle: 'kids-shoes'},
    {label: 'Care', handle: 'kids-care'},
  ],
};

const TABS: CategoryTab[] = ['Women', 'Men', 'Kids'];

const CategorySelector: React.FC = () => {
  const [activeTab, setActiveTab] = useState<CategoryTab>('Women');
  const navigation = useNavigation<StackProps<'Collection'>['navigation']>();

  const handleSubcategoryPress = (subcategory: Subcategory) => {
    navigation.navigate('Collection', {
      handle: subcategory.handle,
      title: subcategory.label,
    });
  };

  const renderSubcategory = ({item}: {item: Subcategory}) => (
    <TouchableOpacity
      style={styles.subcategoryCard}
      onPress={() => handleSubcategoryPress(item)}
      activeOpacity={0.7}>
      <View style={styles.subcategoryIcon}>
        <Text style={styles.subcategoryIconText}>
          {item.label.charAt(0)}
        </Text>
      </View>
      <Text style={styles.subcategoryLabel} numberOfLines={1}>
        {item.label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.tabRow}>
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab}
            style={styles.tabButton}
            onPress={() => setActiveTab(tab)}
            activeOpacity={0.7}>
            <Text
              style={[
                styles.tabText,
                activeTab === tab && styles.tabTextActive,
              ]}>
              {tab}
            </Text>
            {activeTab === tab && <View style={styles.tabUnderline} />}
          </TouchableOpacity>
        ))}
      </View>
      <FlatList
        data={SUBCATEGORIES[activeTab]}
        keyExtractor={item => item.handle}
        renderItem={renderSubcategory}
        numColumns={2}
        scrollEnabled={false}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.gridContainer}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.md,
  },
  tabRow: {
    flexDirection: 'row',
    marginBottom: spacing.md,
  },
  tabButton: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    position: 'relative',
  },
  tabText: {
    ...typography.bodyBold,
    color: colors.textLight,
  },
  tabTextActive: {
    color: colors.text,
  },
  tabUnderline: {
    position: 'absolute',
    bottom: 0,
    left: spacing.sm,
    right: spacing.sm,
    height: 3,
    backgroundColor: colors.primary,
    borderRadius: 1.5,
  },
  gridContainer: {
    paddingBottom: spacing.sm,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  subcategoryCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 10,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    marginHorizontal: spacing.xs,
  },
  subcategoryIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary + '22',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  subcategoryIconText: {
    ...typography.bodyBold,
    color: colors.primaryDark,
  },
  subcategoryLabel: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '500',
    flex: 1,
  },
});

export default CategorySelector;
