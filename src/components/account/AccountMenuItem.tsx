import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {colors, spacing, typography} from '../../theme';

interface AccountMenuItemProps {
  icon: string;
  label: string;
  onPress: () => void;
  color?: string;
}

const AccountMenuItem: React.FC<AccountMenuItemProps> = ({
  icon,
  label,
  onPress,
  color = colors.text,
}) => {
  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.left}>
        <Ionicons name={icon} size={22} color={color} style={styles.icon} />
        <Text style={[styles.label, {color}]}>{label}</Text>
      </View>
      <Ionicons name="chevron-forward-outline" size={20} color={colors.textLight} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.white,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    marginRight: spacing.md,
  },
  label: {
    ...typography.body,
    fontWeight: '500',
  },
});

export default AccountMenuItem;
