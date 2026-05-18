import React, {useEffect, useRef} from 'react';
import {View, Text, Animated, StyleSheet} from 'react-native';
import {colors, spacing, typography} from '../../theme';

interface SplashScreenProps {
  isReady: boolean;
}

const SplashScreen: React.FC<SplashScreenProps> = ({isReady}) => {
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (isReady) {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }
  }, [isReady, fadeAnim]);

  if (isReady && fadeAnim === new Animated.Value(0)) {
    return null;
  }

  return (
    <Animated.View style={[styles.container, {opacity: fadeAnim}]}>
      <View style={styles.logoWrap}>
        <Text style={styles.logoText}>ZARR</Text>
        <Text style={styles.tagline}>Fashion Without Limits</Text>
      </View>
      <View style={styles.loaderWrap}>
        <View style={styles.loaderBar}>
          <Animated.View style={styles.loaderProgress} />
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.black,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  logoWrap: {
    alignItems: 'center',
  },
  logoText: {
    fontSize: 48,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 10,
  },
  tagline: {
    ...typography.caption,
    color: colors.white,
    marginTop: spacing.xs,
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  loaderWrap: {
    position: 'absolute',
    bottom: 80,
    width: '40%',
  },
  loaderBar: {
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 1,
    overflow: 'hidden',
  },
  loaderProgress: {
    height: '100%',
    width: '60%',
    backgroundColor: colors.primary,
    borderRadius: 1,
  },
});

export default SplashScreen;
