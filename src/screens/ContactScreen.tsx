import React, {useState} from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Linking,
  Alert,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Header from '../components/common/Header';
import {colors, spacing, typography} from '../theme';

const openWhatsApp = () => {
  Linking.openURL('https://wa.me/923006010300').catch(() => {
    Alert.alert('Error', 'Could not open WhatsApp');
  });
};

const ContactScreen: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = () => {
    if (!name.trim() || !email.trim() || !message.trim()) {
      Alert.alert('Missing Fields', 'Please fill in all fields.');
      return;
    }
    // In a real app, this would send to a backend
    Alert.alert(
      'Message Sent',
      'Thank you for contacting us! We will get back to you shortly.',
    );
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Header showBack title="Contact Us" />
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        {/* Contact Options */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Get In Touch</Text>

          {/* WhatsApp */}
          <TouchableOpacity
            style={styles.contactCard}
            onPress={openWhatsApp}
            activeOpacity={0.7}>
            <View style={[styles.contactIconWrap, {backgroundColor: '#25D366'}]}>
              <Ionicons name="logo-whatsapp" size={24} color={colors.white} />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactTitle}>Chat on WhatsApp</Text>
              <Text style={styles.contactDetail}>+92 300 6010300</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textLight} />
          </TouchableOpacity>

          {/* Email */}
          <TouchableOpacity
            style={styles.contactCard}
            onPress={() =>
              Linking.openURL('mailto:support@zarr.pk').catch(() => {})
            }
            activeOpacity={0.7}>
            <View style={[styles.contactIconWrap, {backgroundColor: colors.primary}]}>
              <Ionicons name="mail-outline" size={24} color={colors.black} />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactTitle}>Email Us</Text>
              <Text style={styles.contactDetail}>support@zarr.pk</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textLight} />
          </TouchableOpacity>

          {/* Support Hours */}
          <View style={styles.contactCard}>
            <View style={[styles.contactIconWrap, {backgroundColor: colors.black}]}>
              <Ionicons name="time-outline" size={24} color={colors.white} />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactTitle}>Support Hours</Text>
              <Text style={styles.contactDetail}>Mon–Sat, 10 AM – 7 PM</Text>
            </View>
          </View>
        </View>

        {/* Contact Form */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Send Us a Message</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>NAME</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor={colors.textLight}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>EMAIL</Text>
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

          <View style={styles.inputGroup}>
            <Text style={styles.label}>MESSAGE</Text>
            <TextInput
              style={[styles.input, styles.messageInput]}
              value={message}
              onChangeText={setMessage}
              placeholder="How can we help?"
              placeholderTextColor={colors.textLight}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />
          </View>

          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            activeOpacity={0.8}>
            <Text style={styles.submitButtonText}>SEND MESSAGE</Text>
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
  scrollView: {
    flex: 1,
  },
  section: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xl,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.md,
  },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: spacing.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  contactIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  contactInfo: {
    flex: 1,
  },
  contactTitle: {
    ...typography.bodyBold,
    color: colors.text,
    fontSize: 14,
  },
  contactDetail: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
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
  messageInput: {
    height: 120,
    paddingTop: spacing.sm + 2,
  },
  submitButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: spacing.md,
    alignItems: 'center',
    marginTop: spacing.sm,
    marginBottom: spacing.xxxl,
  },
  submitButtonText: {
    ...typography.button,
    color: colors.black,
    fontSize: 14,
  },
});

export default ContactScreen;
