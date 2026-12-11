import { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { COLORS } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { CloseIcon, UserIcon } from './Icons';

export default function AuthModal({ visible, onClose, initialRole = 'client' }) {
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [role, setRole] = useState(initialRole);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');
    if (!email.trim() || !password) {
      return setError('Email and password are required.');
    }
    if (isRegister && !name.trim()) {
      return setError('Full name is required.');
    }

    setLoading(true);
    try {
      if (isRegister) {
        await register(name, email, password, role);
      } else {
        await login(email, password);
      }
      setName('');
      setPassword('');
      onClose();
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail) => {
    setIsRegister(false);
    setEmail(demoEmail);
    setPassword('password123');
    setError('');
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={s.overlay}
      >
        <View style={s.sheet}>
          <View style={s.header}>
            <View style={s.headerTitleRow}>
              <UserIcon size={20} color={COLORS.espresso} />
              <Text style={s.headerTitle}>
                {isRegister ? 'Create Account' : 'Sign In to Your Account'}
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={s.closeBtn}>
              <CloseIcon size={20} color={COLORS.textDark} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Tabs Sign In / Sign Up */}
            <View style={s.tabs}>
              <TouchableOpacity
                style={[s.tabBtn, !isRegister && s.tabActive]}
                onPress={() => {
                  setIsRegister(false);
                  setError('');
                }}
              >
                <Text style={[s.tabText, !isRegister && s.tabTextActive]}>
                  Sign In
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[s.tabBtn, isRegister && s.tabActive]}
                onPress={() => {
                  setIsRegister(true);
                  setError('');
                }}
              >
                <Text style={[s.tabText, isRegister && s.tabTextActive]}>
                  Sign Up
                </Text>
              </TouchableOpacity>
            </View>

            {error ? (
              <View style={s.errorBox}>
                <Text style={s.errorText}>{error}</Text>
              </View>
            ) : null}

            {/* Role selector on registration */}
            {isRegister && (
              <View style={s.fieldBlock}>
                <Text style={s.label}>Choose your role:</Text>
                <View style={s.roleGrid}>
                  <TouchableOpacity
                    style={[s.roleCard, role === 'client' && s.roleCardSelected]}
                    onPress={() => setRole('client')}
                    activeOpacity={0.85}
                  >
                    <Text style={s.roleIcon}>👤</Text>
                    <Text style={s.roleTitle}>Client Space</Text>
                    <Text style={s.roleDesc}>
                      Add items to cart and place orders
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[s.roleCard, role === 'seller' && s.roleCardSelected]}
                    onPress={() => setRole('seller')}
                    activeOpacity={0.85}
                  >
                    <Text style={s.roleIcon}>🏪</Text>
                    <Text style={s.roleTitle}>Seller Space</Text>
                    <Text style={s.roleDesc}>
                      Add, edit, and delete store products
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {isRegister && (
              <View style={s.fieldBlock}>
                <Text style={s.label}>Full Name</Text>
                <TextInput
                  style={s.input}
                  placeholder="e.g. Amina or Karim"
                  placeholderTextColor={COLORS.textMuted}
                  value={name}
                  onChangeText={setName}
                />
              </View>
            )}

            <View style={s.fieldBlock}>
              <Text style={s.label}>Email Address</Text>
              <TextInput
                style={s.input}
                placeholder="your@email.com"
                placeholderTextColor={COLORS.textMuted}
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <View style={s.fieldBlock}>
              <Text style={s.label}>Password</Text>
              <TextInput
                style={s.input}
                placeholder="Minimum 6 characters"
                placeholderTextColor={COLORS.textMuted}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
            </View>

            <TouchableOpacity
              style={[s.submitBtn, loading && { opacity: 0.7 }]}
              onPress={handleSubmit}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={s.submitText}>
                  {isRegister
                    ? `Create Account (${role === 'seller' ? 'Seller' : 'Client'})`
                    : 'Sign In'}
                </Text>
              )}
            </TouchableOpacity>

            {/* Quick demo test accounts */}
            {!isRegister && (
              <View style={s.demoBox}>
                <Text style={s.demoTitle}>Quick test accounts:</Text>
                <View style={s.demoRow}>
                  <TouchableOpacity
                    style={s.demoChip}
                    onPress={() => fillDemo('amina@client.dz')}
                  >
                    <Text style={s.demoChipText}>👤 Client (Amina)</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={s.demoChip}
                    onPress={() => fillDemo('karim@boutique.dz')}
                  >
                    <Text style={s.demoChipText}>🏪 Seller (Karim)</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(18, 14, 10, 0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.bgMain,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.espresso,
  },
  closeBtn: {
    padding: 6,
    backgroundColor: COLORS.bgSand,
    borderRadius: 999,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgSand,
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: COLORS.white,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  tabTextActive: {
    color: COLORS.espresso,
    fontWeight: '700',
  },
  errorBox: {
    backgroundColor: COLORS.dangerSoft,
    padding: 10,
    borderRadius: 10,
    marginBottom: 12,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 13,
    fontWeight: '500',
  },
  fieldBlock: {
    marginBottom: 14,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textDark,
    marginBottom: 6,
  },
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: COLORS.textDark,
  },
  roleGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  roleCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.borderLight,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  roleCardSelected: {
    borderColor: COLORS.warmGold,
    backgroundColor: COLORS.warmGoldSoft,
  },
  roleIcon: {
    fontSize: 22,
    marginBottom: 4,
  },
  roleTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.espresso,
    marginBottom: 2,
  },
  roleDesc: {
    fontSize: 11,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 14,
  },
  submitBtn: {
    backgroundColor: COLORS.espresso,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  submitText: {
    color: COLORS.white,
    fontSize: 14.5,
    fontWeight: '700',
  },
  demoBox: {
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  demoTitle: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginBottom: 8,
    textAlign: 'center',
  },
  demoRow: {
    flexDirection: 'row',
    gap: 8,
  },
  demoChip: {
    flex: 1,
    backgroundColor: COLORS.bgSand,
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  demoChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.espresso,
  },
});
