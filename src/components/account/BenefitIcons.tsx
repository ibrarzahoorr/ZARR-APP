import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {colors, spacing, typography} from '../../theme';

const benefits = [
  {icon: 'gift-outline', text: 'Exclusive discounts'},
  {icon: 'cube-outline', text: 'Easily tracked deliveries and returns'},
  {icon: 'car-outline', text: 'Speedy checkout'},
];

const BenefitIcons: React.FC = () => {
  return (
    <View style={styles.container}>
      {benefits.map((benefit, index) => (
        <View key={index} style={styles.item}>
          <Ionicons name={benefit.icon} size={24} color={colors.primary} />
          <Text style={styles.text}>{benefit.text}</Text>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: spacing.lg,
    gap: spacing.sm,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-start',
  },
  text: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
});

export default BenefitIcons;
