import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {colors, spacing, typography} from '../../theme';

export interface SortOption {
  label: string;
  sortKey: string | null;
  reverse: boolean;
}

export const SORT_OPTIONS: SortOption[] = [
  {label: 'Featured', sortKey: null, reverse: false},
  {label: 'Price: Low to High', sortKey: 'PRICE', reverse: false},
  {label: 'Price: High to Low', sortKey: 'PRICE', reverse: true},
  {label: 'Newest', sortKey: 'CREATED', reverse: true},
  {label: 'Best Selling', sortKey: 'BEST_SELLING', reverse: false},
];

interface SortOptionsProps {
  visible: boolean;
  onClose: () => void;
  selectedSort: SortOption;
  onSortSelect: (option: SortOption) => void;
}

const SortOptions: React.FC<SortOptionsProps> = ({
  visible,
  onClose,
  selectedSort,
  onSortSelect,
}) => {
  const handleSelect = (option: SortOption) => {
    onSortSelect(option);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <View style={styles.sheetContainer}>
          <View style={styles.header}>
            <Text style={styles.title}>Sort By</Text>
            <TouchableOpacity onPress={onClose} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>
          {SORT_OPTIONS.map(option => {
            const isSelected =
              option.sortKey === selectedSort.sortKey &&
              option.reverse === selectedSort.reverse;
            return (
              <TouchableOpacity
                key={option.label}
                style={styles.optionRow}
                onPress={() => handleSelect(option)}
                activeOpacity={0.6}>
                <Text
                  style={[
                    styles.optionLabel,
                    isSelected && styles.optionLabelSelected,
                  ]}>
                  {option.label}
                </Text>
                {isSelected && (
                  <Ionicons
                    name="checkmark"
                    size={20}
                    color={colors.primary}
                  />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 34,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    ...typography.bodyBold,
    color: colors.text,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  optionLabel: {
    ...typography.body,
    color: colors.textSecondary,
  },
  optionLabelSelected: {
    color: colors.text,
    fontWeight: '600',
  },
});

export default SortOptions;
