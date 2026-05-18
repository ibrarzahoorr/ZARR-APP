import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Pressable,
  ScrollView,
  TextInput,
  FlatList,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {colors, spacing, typography} from '../../theme';
import type {Filter, FilterValue} from '../../api/types';

export interface ActiveFilter {
  [filterId: string]: string[]; // filterId -> array of selected value ids
}

interface FilterDrawerProps {
  visible: boolean;
  onClose: () => void;
  filters: Filter[];
  activeFilters: ActiveFilter;
  onApply: (filters: ActiveFilter) => void;
  priceRange?: {min: string; max: string};
  onPriceRangeChange?: (range: {min: string; max: string}) => void;
}

const FilterSection: React.FC<{
  filter: Filter;
  selectedValues: string[];
  onToggle: (valueId: string) => void;
}> = ({filter, selectedValues, onToggle}) => {
  const [expanded, setExpanded] = useState(true);

  const isColorFilter =
    filter.type === 'COLOR' || filter.label.toLowerCase() === 'color';

  return (
    <View style={styles.section}>
      <TouchableOpacity
        style={styles.sectionHeader}
        onPress={() => setExpanded(!expanded)}
        activeOpacity={0.7}>
        <Text style={styles.sectionTitle}>{filter.label}</Text>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={colors.textSecondary}
        />
      </TouchableOpacity>
      {expanded && (
        <View style={styles.sectionContent}>
          {isColorFilter ? (
            <View style={styles.colorSwatchRow}>
              {filter.values.map(value => {
                const isSelected = selectedValues.includes(value.id);
                return (
                  <TouchableOpacity
                    key={value.id}
                    style={[
                      styles.colorSwatch,
                      {backgroundColor: value.label.toLowerCase()},
                      isSelected && styles.colorSwatchSelected,
                    ]}
                    onPress={() => onToggle(value.id)}
                    activeOpacity={0.7}>
                    {isSelected && (
                      <Ionicons
                        name="checkmark"
                        size={14}
                        color={colors.white}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : (
            filter.values.map(value => {
              const isSelected = selectedValues.includes(value.id);
              return (
                <TouchableOpacity
                  key={value.id}
                  style={styles.checkboxRow}
                  onPress={() => onToggle(value.id)}
                  activeOpacity={0.6}>
                  <View
                    style={[
                      styles.checkbox,
                      isSelected && styles.checkboxChecked,
                    ]}>
                    {isSelected && (
                      <Ionicons
                        name="checkmark"
                        size={14}
                        color={colors.white}
                      />
                    )}
                  </View>
                  <Text
                    style={[
                      styles.checkboxLabel,
                      isSelected && styles.checkboxLabelChecked,
                    ]}>
                    {value.label}
                  </Text>
                  <Text style={styles.checkboxCount}>({value.count})</Text>
                </TouchableOpacity>
              );
            })
          )}
        </View>
      )}
    </View>
  );
};

const FilterDrawer: React.FC<FilterDrawerProps> = ({
  visible,
  onClose,
  filters,
  activeFilters,
  onApply,
  priceRange,
  onPriceRangeChange,
}) => {
  const [localFilters, setLocalFilters] = useState<ActiveFilter>(activeFilters);
  const [localPriceRange, setLocalPriceRange] = useState<{
    min: string;
    max: string;
  }>(priceRange || {min: '', max: ''});

  // Reset local state when modal opens
  React.useEffect(() => {
    if (visible) {
      setLocalFilters(activeFilters);
      setLocalPriceRange(priceRange || {min: '', max: ''});
    }
  }, [visible]);

  const toggleValue = (filterId: string, valueId: string) => {
    setLocalFilters(prev => {
      const current = prev[filterId] || [];
      const updated = current.includes(valueId)
        ? current.filter(id => id !== valueId)
        : [...current, valueId];
      return {...prev, [filterId]: updated};
    });
  };

  const clearAll = () => {
    setLocalFilters({});
    setLocalPriceRange({min: '', max: ''});
  };

  const handleApply = () => {
    if (onPriceRangeChange) {
      onPriceRangeChange(localPriceRange);
    }
    onApply(localFilters);
    onClose();
  };

  const activeCount = Object.values(localFilters).reduce(
    (sum, arr) => sum + arr.length,
    0,
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.drawerContainer} onPress={e => e.stopPropagation()}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Filters</Text>
            <TouchableOpacity onPress={clearAll}>
              <Text style={styles.clearAllText}>Clear All</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onClose}
              hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
              <Ionicons name="close" size={24} color={colors.text} />
            </TouchableOpacity>
          </View>

          {/* Filter Sections */}
          <ScrollView
            style={styles.scrollContent}
            showsVerticalScrollIndicator={false}>
            {/* Price Range Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Price Range</Text>
              <View style={styles.priceRow}>
                <View style={styles.priceInputContainer}>
                  <Text style={styles.priceLabel}>Min</Text>
                  <TextInput
                    style={styles.priceInput}
                    value={localPriceRange.min}
                    onChangeText={text =>
                      setLocalPriceRange(prev => ({...prev, min: text}))
                    }
                    keyboardType="numeric"
                    placeholder="0"
                    placeholderTextColor={colors.textLight}
                  />
                </View>
                <Text style={styles.priceSeparator}>—</Text>
                <View style={styles.priceInputContainer}>
                  <Text style={styles.priceLabel}>Max</Text>
                  <TextInput
                    style={styles.priceInput}
                    value={localPriceRange.max}
                    onChangeText={text =>
                      setLocalPriceRange(prev => ({...prev, max: text}))
                    }
                    keyboardType="numeric"
                    placeholder="99999"
                    placeholderTextColor={colors.textLight}
                  />
                </View>
              </View>
            </View>

            {/* Availability Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Availability</Text>
              <TouchableOpacity
                style={styles.checkboxRow}
                onPress={() => toggleValue('availability', 'in_stock')}
                activeOpacity={0.6}>
                <View
                  style={[
                    styles.checkbox,
                    (localFilters['availability'] || []).includes('in_stock') &&
                      styles.checkboxChecked,
                  ]}>
                  {(localFilters['availability'] || []).includes('in_stock') && (
                    <Ionicons name="checkmark" size={14} color={colors.white} />
                  )}
                </View>
                <Text style={styles.checkboxLabel}>In Stock</Text>
              </TouchableOpacity>
            </View>

            {/* Dynamic filter sections from API */}
            {filters.map(filter => (
              <FilterSection
                key={filter.id}
                filter={filter}
                selectedValues={localFilters[filter.id] || []}
                onToggle={(valueId: string) => toggleValue(filter.id, valueId)}
              />
            ))}
          </ScrollView>

          {/* Apply Button */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.applyButton}
              onPress={handleApply}
              activeOpacity={0.8}>
              <Text style={styles.applyButtonText}>
                Apply Filters{activeCount > 0 ? ` (${activeCount})` : ''}
              </Text>
            </TouchableOpacity>
          </View>
        </Pressable>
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
  drawerContainer: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '85%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    ...typography.bodyBold,
    color: colors.text,
    flex: 1,
    fontSize: 18,
  },
  clearAllText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
    marginRight: spacing.md,
  },
  scrollContent: {
    paddingHorizontal: spacing.md,
  },
  section: {
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    ...typography.bodyBold,
    color: colors.text,
    marginBottom: spacing.sm,
  },
  sectionContent: {
    marginTop: spacing.xs,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.sm,
  },
  checkboxChecked: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkboxLabel: {
    ...typography.body,
    color: colors.textSecondary,
    flex: 1,
  },
  checkboxLabelChecked: {
    color: colors.text,
    fontWeight: '500',
  },
  checkboxCount: {
    ...typography.caption,
    color: colors.textLight,
  },
  colorSwatchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  colorSwatch: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorSwatchSelected: {
    borderColor: colors.text,
    borderWidth: 3,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  priceInputContainer: {
    flex: 1,
  },
  priceLabel: {
    ...typography.caption,
    color: colors.textLight,
    marginBottom: 4,
  },
  priceInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    ...typography.body,
    color: colors.text,
  },
  priceSeparator: {
    ...typography.body,
    color: colors.textLight,
    marginTop: 16,
  },
  footer: {
    padding: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  applyButton: {
    backgroundColor: colors.black,
    paddingVertical: spacing.md,
    borderRadius: 8,
    alignItems: 'center',
  },
  applyButtonText: {
    ...typography.button,
    color: colors.white,
    fontSize: 14,
  },
});

export default FilterDrawer;
