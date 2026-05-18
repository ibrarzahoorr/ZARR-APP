import React, {useState, useCallback, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Alert,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {colors, typography, spacing} from '../theme';
import {useAuthStore} from '../store/useAuthStore';
import {useWishlistStore} from '../store/useWishlistStore';
import {getCustomer, updateCustomer, deleteAddress} from '../api/services/customerService';
import {
  AccountMenuItem,
  OrderCard,
  AddressCard,
} from '../components/account';
import ProductCard from '../components/common/ProductCard';
import type {Product, CustomerAddress} from '../api/types';
import type {RootStackProps} from '../navigation/types';

type Section = 'menu' | 'orders' | 'addresses' | 'wishlist' | 'details';

const AccountScreen: React.FC = () => {
  const navigation = useNavigation<RootStackProps<'MainTabs'>['navigation']>();
  const user = useAuthStore(state => state.user);
  const accessToken = useAuthStore(state => state.accessToken);
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const isLoading = useAuthStore(state => state.isLoading);
  const orders = useAuthStore(state => state.orders);
  const addresses = useAuthStore(state => state.addresses);
  const logout = useAuthStore(state => state.logout);
  const setOrders = useAuthStore(state => state.setOrders);
  const setAddresses = useAuthStore(state => state.setAddresses);
  const authUpdateUser = useAuthStore(state => state.updateUser);

  const wishlistItems = useWishlistStore(state => state.items);
  const removeFromWishlist = useWishlistStore(state => state.removeItem);

  const [activeSection, setActiveSection] = useState<Section>('menu');
  const [detailLoading, setDetailLoading] = useState(false);
  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editError, setEditError] = useState('');
  const [editSuccess, setEditSuccess] = useState(false);

  const refreshCustomer = useCallback(async () => {
    if (!accessToken) return;
    setDetailLoading(true);
    try {
      const customer = await getCustomer(accessToken);
      if (customer) {
        const newOrders = customer.orders?.edges?.map(e => e.node) || [];
        const newAddresses = customer.addresses?.edges?.map(e => e.node) || [];
        setOrders(newOrders);
        setAddresses(newAddresses);
        authUpdateUser({
          firstName: customer.firstName,
          lastName: customer.lastName,
          email: customer.email,
          phone: customer.phone || undefined,
        });
      }
    } finally {
      setDetailLoading(false);
    }
  }, [accessToken, setOrders, setAddresses, authUpdateUser]);

  useFocusEffect(
    useCallback(() => {
      if (isAuthenticated && accessToken) {
        refreshCustomer();
      }
    }, [isAuthenticated, accessToken, refreshCustomer]),
  );

  useEffect(() => {
    if (user) {
      setEditFirstName(user.firstName || '');
      setEditLastName(user.lastName || '');
      setEditEmail(user.email || '');
      setEditPhone(user.phone || '');
    }
  }, [user]);

  const handleLogout = useCallback(() => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: () => {
          logout();
          setActiveSection('menu');
        },
      },
    ]);
  }, [logout]);

  const handleDeleteAddress = useCallback(
    (id: string) => {
      Alert.alert('Delete Address', 'Are you sure you want to delete this address?', [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (!accessToken) return;
            const success = await deleteAddress(accessToken, id);
            if (success) {
              setAddresses(addresses.filter(a => a.id !== id));
            } else {
              Alert.alert('Error', 'Failed to delete address.');
            }
          },
        },
      ]);
    },
    [accessToken, addresses, setAddresses],
  );

  const handleSaveDetails = useCallback(async () => {
    setEditError('');
    setEditSuccess(false);

    if (!editFirstName.trim() || !editLastName.trim() || !editEmail.trim()) {
      setEditError('First name, last name, and email are required.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(editEmail.trim())) {
      setEditError('Please enter a valid email address.');
      return;
    }

    if (!accessToken) return;
    setDetailLoading(true);
    try {
      const result = await updateCustomer(accessToken, {
        firstName: editFirstName.trim(),
        lastName: editLastName.trim(),
        email: editEmail.trim(),
        phone: editPhone.trim() || undefined,
      });
      if (result) {
        authUpdateUser({
          firstName: result.firstName,
          lastName: result.lastName,
          email: result.email,
          phone: result.phone || undefined,
        });
        setEditSuccess(true);
      } else {
        setEditError('Failed to update profile.');
      }
    } catch {
      setEditError('Something went wrong. Please try again.');
    } finally {
      setDetailLoading(false);
    }
  }, [editFirstName, editLastName, editEmail, editPhone, accessToken, authUpdateUser]);

  const wishlistToProducts = useCallback((): Product[] => {
    return wishlistItems.map(item => {
      const priceAmount = String(item.price);
      return {
        id: item.id,
        title: item.title,
        handle: item.handle,
        description: '',
        descriptionHtml: '',
        vendor: '',
        productType: '',
        tags: [],
        images: {
          edges: item.image
            ? [{node: {url: item.image, altText: null, width: null, height: null}}]
            : [],
        },
        variants: {
          edges: [
            {
              node: {
                id: item.id,
                title: '',
                price: {amount: priceAmount, currencyCode: 'PKR'},
                compareAtPrice: null,
                availableForSale: true,
                selectedOptions: [],
                image: item.image
                  ? {url: item.image, altText: null, width: null, height: null}
                  : null,
                quantityAvailable: null,
              },
            },
          ],
        },
        priceRange: {
          minVariantPrice: {amount: priceAmount, currencyCode: 'PKR'},
          maxVariantPrice: {amount: priceAmount, currencyCode: 'PKR'},
        },
        compareAtPriceRange: {
          minVariantPrice: {amount: priceAmount, currencyCode: 'PKR'},
          maxVariantPrice: {amount: priceAmount, currencyCode: 'PKR'},
        },
        availableForSale: true,
        options: [],
      };
    });
  }, [wishlistItems]);

  const renderBackButton = (label: string) => (
    <TouchableOpacity style={styles.backRow} onPress={() => setActiveSection('menu')}>
      <Ionicons name="arrow-back-outline" size={22} color={colors.text} />
      <Text style={styles.backLabel}>{label}</Text>
    </TouchableOpacity>
  );

  if (!isAuthenticated) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <ScrollView contentContainerStyle={styles.centerContent}>
          <Ionicons name="person-outline" size={64} color={colors.border} />
          <Text style={styles.guestTitle}>Sign In to Your Account</Text>
          <Text style={styles.guestSubtitle}>
            Access your orders, addresses, and wishlist.
          </Text>
          <TouchableOpacity
            style={styles.signInButton}
            onPress={() => navigation.navigate('Login')}
            activeOpacity={0.8}>
            <Text style={styles.signInButtonText}>SIGN IN</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {isLoading || detailLoading ? (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <>
            {activeSection === 'menu' && (
              <View style={styles.section}>
                <Text style={styles.welcomeText}>
                  Hi, {user?.firstName || 'Friend'}!
                </Text>

                <View style={styles.menuCard}>
                  <AccountMenuItem
                    icon="receipt-outline"
                    label="My Orders"
                    onPress={() => setActiveSection('orders')}
                  />
                  <AccountMenuItem
                    icon="location-outline"
                    label="My Addresses"
                    onPress={() => setActiveSection('addresses')}
                  />
                  <AccountMenuItem
                    icon="heart-outline"
                    label="My Wishlist"
                    onPress={() => setActiveSection('wishlist')}
                  />
                  <AccountMenuItem
                    icon="person-outline"
                    label="Account Details"
                    onPress={() => setActiveSection('details')}
                  />
                </View>

                <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
                  <Text style={styles.logoutText}>Log Out</Text>
                </TouchableOpacity>
              </View>
            )}

            {activeSection === 'orders' && (
              <View style={styles.section}>
                {renderBackButton('My Orders')}
                {orders.length === 0 ? (
                  <Text style={styles.emptyText}>You have no orders yet.</Text>
                ) : (
                  orders.map(order => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      onPress={(orderId: string) =>
                        navigation.navigate('OrderDetail', {orderId})
                      }
                    />
                  ))
                )}
              </View>
            )}

            {activeSection === 'addresses' && (
              <View style={styles.section}>
                {renderBackButton('My Addresses')}
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={() => navigation.navigate('AddressForm', {})}
                  activeOpacity={0.8}>
                  <Ionicons name="add-outline" size={20} color={colors.white} />
                  <Text style={styles.addButtonText}>Add New Address</Text>
                </TouchableOpacity>
                {addresses.length === 0 ? (
                  <Text style={styles.emptyText}>No saved addresses.</Text>
                ) : (
                  addresses.map(address => (
                    <AddressCard
                      key={address.id}
                      address={address}
                      onEdit={(addr: CustomerAddress) =>
                        navigation.navigate('AddressForm', {addressId: addr.id})
                      }
                      onDelete={handleDeleteAddress}
                    />
                  ))
                )}
              </View>
            )}

            {activeSection === 'wishlist' && (
              <View style={styles.section}>
                {renderBackButton('My Wishlist')}
                {wishlistItems.length === 0 ? (
                  <Text style={styles.emptyText}>Your wishlist is empty.</Text>
                ) : (
                  <View style={styles.wishlistGrid}>
                    {wishlistToProducts().map((product, index) => (
                      <View key={product.id} style={styles.wishlistItem}>
                        <ProductCard product={product} />
                        <TouchableOpacity
                          style={styles.removeButton}
                          onPress={() => removeFromWishlist(wishlistItems[index].id)}
                          activeOpacity={0.7}>
                          <Ionicons name="close-circle" size={28} color={colors.error} />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            )}

            {activeSection === 'details' && (
              <View style={styles.section}>
                {renderBackButton('Account Details')}
                <View style={styles.formCard}>
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>FIRST NAME</Text>
                    <TextInput
                      style={styles.input}
                      value={editFirstName}
                      onChangeText={setEditFirstName}
                    />
                  </View>
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>LAST NAME</Text>
                    <TextInput
                      style={styles.input}
                      value={editLastName}
                      onChangeText={setEditLastName}
                    />
                  </View>
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>EMAIL</Text>
                    <TextInput
                      style={styles.input}
                      value={editEmail}
                      onChangeText={setEditEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                    />
                  </View>
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>PHONE</Text>
                    <TextInput
                      style={styles.input}
                      value={editPhone}
                      onChangeText={setEditPhone}
                      keyboardType="phone-pad"
                    />
                  </View>

                  {editError ? <Text style={styles.errorText}>{editError}</Text> : null}
                  {editSuccess ? (
                    <Text style={styles.successText}>Profile updated successfully!</Text>
                  ) : null}

                  <TouchableOpacity
                    style={styles.saveButton}
                    onPress={handleSaveDetails}
                    activeOpacity={0.8}>
                    <Text style={styles.saveButtonText}>SAVE CHANGES</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </>
        )}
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
  centerContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  loader: {
    paddingVertical: spacing.xxxl,
    alignItems: 'center',
  },
  section: {
    padding: spacing.md,
  },
  welcomeText: {
    ...typography.h2,
    color: colors.text,
    marginBottom: spacing.lg,
  },
  menuCard: {
    backgroundColor: colors.white,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  backLabel: {
    ...typography.h3,
    color: colors.text,
    marginLeft: spacing.sm,
  },
  emptyText: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.black,
    borderRadius: 8,
    paddingVertical: spacing.md,
    marginBottom: spacing.md,
  },
  addButtonText: {
    ...typography.button,
    color: colors.white,
    marginLeft: spacing.xs,
  },
  wishlistGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  wishlistItem: {
    width: '48%',
    marginBottom: spacing.md,
    position: 'relative',
  },
  removeButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    zIndex: 10,
    backgroundColor: colors.white,
    borderRadius: 14,
  },
  formCard: {
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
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
  successText: {
    ...typography.caption,
    color: colors.success,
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
  saveButtonText: {
    ...typography.button,
    color: colors.white,
  },
  logoutButton: {
    marginTop: spacing.xl,
    alignSelf: 'center',
    paddingVertical: spacing.sm,
  },
  logoutText: {
    ...typography.bodyBold,
    color: colors.error,
  },
  guestTitle: {
    ...typography.h2,
    color: colors.text,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  guestSubtitle: {
    ...typography.body,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
  },
  signInButton: {
    height: 50,
    backgroundColor: colors.black,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xxxl,
  },
  signInButtonText: {
    ...typography.button,
    color: colors.white,
  },
});

export default AccountScreen;
