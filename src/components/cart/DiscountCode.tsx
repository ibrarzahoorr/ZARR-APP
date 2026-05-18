import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {colors, spacing, typography} from '../../theme';

interface DiscountCodeProps {
  appliedCodes: string[];
  onApply: (code: string) => Promise<void>;
  onRemove: () => Promise<void>;
}

const DiscountCode: React.FC<DiscountCodeProps> = ({
  appliedCodes,
  onApply,
  onRemove,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [code, setCode] = useState('');
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasAppliedCode = appliedCodes.length > 0;

  const handleApply = async () => {
    const trimmed = code.trim();
    if (!trimmed) return;

    setApplying(true);
    setError(null);
    try {
      await onApply(trimmed);
      setCode('');
    } catch (err) {
      setError('Invalid promo code. Please try again.');
    } finally {
      setApplying(false);
    }
  };

  const handleRemove = async () => {
    setApplying(true);
    try {
      await onRemove();
    } finally {
      setApplying(false);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.header}
        onPress={() => setExpanded(!expanded)}
        activeOpacity={0.7}>
        <View style={styles.headerLeft}>
          <Ionicons
            name="pricetag-outline"
            size={16}
            color={colors.text}
          />
          <Text style={styles.headerTitle}>
            {hasAppliedCode ? `Promo code applied` : 'Have a promo code?'}
          </Text>
        </View>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={colors.textSecondary}
        />
      </TouchableOpacity>

      {(expanded || hasAppliedCode) && (
        <View style={styles.body}>
          {hasAppliedCode ? (
            <View style={styles.appliedRow}>
              <View style={styles.appliedCode}>
                <Ionicons
                  name="checkmark-circle"
                  size={16}
                  color={colors.success}
                />
                <Text style={styles.appliedText}>{appliedCodes[0]}</Text>
              </View>
              <TouchableOpacity
                onPress={handleRemove}
                disabled={applying}
                activeOpacity={0.7}>
                {applying ? (
                  <ActivityIndicator size="small" color={colors.sale} />
                ) : (
                  <Ionicons
                    name="close-circle"
                    size={20}
                    color={colors.textSecondary}
                  />
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.inputRow}>
              <TextInput
                style={styles.input}
                value={code}
                onChangeText={text => {
                  setCode(text.toUpperCase());
                  setError(null);
                }}
                placeholder="Promo code"
                placeholderTextColor={colors.textLight}
                autoCapitalize="characters"
                autoCorrect={false}
                editable={!applying}
                returnKeyType="done"
              />
              <TouchableOpacity
                style={[
                  styles.applyButton,
                  !code.trim() && styles.applyButtonDisabled,
                ]}
                onPress={handleApply}
                disabled={!code.trim() || applying}
                activeOpacity={0.7}>
                {applying ? (
                  <ActivityIndicator size="small" color={colors.white} />
                ) : (
                  <Text style={styles.applyButtonText}>Apply</Text>
                )}
              </TouchableOpacity>
            </View>
          )}
          {error && <Text style={styles.errorText}>{error}</Text>}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerTitle: {
    ...typography.body,
    color: colors.text,
    fontWeight: '500',
  },
  body: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  appliedRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.backgroundSecondary,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: 6,
  },
  appliedCode: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  appliedText: {
    ...typography.body,
    fontWeight: '600',
    color: colors.text,
  },
  inputRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    paddingHorizontal: spacing.md,
    ...typography.body,
    color: colors.text,
  },
  applyButton: {
    backgroundColor: colors.black,
    borderRadius: 6,
    paddingHorizontal: spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
    height: 44,
  },
  applyButtonDisabled: {
    backgroundColor: colors.textLight,
  },
  applyButtonText: {
    ...typography.body,
    fontWeight: '700',
    color: colors.white,
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
    marginTop: spacing.xs,
  },
});

export default DiscountCode;
