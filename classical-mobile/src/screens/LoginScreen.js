import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../theme/colors';
import { BRAND_LOGO } from '../utils/imageMap';
import { useAuth } from '../context/AuthContext';
import { UserIcon } from '../components/Icons';

export default function LoginScreen() {
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [role, setRole] = useState('client');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim() || !password) {
      return setError('Email and password are required.');
    }
    if (isRegister && !name.trim()) {
      return setError('Full name is required.');
    }

    setError('');
    setLoading(true);
    try {
      if (isRegister) {
        await register(name, email, password, role);
      } else {
        await login(email, password);
      }
      // RootNavigator automatically switches to the store once user is authenticated
    } catch (err) {
      setError(err.message || 'Authentication failed');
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
    <SafeAreaView style={s.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={s.screen}
          contentContainerStyle={s.container}
          keyboardShouldPersistTaps="handled"
        >
          <View style={s.logoCard}>
            <Image source={BRAND_LOGO} style={s.logo} resizeMode="contain" />
          </View>
          <Text style={s.title}>L&apos;ÉLÉGANCE</Text>
          <Text style={s.subtitle}>Timeless fashion for men & women</Text>

          <View style={s.card}>
            <View style={s.cardHeader}>
              <UserIcon size={20} color={COLORS.espresso} />
              <Text style={s.cardTitle}>
                {isRegister ? 'Create Account' : 'Sign In to Your Account'}
              </Text>
            </View>

            {/* Sign In / Sign Up Tabs */}
            <View style={s.tabs}>
              <TouchableOpacity
                style={[s.tab, !isRegister && s.tabActive]}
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
                style={[s.tab, isRegister && s.tabActive]}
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

            {/* Role selection on Sign Up */}
            {isRegister && (
              <View style={s.fieldBlock}>
                <Text style={s.label}>Choose your role:</Text>
                <View style={s.roleRow}>
                  <TouchableOpacity
                    style={[s.roleCard, role === 'client' && s.roleSelected]}
                    onPress={() => setRole('client')}
                    activeOpacity={0.85}
                  >
                    <Text style={s.roleIcon}>👤</Text>
                    <Text style={s.roleTitle}>Client</Text>
                    <Text style={s.roleSub}>Cart & Orders</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[s.roleCard, role === 'seller' && s.roleSelected]}
                    onPress={() => setRole('seller')}
                    activeOpacity={0.85}
                  >
                    <Text style={s.roleIcon}>🏪</Text>
                    <Text style={s.roleTitle}>Seller</Text>
                    <Text style={s.roleSub}>Manage Store</Text>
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

            {error ? (
              <View style={s.errorBox}>
                <Text style={s.errorText}>{error}</Text>
              </View>
            ) : null}

            <TouchableOpacity
              style={[s.btn, loading && { opacity: 0.7 }]}
              onPress={handleSubmit}
              disabled={loading}
              activeOpacity={0.85}
            >
              {loading ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={s.btnText}>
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
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bgMain,
  },
  screen: {
    flex: 1,
    backgroundColor: COLORS.bgMain,
  },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  logoCard: {
    alignSelf: 'center',
    width: 72,
    height: 72,
    borderRadius: 18,
    backgroundColor: COLORS.bgSand,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
  },
  logo: {
    width: 52,
    height: 52,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.espresso,
    textAlign: 'center',
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: 22,
    marginTop: 4,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    shadowColor: COLORS.espresso,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  cardTitle: {
    fontSize: 17.5,
    fontWeight: '700',
    color: COLORS.espresso,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.bgSand,
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: COLORS.white,
  },
  tabText: {
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  tabTextActive: {
    color: COLORS.espresso,
    fontWeight: '700',
  },
  fieldBlock: {
    marginBottom: 12,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textDark,
    marginBottom: 6,
  },
  roleRow: {
    flexDirection: 'row',
    gap: 10,
  },
  roleCard: {
    flex: 1,
    backgroundColor: COLORS.bgMain,
    borderWidth: 1.5,
    borderColor: COLORS.borderLight,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
  },
  roleSelected: {
    borderColor: COLORS.warmGold,
    backgroundColor: COLORS.warmGoldSoft,
  },
  roleIcon: {
    fontSize: 20,
    marginBottom: 3,
  },
  roleTitle: {
    fontWeight: '700',
    color: COLORS.espresso,
    fontSize: 13.5,
  },
  roleSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  input: {
    backgroundColor: COLORS.bgMain,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14,
    color: COLORS.textDark,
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
  btn: {
    backgroundColor: COLORS.espresso,
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  btnText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 15,
  },
  demoBox: {
    marginTop: 16,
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
