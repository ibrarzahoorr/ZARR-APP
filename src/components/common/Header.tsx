import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import {useNavigation, CommonActions} from '@react-navigation/native';
import {DrawerActions} from '@react-navigation/routers';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {colors, spacing} from '../../theme';
import {useCartStore} from '../../store/useCartStore';

interface HeaderProps {
  showBack?: boolean;
  title?: string;
  onBackPress?: () => void;
}

const Header: React.FC<HeaderProps> = ({showBack = false, title, onBackPress}) => {
  const navigation = useNavigation();
  const cartItemCount = useCartStore(state => state.getTotalItems());

  const openDrawer = () => {
    navigation.dispatch(DrawerActions.openDrawer());
  };

  const goBack = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      navigation.goBack();
    }
  };

  return (
    <View style={styles.container}>
      {/* Left */}
      <View style={styles.leftSection}>
        {showBack ? (
          <TouchableOpacity onPress={goBack} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <Ionicons name="arrow-back-outline" size={24} color={colors.text} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={openDrawer} hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}>
            <Ionicons name="menu-outline" size={26} color={colors.text} />
          </TouchableOpacity>
        )}
      </View>

      {/* Center */}
      <View style={styles.centerSection}>
        {title ? (
          <Text style={styles.titleText} numberOfLines={1}>
            {title}
          </Text>
        ) : (
          <Text style={styles.logoText}>ZARR</Text>
        )}
      </View>

      {/* Right */}
      <View style={styles.rightSection}>
        <TouchableOpacity
          onPress={() => navigation.dispatch(CommonActions.navigate({name: 'MainTabs', params: {screen: 'Account'}}))}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
          style={styles.iconButton}>
          <Ionicons name="person-outline" size={24} color={colors.text} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.dispatch(CommonActions.navigate({name: 'MainTabs', params: {screen: 'Cart'}}))}
          hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
          style={styles.iconButton}>
          <Ionicons name="cart-outline" size={24} color={colors.text} />
          {cartItemCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                {cartItemCount > 99 ? '99+' : cartItemCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 56,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingHorizontal: spacing.md,
  } as ViewStyle,
  leftSection: {
    flex: 1,
    alignItems: 'flex-start' as const,
  } as ViewStyle,
  centerSection: {
    flex: 2,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
  } as ViewStyle,
  rightSection: {
    flex: 1,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'flex-end' as const,
  } as ViewStyle,
  logoText: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: colors.primary,
    letterSpacing: 4,
    textTransform: 'uppercase' as const,
  } as TextStyle,
  titleText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: colors.text,
  } as TextStyle,
  iconButton: {
    marginLeft: spacing.md,
    position: 'relative' as const,
  } as ViewStyle,
  badge: {
    position: 'absolute' as const,
    top: -6,
    right: -10,
    backgroundColor: colors.sale,
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    paddingHorizontal: 4,
  } as ViewStyle,
  badgeText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: '700' as const,
  } as TextStyle,
});

export default Header;
