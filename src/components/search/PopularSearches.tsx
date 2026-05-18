import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import {colors, spacing, typography} from '../../theme';

const POPULAR_TERMS = [
  'Lawn',
  'Unstitched',
  'Ready to Wear',
  'Men Stitched',
  'Men Unstitched',
  'Sale',
  'Abaya',
  'Kurta',
  'Luxury Lawn',
  'Fragrances',
];

interface PopularSearchesProps {
  onSelect: (term: string) => void;
}

const PopularSearches: React.FC<PopularSearchesProps> = ({onSelect}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Popular searches</Text>
      <View style={styles.pillRow}>
        {POPULAR_TERMS.map(term => (
          <TouchableOpacity
            key={term}
            style={styles.pill}
            onPress={() => onSelect(term)}
            activeOpacity={0.7}>
            <Text style={styles.pillText}>{term}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: spacing.xl,
  },
  heading: {
    ...typography.bodyBold,
    fontSize: 16,
    color: colors.text,
    marginBottom: spacing.md,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#F5F5F5',
    borderRadius: 20,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  pillText: {
    ...typography.caption,
    fontSize: 13,
    color: colors.text,
  },
});

export default PopularSearches;
