import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {colors, spacing, typography} from '../../theme';

interface QuantitySelectorProps {
  quantity: number;
  onQuantityChange: (quantity: number) => void;
  maxQuantity?: number;
  minQuantity?: number;
}

const QuantitySelector: React.FC<QuantitySelectorProps> = ({
  quantity,
  onQuantityChange,
  maxQuantity = 99,
  minQuantity = 1,
}) => {
  const handleDecrement = () => {
    if (quantity > minQuantity) {
      onQuantityChange(quantity - 1);
    }
  };

  const handleIncrement = () => {
    if (quantity < maxQuantity) {
      onQuantityChange(quantity + 1);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>QUANTITY</Text>
      <View style={styles.control}>
        <TouchableOpacity
          style={[styles.button, quantity <= minQuantity && styles.buttonDisabled]}
          onPress={handleDecrement}
          disabled={quantity <= minQuantity}
          activeOpacity={0.7}>
          <Ionicons
            name="remove"
            size={18}
            color={quantity <= minQuantity ? colors.textLight : colors.text}
          />
        </TouchableOpacity>
        <Text style={styles.quantity}>{quantity}</Text>
        <TouchableOpacity
          style={[styles.button, quantity >= maxQuantity && styles.buttonDisabled]}
          onPress={handleIncrement}
          disabled={quantity >= maxQuantity}
          activeOpacity={0.7}>
          <Ionicons
            name="add"
            size={18}
            color={quantity >= maxQuantity ? colors.textLight : colors.text}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.sm,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  control: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 6,
    alignSelf: 'flex-start',
    overflow: 'hidden',
  },
  button: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.backgroundSecondary,
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  quantity: {
    ...typography.bodyBold,
    color: colors.text,
    minWidth: 40,
    textAlign: 'center',
  },
});

export default QuantitySelector;
