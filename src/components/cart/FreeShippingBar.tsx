import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {colors, spacing, typography} from '../../theme';

const FREE_SHIPPING_THRESHOLD = 5000;

interface FreeShippingBarProps {
  subtotal: number;
}

const FreeShippingBar: React.FC<FreeShippingBarProps> = ({subtotal}) => {
  const progress = Math.min(subtotal / FREE_SHIPPING_THRESHOLD, 1);
  const remaining = FREE_SHIPPING_THRESHOLD - subtotal;

  const getMessage = () => {
    if (remaining <= 0) {
      return 'You qualify for free shipping!';
    }
    return `Free shipping on orders over Rs.5,000`;
  };

  const getProgressMessage = () => {
    if (remaining <= 0) {
      return null;
    }
    return `Rs ${remaining.toLocaleString('en-PK')} away from free shipping`;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.message}>{getMessage()}</Text>
      <View style={styles.track}>
        <View style={[styles.fill, {width: `${progress * 100}%`}]} />
      </View>
      {getProgressMessage() && (
        <Text style={styles.progressMessage}>{getProgressMessage()}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.backgroundSecondary,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  message: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  track: {
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: colors.success,
    borderRadius: 2,
  },
  progressMessage: {
    ...typography.caption,
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: spacing.xs,
  },
});

export default FreeShippingBar;
