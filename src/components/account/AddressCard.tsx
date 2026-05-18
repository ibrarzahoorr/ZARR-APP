import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {colors, spacing, typography} from '../../theme';
import type {CustomerAddress} from '../../api/types';

interface AddressCardProps {
  address: CustomerAddress;
  onEdit: (address: CustomerAddress) => void;
  onDelete: (id: string) => void;
}

const AddressCard: React.FC<AddressCardProps> = ({address, onEdit, onDelete}) => {
  const fullName = [address.firstName, address.lastName].filter(Boolean).join(' ') || '';

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {fullName ? <Text style={styles.name}>{fullName}</Text> : null}
        <Text style={styles.addressLine}>{address.address1}</Text>
        {address.address2 ? <Text style={styles.addressLine}>{address.address2}</Text> : null}
        <Text style={styles.cityLine}>
          {address.city}, {address.province} {address.zip}
        </Text>
        <Text style={styles.country}>{address.country}</Text>
        {address.phone ? <Text style={styles.phone}>{address.phone}</Text> : null}
      </View>
      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => onEdit(address)}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
          <Ionicons name="create-outline" size={20} color={colors.primaryDark} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => onDelete(address.id)}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
          <Ionicons name="trash-outline" size={20} color={colors.error} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
  },
  name: {
    ...typography.bodyBold,
    color: colors.text,
    marginBottom: spacing.xs,
  },
  addressLine: {
    ...typography.body,
    color: colors.text,
    lineHeight: 20,
  },
  cityLine: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  country: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  phone: {
    ...typography.caption,
    color: colors.textLight,
    marginTop: spacing.xs,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginLeft: spacing.sm,
  },
  actionButton: {
    padding: spacing.xs,
  },
});

export default AddressCard;
