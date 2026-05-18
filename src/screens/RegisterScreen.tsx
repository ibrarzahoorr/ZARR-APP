import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {colors, typography, spacing} from '../theme';
import {useAuthStore} from '../store/useAuthStore';
import {register, login, getCustomer} from '../api/services/customerService';
import type {RootStackProps} from '../navigation/types';

const RegisterScreen: React.FC = () => {
  const navigation = useNavigation<RootStackProps<'Register'>['navigation']>();
  const authLogin = useAuthStore(state => state.login);
  const setOrders = useAuthStore(state => state.setOrders);
  const setAddresses = useAuthStore(state => state.setAddresses);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = useCallback((): boolean => {
    setError('');

    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      setError('All fields are required.');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('Please enter a valid email address.');
      return false;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return false;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return false;
    }

    return true;
  }, [firstName, lastName, email, password, confirmPassword]);

  const handleRegister = useCallback(async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      const customer = await register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password,
      });

      if (!customer) {
        setError('Registration failed. Email may already be in use.');
        return;
      }

      const tokenData = await login({email: email.trim(), password});
      if (!tokenData) {
        setError('Account created but auto-login failed. Please log in manually.');
        return;
      }

      const customerData = await getCustomer(tokenData.accessToken);
      if (!customerData) {
        setError('Account created but failed to load profile. Please log in manually.');
        return;
      }

      authLogin(
        {
          id: customerData.id,
          email: customerData.email,
          firstName: customerData.firstName,
          lastName: customerData.lastName,
          phone: customerData.phone || undefined,
        },
        tokenData.accessToken,
      );

      const orders = customerData.orders?.edges?.map(e => e.node) || [];
      const addresses = customerData.addresses?.edges?.map(e => e.node) || [];
      setOrders(orders);
      setAddresses(addresses);

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (navigation as any).navigate('MainTabs', {screen: 'Account'});
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [firstName, lastName, email, password, confirmPassword, validate, authLogin, setOrders, setAddresses, navigation]);

  const renderInput = (
    label: string,
    value: string,
    onChange: (text: string) => void,
    options?: {
      secure?: boolean;
      showToggle?: boolean;
      showValue?: boolean;
      onToggle?: () => void;
      keyboardType?: 'email-address' | 'default';
      autoCapitalize?: 'none' | 'words';
    },
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>{label}</Text>
      {options?.showToggle ? (
        <View style={styles.passwordContainer}>
          <TextInput
            style={styles.passwordInput}
            placeholder={`Enter ${label.toLowerCase()}`}
            placeholderTextColor={colors.textLight}
            secureTextEntry={!options.showValue}
            autoCapitalize={options.autoCapitalize || 'none'}
            keyboardType={options.keyboardType || 'default'}
            value={value}
            onChangeText={onChange}
          />
          <TouchableOpacity style={styles.eyeButton} onPress={options.onToggle}>
            <Ionicons
              name={options.showValue ? 'eye-off-outline' : 'eye-outline'}
              size={22}
              color={colors.textLight}
            />
          </TouchableOpacity>
        </View>
      ) : (
        <TextInput
          style={styles.input}
          placeholder={`Enter ${label.toLowerCase()}`}
          placeholderTextColor={colors.textLight}
          autoCapitalize={options?.autoCapitalize || 'none'}
          keyboardType={options?.keyboardType || 'default'}
          value={value}
          onChangeText={onChange}
        />
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled">
        <View style={styles.content}>
          <Text style={styles.logo}>ZARR</Text>
          <Text style={styles.heading}>Create Account</Text>

          {renderInput('FIRST NAME*', firstName, setFirstName, {autoCapitalize: 'words'})}
          {renderInput('LAST NAME*', lastName, setLastName, {autoCapitalize: 'words'})}
          {renderInput('EMAIL*', email, setEmail, {keyboardType: 'email-address'})}
          {renderInput('PASSWORD*', password, setPassword, {
            secure: true,
            showToggle: true,
            showValue: showPassword,
            onToggle: () => setShowPassword(v => !v),
          })}
          {renderInput('CONFIRM PASSWORD*', confirmPassword, setConfirmPassword, {
            secure: true,
            showToggle: true,
            showValue: showConfirmPassword,
            onToggle: () => setShowConfirmPassword(v => !v),
          })}

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleRegister}
            disabled={loading}
            activeOpacity={0.8}>
            {loading ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.buttonText}>CREATE ACCOUNT</Text>
            )}
          </TouchableOpacity>

          <View style={styles.loginRow}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLink}>LOGIN</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    padding: spacing.lg,
  },
  logo: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.primary,
    letterSpacing: 6,
    textAlign: 'center',
    marginBottom: spacing.xl,
    textTransform: 'uppercase',
  },
  heading: {
    ...typography.h1,
    color: colors.text,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  inputGroup: {
    marginBottom: spacing.md,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    fontWeight: '500',
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: spacing.md,
    fontSize: 14,
    color: colors.text,
    backgroundColor: colors.white,
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
  },
  passwordInput: {
    flex: 1,
    fontSize: 14,
    color: colors.text,
  },
  eyeButton: {
    padding: spacing.xs,
  },
  errorText: {
    ...typography.caption,
    color: colors.error,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  button: {
    height: 50,
    backgroundColor: colors.black,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    ...typography.button,
    color: colors.white,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.lg,
  },
  loginText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  loginLink: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
});

export default RegisterScreen;
