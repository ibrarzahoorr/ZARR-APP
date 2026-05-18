import React, {useState, useEffect, useCallback} from 'react';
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
import {colors, typography, spacing} from '../theme';
import {useAuthStore} from '../store/useAuthStore';
import {createAddress, updateAddress} from '../api/services/customerService';
import type {RootStackProps} from '../navigation/types';

const AddressFormScreen: React.FC<RootStackProps<'AddressForm'>> = ({route}) => {
  const navigation = useNavigation<RootStackProps<'AddressForm'>['navigation']>();
  const accessToken = useAuthStore(state => state.accessToken);
  const addresses = useAuthStore(state => state.addresses);
  const setAddresses = useAuthStore(state => state.setAddresses);
  const {addressId} = route.params || {};
  const isEditing = !!addressId;

  const existingAddress = isEditing
    ? addresses.find(a => a.id === addressId)
    : undefined;

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [address1, setAddress1] = useState('');
  const [address2, setAddress2] = useState('');
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('');
  const [country, setCountry] = useState('');
  const [zip, setZip] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (existingAddress) {
      setFirstName(existingAddress.firstName || '');
      setLastName(existingAddress.lastName || '');
      setAddress1(existingAddress.address1 || '');
      setAddress2(existingAddress.address2 || '');
      setCity(existingAddress.city || '');
      setProvince(existingAddress.province || '');
      setCountry(existingAddress.country || '');
      setZip(existingAddress.zip || '');
      setPhone(existingAddress.phone || '');
    }
  }, [existingAddress]);

  const validate = useCallback((): boolean => {
    setError('');
    if (!firstName.trim() || !lastName.trim() || !address1.trim() || !city.trim() || !province.trim() || !country.trim() || !zip.trim()) {
      setError('Please fill in all required fields.');
      return false;
    }
    return true;
  }, [firstName, lastName, address1, city, province, country, zip]);

  const handleSave = useCallback(async () => {
    if (!validate() || !accessToken) return;

    setLoading(true);
    try {
      const addressInput = {
        address1: address1.trim(),
        address2: address2.trim() || undefined,
        city: city.trim(),
        province: province.trim(),
        country: country.trim(),
        zip: zip.trim(),
        phone: phone.trim() || undefined,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      };

      let result;
      if (isEditing && addressId) {
        result = await updateAddress(accessToken, addressId, addressInput);
      } else {
        result = await createAddress(accessToken, addressInput);
      }

      if (result) {
        if (isEditing) {
          setAddresses(addresses.map(a => (a.id === result.id ? result : a)));
        } else {
          setAddresses([...addresses, result]);
        }
        navigation.goBack();
      } else {
        setError('Failed to save address. Please try again.');
      }
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [
    validate,
    accessToken,
    address1,
    address2,
    city,
    province,
    country,
    zip,
    phone,
    firstName,
    lastName,
    isEditing,
    addressId,
    addresses,
    setAddresses,
    navigation,
  ]);

  const renderInput = (
    label: string,
    value: string,
    onChange: (text: string) => void,
    options?: {required?: boolean; keyboardType?: 'default' | 'phone-pad'; autoCapitalize?: 'none' | 'words'},
  ) => (
    <View style={styles.inputGroup}>
      <Text style={styles.label}>
        {label}
        {options?.required ? '*' : ''}
      </Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChange}
        keyboardType={options?.keyboardType || 'default'}
        autoCapitalize={options?.autoCapitalize || 'none'}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled">
        <View style={styles.content}>
          <Text style={styles.heading}>
            {isEditing ? 'Edit Address' : 'Add New Address'}
          </Text>

          {renderInput('First Name', firstName, setFirstName, {required: true, autoCapitalize: 'words'})}
          {renderInput('Last Name', lastName, setLastName, {required: true, autoCapitalize: 'words'})}
          {renderInput('Address 1', address1, setAddress1, {required: true})}
          {renderInput('Address 2', address2, setAddress2)}
          {renderInput('City', city, setCity, {required: true})}
          {renderInput('Province/State', province, setProvince, {required: true})}
          {renderInput('Country', country, setCountry, {required: true})}
          {renderInput('Zip/Postal Code', zip, setZip, {required: true})}
          {renderInput('Phone', phone, setPhone, {keyboardType: 'phone-pad'})}

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <TouchableOpacity
            style={[styles.saveButton, loading && styles.saveButtonDisabled]}
            onPress={handleSave}
            disabled={loading}
            activeOpacity={0.8}>
            {loading ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.saveButtonText}>SAVE ADDRESS</Text>
            )}
          </TouchableOpacity>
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
  heading: {
    ...typography.h1,
    color: colors.text,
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
  errorText: {
    ...typography.caption,
    color: colors.error,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  saveButton: {
    height: 50,
    backgroundColor: colors.black,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.7,
  },
  saveButtonText: {
    ...typography.button,
    color: colors.white,
  },
});

export default AddressFormScreen;
