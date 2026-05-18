import React, {useState} from 'react';
import {View, Text, TouchableOpacity, StyleSheet, LayoutAnimation} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {colors, spacing, typography} from '../../theme';

interface AccordionSection {
  title: string;
  content: string;
}

interface ProductAccordionProps {
  sections: AccordionSection[];
}

const ProductAccordion: React.FC<ProductAccordionProps> = ({sections}) => {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  const toggleSection = (index: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedIndex(prev => (prev === index ? null : index));
  };

  if (!sections || sections.length === 0) return null;

  return (
    <View style={styles.container}>
      {sections.map((section, index) => {
        const isExpanded = expandedIndex === index;
        return (
          <View key={section.title} style={styles.section}>
            <TouchableOpacity
              style={styles.header}
              onPress={() => toggleSection(index)}
              activeOpacity={0.7}>
              <Text style={styles.headerTitle}>{section.title}</Text>
              <Ionicons
                name={isExpanded ? 'chevron-up' : 'chevron-down'}
                size={20}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
            {isExpanded && (
              <View style={styles.content}>
                <Text style={styles.contentText}>{section.content}</Text>
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: spacing.md,
  },
  section: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  headerTitle: {
    ...typography.bodyBold,
    color: colors.text,
  },
  content: {
    paddingBottom: spacing.md,
  },
  contentText: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 22,
  },
});

export default ProductAccordion;
