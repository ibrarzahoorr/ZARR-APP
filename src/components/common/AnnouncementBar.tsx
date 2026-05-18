import React, {useState, useEffect, useRef} from 'react';
import {View, Text, TouchableOpacity, StyleSheet, Animated} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {colors, spacing, typography} from '../../theme';

const ANNOUNCEMENTS = [
  'FREE SHIPPING ON ORDERS OVER RS.5,000',
  '7-DAY EASY RETURNS',
  'NEW ARRIVALS JUST DROPPED',
];

interface AnnouncementBarProps {
  visible?: boolean;
}

const AnnouncementBar: React.FC<AnnouncementBarProps> = ({visible = true}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHidden, setIsHidden] = useState(false);
  const fadeAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!visible || isHidden) return;

    const interval = setInterval(() => {
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setCurrentIndex(prev => (prev + 1) % ANNOUNCEMENTS.length);
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }).start();
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [visible, isHidden, fadeAnim]);

  if (!visible || isHidden) return null;

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.textWrap, {opacity: fadeAnim}]}>
        <Text style={styles.text}>{ANNOUNCEMENTS[currentIndex]}</Text>
      </Animated.View>
      <TouchableOpacity
        onPress={() => setIsHidden(true)}
        hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}
        style={styles.closeButton}>
        <Ionicons name="close" size={14} color={colors.black} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.md,
  },
  textWrap: {
    flex: 1,
    alignItems: 'center',
  },
  text: {
    ...typography.caption,
    fontSize: 12,
    fontWeight: '600',
    color: colors.black,
    letterSpacing: 0.5,
  },
  closeButton: {
    position: 'absolute',
    right: spacing.sm,
  },
});

export default AnnouncementBar;
