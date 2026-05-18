import React, {useEffect, useRef} from 'react';
import {
  View,
  Animated,
  StyleSheet,
  ViewStyle,
  DimensionValue,
} from 'react-native';
import {colors, spacing} from '../../theme';

interface SkeletonLoaderProps {
  width?: DimensionValue;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  width = '100%',
  height = 16,
  borderRadius = 4,
  style,
}) => {
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [shimmerAnim]);

  const translateX = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-200, 200],
  });

  return (
    <View
      style={[
        styles.skeleton,
        {width, height, borderRadius},
        style,
      ]}>
      <Animated.View
        style={[
          styles.shimmer,
          {transform: [{translateX}]},
        ]}
      />
    </View>
  );
};

// ── Preset Variants ──

export const ProductCardSkeleton: React.FC = () => (
  <View style={presetStyles.productCard}>
    <SkeletonLoader width="100%" height={200} borderRadius={0} />
    <View style={presetStyles.productInfo}>
      <SkeletonLoader width="80%" height={14} />
      <SkeletonLoader width="50%" height={12} style={{marginTop: spacing.xs}} />
      <SkeletonLoader width="30%" height={14} style={{marginTop: spacing.xs}} />
    </View>
  </View>
);

export const TextSkeleton: React.FC<{
  width?: DimensionValue;
  lines?: number;
}> = ({width = '100%', lines = 1}) => (
  <View>
    {Array.from({length: lines}).map((_, i) => (
      <SkeletonLoader
        key={i}
        width={i === lines - 1 ? '60%' : width}
        height={14}
        style={{marginBottom: spacing.xs}}
      />
    ))}
  </View>
);

export const ImageSkeleton: React.FC<{
  width?: DimensionValue;
  height?: number;
  borderRadius?: number;
}> = ({width = '100%', height = 200, borderRadius = 8}) => (
  <SkeletonLoader width={width} height={height} borderRadius={borderRadius} />
);

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  shimmer: {
    width: '100%',
    height: '100%',
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
});

const presetStyles = StyleSheet.create({
  productCard: {
    backgroundColor: colors.white,
    borderRadius: 10,
    overflow: 'hidden',
    marginHorizontal: spacing.xs,
    marginBottom: spacing.sm,
  },
  productInfo: {
    padding: spacing.sm,
  },
});

export default SkeletonLoader;
