import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Header from '../components/common/Header';
import {colors, spacing, typography} from '../theme';

interface TrackingStep {
  label: string;
  date: string;
  completed: boolean;
}

const TrackOrderScreen: React.FC = () => {
  const [orderNumber, setOrderNumber] = useState('');
  const [email, setEmail] = useState('');
  const [trackingResult, setTrackingResult] = useState<TrackingStep[] | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(false);

  const handleTrack = () => {
    if (!orderNumber.trim() || !email.trim()) {
      Alert.alert('Missing Fields', 'Please enter both order number and email.');
      return;
    }

    setIsLoading(true);

    // Simulate a tracking API call
    setTimeout(() => {
      setTrackingResult([
        {label: 'Order Placed', date: 'May 10, 2026', completed: true},
        {label: 'Order Confirmed', date: 'May 10, 2026', completed: true},
        {label: 'Processing', date: 'May 11, 2026', completed: true},
        {label: 'Shipped', date: 'May 12, 2026', completed: true},
        {label: 'Out for Delivery', date: 'May 14, 2026', completed: false},
        {label: 'Delivered', date: '', completed: false},
      ]);
      setIsLoading(false);
    }, 1000);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header showBack title="Track Order" />

      <View style={styles.content}>
        <Text style={styles.description}>
          Enter your order number and the email address used when placing the
          order to view your order status.
        </Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>ORDER NUMBER</Text>
          <TextInput
            style={styles.input}
            value={orderNumber}
            onChangeText={setOrderNumber}
            placeholder="e.g. ZARR-12345"
            placeholderTextColor={colors.textLight}
            autoCapitalize="characters"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>EMAIL ADDRESS</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="your@email.com"
            placeholderTextColor={colors.textLight}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <TouchableOpacity
          style={styles.trackButton}
          onPress={handleTrack}
          activeOpacity={0.8}
          disabled={isLoading}>
          <Text style={styles.trackButtonText}>
            {isLoading ? 'TRACKING...' : 'TRACK ORDER'}
          </Text>
        </TouchableOpacity>

        {trackingResult && (
          <View style={styles.trackingContainer}>
            <Text style={styles.trackingTitle}>Order Status</Text>
            {trackingResult.map((step, index) => (
              <View key={step.label} style={styles.stepRow}>
                <View style={styles.stepIndicator}>
                  <View
                    style={[
                      styles.stepDot,
                      step.completed && styles.stepDotCompleted,
                    ]}
                  />
                  {index < trackingResult.length - 1 && (
                    <View
                      style={[
                        styles.stepLine,
                        step.completed && styles.stepLineCompleted,
                      ]}
                    />
                  )}
                </View>
                <View style={styles.stepInfo}>
                  <Text
                    style={[
                      styles.stepLabel,
                      step.completed && styles.stepLabelCompleted,
                    ]}>
                    {step.label}
                  </Text>
                  {step.date ? (
                    <Text style={styles.stepDate}>{step.date}</Text>
                  ) : null}
                </View>
                {step.completed && (
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={colors.success}
                  />
                )}
              </View>
            ))}
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xl,
  },
  description: {
    ...typography.body,
    color: colors.textSecondary,
    lineHeight: 22,
    marginBottom: spacing.lg,
  },
  inputGroup: {
    marginBottom: spacing.md,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    fontWeight: '600',
    marginBottom: spacing.xs,
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    ...typography.body,
    color: colors.text,
  },
  trackButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
  trackButtonText: {
    ...typography.button,
    color: colors.black,
    fontSize: 14,
  },
  trackingContainer: {
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  trackingTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.md,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 50,
  },
  stepIndicator: {
    width: 24,
    alignItems: 'center',
    marginRight: spacing.md,
  },
  stepDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.backgroundSecondary,
  },
  stepDotCompleted: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  stepLine: {
    width: 2,
    height: 24,
    backgroundColor: colors.border,
  },
  stepLineCompleted: {
    backgroundColor: colors.primary,
  },
  stepInfo: {
    flex: 1,
  },
  stepLabel: {
    ...typography.body,
    color: colors.textSecondary,
  },
  stepLabelCompleted: {
    color: colors.text,
    fontWeight: '500',
  },
  stepDate: {
    ...typography.caption,
    color: colors.textLight,
    marginTop: 2,
  },
});

export default TrackOrderScreen;
