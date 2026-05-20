import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Dimensions,
  SafeAreaView,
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
    {label: 'Western', handle: 'women-western'},
    {label: 'Unstitched', handle: 'women-unstitched'},
    {label: 'Loungewear', handle: 'women-loungewear'},
    {label: 'Footwear', handle: 'women-footwear'},
    {label: 'Modest Wear', handle: 'women-modest-wear'},
    {label: 'Fragrances', handle: 'women-fragrances'},
    {label: 'Accessories', handle: 'women-accessories'},
    {label: 'Beauty', handle: 'women-beauty'},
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
const CARD_GAP = 12;
// 80% width for the drawer is standard, so let's calculate based on drawer width. We assume approx 85% of screen.
const DRAWER_WIDTH = SCREEN_WIDTH * 0.85; // Default expo drawer width is usually % of screen or ~320. Let's just use generic calculation.
// But we are in a Drawer so we should use standard padding.
const CARD_WIDTH = '48%';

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

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeftSpacer} />
          <View style={styles.logoContainer}>
            <Text style={styles.logoIcon}>//</Text>
            <Text style={styles.logoText}>ZARR</Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.closeDrawer()}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <Ionicons name="close-outline" size={28} color={colors.black} />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          
          {/* Category Tabs */}
          <View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.tabsContainer}
            >
              {CATEGORY_TABS.map(tab => {
                const isSale = tab === 'Sale';
                return (
                  <TouchableOpacity
                    key={tab}
                    style={styles.tab}
                    onPress={() => setActiveTab(tab)}>
                    <Text
                      style={[
                        styles.tabText,
                        activeTab === tab && styles.tabTextActive,
                        isSale && styles.tabTextSale,
                      ]}>
                      {tab}
                    </Text>
                    {activeTab === tab ? (
                      <View style={styles.tabUnderline} />
                    ) : (
                      <View style={styles.tabUnderlineHidden} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <View style={styles.tabBorderBottom} />
          </View>

          {/* Subcategory Grid */}
          <View style={styles.gridContent}>
            {SUBCATEGORIES[activeTab].map((item, index) => (
              <TouchableOpacity
                key={item.handle}
                style={styles.subcategoryCard}
                onPress={() => handleSubcategoryPress(item)}
                activeOpacity={0.7}>
                <Text style={styles.subcategoryText}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.separator} />

          {/* Featured Collections */}
          <View style={styles.featuredSection}>
            <Text style={styles.featuredTitle}>Featured Collections</Text>
          </View>

        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerLeft}>
            <Ionicons name="bag-handle-outline" size={20} color={colors.white} style={{marginRight: 8}} />
            <Text style={styles.footerBrand}>ZARR</Text>
          </View>
          <View style={styles.footerRight}>
            <View style={styles.flagIcon}>
              <View style={styles.flagStar} />
            </View>
            <Text style={styles.footerLang}>EN</Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
  },
  container: {
    flex: 1,
    backgroundColor: colors.white,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  headerLeftSpacer: {
    width: 28, // Matches close icon size for centering
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoIcon: {
    color: '#D4AF37',
    fontSize: 20,
    fontStyle: 'italic',
    fontWeight: '800',
    marginRight: 4,
    letterSpacing: -1,
  },
  logoText: {
    fontSize: 20,
    fontWeight: '400',
    letterSpacing: 2,
    color: colors.black,
  },
  scrollContent: {
    flexGrow: 1,
  },
  tabsContainer: {
    paddingHorizontal: spacing.md,
    gap: spacing.lg,
  },
  tab: {
    alignItems: 'center',
    paddingTop: spacing.sm,
  },
  tabText: {
    ...typography.bodyBold,
    color: '#666666',
    fontSize: 15,
    marginBottom: 10,
  },
  tabTextActive: {
    color: colors.black,
    fontWeight: '700',
  },
  tabTextSale: {
    color: '#C49B28', // Darker yellow/gold for the text
  },
  tabUnderline: {
    width: '100%',
    height: 2,
    backgroundColor: colors.black,
  },
  tabUnderlineHidden: {
    width: '100%',
    height: 2,
    backgroundColor: 'transparent',
  },
  tabBorderBottom: {
    height: 1,
    backgroundColor: '#EEEEEE',
    width: '100%',
  },
  gridContent: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: spacing.lg,
  },
  subcategoryCard: {
    width: CARD_WIDTH,
    backgroundColor: '#F5F5F5',
    borderRadius: 6,
    paddingVertical: 16,
    marginBottom: CARD_GAP,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subcategoryText: {
    ...typography.bodyBold,
    color: colors.black,
    textAlign: 'center',
    fontSize: 13,
  },
  separator: {
    height: 1,
    backgroundColor: '#EEEEEE',
    marginHorizontal: spacing.md,
    marginVertical: spacing.md,
  },
  featuredSection: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.xxxl,
    alignItems: 'center',
  },
  featuredTitle: {
    ...typography.h3,
    color: colors.black,
    marginTop: spacing.sm,
  },
  footer: {
    backgroundColor: '#1A1A1A',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: 16,
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerBrand: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '500',
    letterSpacing: 1,
  },
  footerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#333333',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#444444',
  },
  flagIcon: {
    width: 16,
    height: 12,
    backgroundColor: '#006600', // Pak green
    justifyContent: 'center',
    alignItems: 'center',
  },
  flagStar: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.white,
  },
  footerLang: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 6,
  },
});

export default DrawerMenu;
