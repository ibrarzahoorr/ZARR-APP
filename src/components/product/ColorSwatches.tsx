import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {colors, spacing, typography} from '../../theme';

interface ColorSwatchesProps {
  colors: string[];
  selectedColor: string;
  onColorSelect: (color: string) => void;
  label?: string;
}

const ColorSwatches: React.FC<ColorSwatchesProps> = ({
  colors: colorValues,
  selectedColor,
  onColorSelect,
  label,
}) => {
  if (!colorValues || colorValues.length === 0) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        COLOR: <Text style={styles.selectedLabel}>{selectedColor}</Text>
      </Text>
      <View style={styles.swatchRow}>
        {colorValues.map(color => {
          const isSelected = color === selectedColor;
          return (
            <TouchableOpacity
              key={color}
              style={[
                styles.swatch,
                isSelected && styles.swatchSelected,
              ]}
              onPress={() => onColorSelect(color)}
              activeOpacity={0.7}>
              <View
                style={[
                  styles.swatchInner,
                  {backgroundColor: mapColorToHex(color)},
                ]}
              />
              {isSelected && (
                <Ionicons
                  name="checkmark"
                  size={16}
                  color={isLightColor(mapColorToHex(color)) ? colors.black : colors.white}
                  style={styles.checkmark}
                />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

/**
 * Map color name strings to approximate hex values for swatch display.
 * Falls back to gray for unknown colors.
 */
function mapColorToHex(colorName: string): string {
  const map: Record<string, string> = {
    black: '#000000',
    white: '#FFFFFF',
    red: '#FF0000',
    blue: '#0000FF',
    green: '#008000',
    yellow: '#FFFF00',
    pink: '#FFC0CB',
    purple: '#800080',
    orange: '#FFA500',
    brown: '#8B4513',
    grey: '#808080',
    gray: '#808080',
    beige: '#F5F5DC',
    navy: '#000080',
    maroon: '#800000',
    olive: '#808000',
    teal: '#008080',
    coral: '#FF7F50',
    gold: '#FFD700',
    silver: '#C0C0C0',
    cream: '#FFFDD0',
    khaki: '#F0E68C',
    tan: '#D2B48C',
    burgundy: '#800020',
    ivory: '#FFFFF0',
    lavender: '#E6E6FA',
    mint: '#98FF98',
    peach: '#FFCBA4',
    rust: '#B7410E',
    sage: '#BCB88A',
    charcoal: '#36454F',
    camel: '#C19A6B',
    blush: '#DE5D83',
    champagne: '#F7E7CE',
    sky: '#87CEEB',
  };

  const lower = colorName.toLowerCase().trim();
  if (map[lower]) return map[lower];

  // Try partial match
  for (const [key, hex] of Object.entries(map)) {
    if (lower.includes(key) || key.includes(lower)) return hex;
  }

  // If it looks like a hex color already
  if (colorName.startsWith('#')) return colorName;

  return '#CCCCCC';
}

function isLightColor(hex: string): boolean {
  const c = hex.replace('#', '');
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  return r * 0.299 + g * 0.587 + b * 0.114 > 186;
}

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.sm,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  selectedLabel: {
    color: colors.text,
    fontWeight: '400',
  },
  swatchRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  swatch: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 2,
  },
  swatchSelected: {
    borderColor: colors.text,
    borderWidth: 2,
  },
  swatchInner: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  checkmark: {
    position: 'absolute',
  },
});

export default ColorSwatches;
