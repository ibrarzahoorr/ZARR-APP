import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  FlatList,
  StyleSheet,
  Dimensions,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {DrawerContentComponentProps} from '@react-navigation/drawer';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {colors, spacing, typography} from '../../theme';

// ── Data ──

type CategoryTab = 'Women' | 'Men' | 'Kids' | 'Sale' | 'Brands';

interface Subcategory {
  label: string;
  handle: string;
}

const CATEGORY_TABS: CategoryTab[] = ['Women', 'Men', 'Kids', 'Sale', 'Brands'];

const SUBCATEGORIES: Record<CategoryTab, Subcategory[]> = {
  Women: [
    {label: 'Ready To Wear', handle: 'women-ready-to-wear'},
    {label: 'Unstitched', handle: 'women-unstitched'},
    {label: 'Footwear', handle: 'women-footwear'},
    {label: 'Fragrances', handle: 'women-fragrances'},
    {label: 'Beauty', handle: 'women-beauty'},
    {label: 'Western', handle: 'women-western'},
    {label: 'Loungewear', handle: 'women-loungewear'},
    {label: 'Modest Wear', handle: 'women-modest-wear'},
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
    {label: 'Boys Shoes', handle: 'kids-boys-shoes'},
    {label: 'Boys Care', handle: 'kids-boys-care'},
    {label: 'Girls Western', handle: 'kids-girls-western'},
    {label: 'Girls Eastern', handle: 'kids-girls-eastern'},
    {label: 'Girls Shoes', handle: 'kids-girls-shoes'},
    {label: 'Girls Care', handle: 'kids-girls-care'},
  ],
  Sale: [
    {label: 'Women Sale', handle: 'sale-women'},
    {label: 'Men Sale', handle: 'sale-men'},
    {label: 'Kids Sale', handle: 'sale-kids'},
    {label: 'Clearance', handle: 'sale-clearance'},
  ],
  Brands: [
    {label: 'Sana Safinaz', handle: 'brand-sana-safinaz'},
    {label: 'Khaadi', handle: 'brand-khaadi'},
    {label: 'Gul Ahmed', handle: 'brand-gul-ahmed'},
    {label: 'Maria B', handle: 'brand-maria-b'},
    {label: 'Alkaram', handle: 'brand-alkaram'},
    {label: 'Sapphire', handle: 'brand-sapphire'},
    {label: 'Outfitters', handle: 'brand-outfitters'},
    {label: 'Generation', handle: 'brand-generation'},
    {label: 'Ethnic', handle: 'brand-ethnic'},
    {label: 'Limelight', handle: 'brand-limelight'},
    {label: 'Ideas', handle: 'brand-ideas'},
    {label: 'J.', handle: 'brand-j'},
    {label: 'Nishat', handle: 'brand-nishat'},
    {label: 'Khaas', handle: 'brand-khaas'},
    {label: 'Zara Shahjahan', handle: 'brand-zara-shahjahan'},
    {label: 'Crossroads', handle: 'brand-crossroads'},
  ],
};

const {width: SCREEN_WIDTH} = Dimensions.get('window');
const NUM_COLUMNS = 2;
const CARD_GAP = 10;
const CARD_WIDTH = (SCREEN_WIDTH - spacing.md * 2 - CARD_GAP) / NUM_COLUMNS;

// ── Component ──

const DrawerMenu: React.FC<DrawerContentComponentProps> = ({navigation}) => {
  const [activeTab, setActiveTab] = useState<CategoryTab>('Women');
  const stackNavigation = useNavigation();

  const handleSubcategoryPress = (item: Subcategory) => {
    navigation.closeDrawer();
    // Navigate to Collection screen on the stack navigator
    (stackNavigation as any).navigate('Collection', {
      handle: item.handle,
      title: item.label,
    });
  };

  const renderItem = ({item}: {item: Subcategory}) => (
    <TouchableOpacity
      style={styles.subcategoryCard}
      onPress={() => handleSubcategoryPress(item)}
      activeOpacity={0.7}>
      <Text style={styles.subcategoryText}>{item.label}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Close button */}
      <View style={styles.closeRow}>
        <TouchableOpacity
          onPress={() => navigation.closeDrawer()}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
          <Ionicons name="close-outline" size={28} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Category Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.tabsContainer}
      >
        {CATEGORY_TABS.map(tab => (
          <TouchableOpacity
            key={tab}
            style={styles.tab}
            onPress={() => setActiveTab(tab)}>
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
      </ScrollView>

      {/* Subcategory Grid */}
      <FlatList
        data={SUBCATEGORIES[activeTab]}
        keyExtractor={item => item.handle}
        renderItem={renderItem}
        numColumns={NUM_COLUMNS}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.gridContent}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  closeRow: {
    alignItems: 'flex-end',
    paddingTop: spacing.md,
    paddingRight: spacing.md,
    paddingBottom: spacing.sm,
  },
  tabsContainer: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    gap: spacing.xl,
  },
  tab: {
    alignItems: 'center',
    paddingBottom: spacing.xs,
  },
  tabText: {
    ...typography.body,
    color: colors.textSecondary,
    fontSize: 14,
  },
  tabTextActive: {
    ...typography.bodyBold,
    color: colors.text,
  },
  tabUnderline: {
    marginTop: 4,
    width: '100%',
    height: 2,
    backgroundColor: colors.primary,
    borderRadius: 1,
  },
  gridContent: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xxxl,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: CARD_GAP,
  },
  subcategoryCard: {
    width: CARD_WIDTH,
    backgroundColor: colors.backgroundSecondary,
    borderRadius: 8,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subcategoryText: {
    ...typography.caption,
    color: colors.text,
    textAlign: 'center',
  },
});

export default DrawerMenu;
