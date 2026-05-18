import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import NetInfo, {type NetInfoState} from '@react-native-community/netinfo';
import {colors, spacing, typography} from '../../theme';

interface OfflineStateProps {
  onRetry?: () => void;
}

const OfflineState: React.FC<OfflineStateProps> = ({onRetry}) => {
  const handleRetry = () => {
    NetInfo.fetch().then((state: NetInfoState) => {
      if (state.isConnected && onRetry) {
        onRetry();
      }
    });
  };

  return (
    <View style={styles.container}>
      <Ionicons
        name="wifi-outline"
        size={56}
        color={colors.textLight}
      />
      <Text style={styles.title}>You're Offline</Text>
      <Text style={styles.message}>
        It looks like you've lost your internet connection. Please check your
        network settings and try again.
      </Text>
      <TouchableOpacity
        style={styles.retryButton}
        onPress={handleRetry}
        activeOpacity={0.7}>
        <Ionicons name="refresh" size={16} color={colors.black} />
        <Text style={styles.retryText}>Retry</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxxl,
  },
  title: {
    ...typography.h3,
    color: colors.text,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  message: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.lg,
    lineHeight: 20,
  },
  retryButton: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm + 2,
    borderRadius: 8,
    gap: spacing.xs,
  },
  retryText: {
    ...typography.button,
    color: colors.black,
    fontSize: 13,
  },
});

export default OfflineState;
