import React, {useEffect, useRef} from 'react';
import {View, StyleSheet, Animated, Dimensions} from 'react-native';
import {colors, spacing} from '../../theme';

const {width: SCREEN_WIDTH} = Dimensions.get('window');

const BRAND_ITEMS = [
  {id: '1', name: 'ZARA', bg: '#1a1a1a'},
  {id: '2', name: 'KHAADI', bg: '#2d2d2d'},
  {id: '3', name: 'SAPPHIRE', bg: '#3d3d3d'},
  {id: '4', name: 'GUL AHMED', bg: '#1a1a1a'},
  {id: '5', name: 'AL-KARAM', bg: '#2d2d2d'},
  {id: '6', name: 'JUNAID JAMSHED', bg: '#3d3d3d'},
  {id: '7', name: 'LIMELIGHT', bg: '#1a1a1a'},
  {id: '8', name: 'IDEAS', bg: '#2d2d2d'},
];

const ITEM_WIDTH = 120;
const ITEM_GAP = 16;
const TOTAL_ITEM_WIDTH = ITEM_WIDTH + ITEM_GAP;

const BrandSlider: React.FC = () => {
  const scrollX = useRef(new Animated.Value(0)).current;
  const animationRef = useRef<Animated.CompositeAnimation | null>(null);

  // Double the items for seamless loop
  const extendedItems = [...BRAND_ITEMS, ...BRAND_ITEMS];
  const totalWidth = extendedItems.length * TOTAL_ITEM_WIDTH;

  useEffect(() => {
    const halfWidth = (BRAND_ITEMS.length * TOTAL_ITEM_WIDTH);

    animationRef.current = Animated.loop(
      Animated.sequence([
        Animated.timing(scrollX, {
          toValue: -halfWidth,
          duration: BRAND_ITEMS.length * 2000,
          useNativeDriver: true,
        }),
      ]),
    );

    scrollX.setValue(0);
    animationRef.current.start();

    return () => {
      animationRef.current?.stop();
    };
  }, [scrollX]);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[styles.sliderRow, {transform: [{translateX: scrollX}]}]}>
        {extendedItems.map((brand, index) => (
          <View
            key={`${brand.id}-${index}`}
            style={[styles.brandItem, {backgroundColor: brand.bg}]}>
            {/* Placeholder brand logo - text-based */}
            <View style={styles.brandLogoPlaceholder}>
              <View style={styles.brandLogoTextBg}>
                {/* Simple decorative lines to simulate a logo */}
                <View style={styles.logoLine1} />
                <View style={styles.logoLine2} />
                <View style={styles.logoLine3} />
              </View>
            </View>
          </View>
        ))}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.lg,
    overflow: 'hidden',
    backgroundColor: colors.backgroundSecondary,
  },
  sliderRow: {
    flexDirection: 'row',
  },
  brandItem: {
    width: ITEM_WIDTH,
    height: 60,
    borderRadius: 8,
    marginRight: ITEM_GAP,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandLogoPlaceholder: {
    width: 80,
    height: 36,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandLogoTextBg: {
    alignItems: 'center',
    gap: 3,
  },
  logoLine1: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  logoLine2: {
    width: 28,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  logoLine3: {
    width: 20,
    height: 2,
    borderRadius: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
});

export default BrandSlider;
