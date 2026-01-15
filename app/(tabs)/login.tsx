import { auth } from '@/firebase/config';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width: screenWidth } = Dimensions.get('window');

interface LoginScreenProps {
  onLoginSuccess?: (user: any) => void;
  showNotification?: (message: string) => void;
}

export default function LoginScreen({ onLoginSuccess, showNotification }: LoginScreenProps) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isNarrow = width < 768;

  const [nim, setNim] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [isNimMode, setIsNimMode] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    if (isNimMode) {
      if (!nim.trim() || !password.trim()) {
        Alert.alert('Error', 'Silakan masukkan NIM dan password');
        return;
      }
    } else {
      if (!email.trim() || !password.trim()) {
        Alert.alert('Error', 'Silakan masukkan email dan password');
        return;
      }
    }

    setLoading(true);
    try {
      // For NIM mode, we'll convert NIM to email format
      const loginEmail = isNimMode ? `${nim}@mahasiswa.ac.id` : email;

      const userCredential = await signInWithEmailAndPassword(auth, loginEmail, password);
      const user = userCredential.user;

      // Save auth state
      const authData = {
        isLoggedIn: true,
        user: {
          uid: user.uid,
          email: user.email,
          name: user.displayName,
          nim: isNimMode ? nim : undefined,
        },
      };

      await AsyncStorage.setItem('USER_AUTH', JSON.stringify(authData));

      if (showNotification) {
        showNotification('Login berhasil!');
      }

      if (onLoginSuccess) {
        onLoginSuccess(authData.user);
      }

      // Navigate to dashboard
      setTimeout(() => {
        router.replace('/(tabs)/dashboard');
      }, 500);
    } catch (error: any) {
      console.error('Login error:', error);
      let errorMessage = 'Login gagal';

      if (error.code === 'auth/user-not-found') {
        errorMessage = 'User tidak ditemukan';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Password salah';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Email tidak valid';
      }

      Alert.alert('Error', errorMessage);
      showNotification?.(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoid}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={[styles.header, isNarrow && styles.headerNarrow]}>
            <TouchableOpacity onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#7C3AED" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Login</Text>
            <View style={{ width: 24 }} />
          </View>

          {/* Logo Section */}
          <View style={styles.logoSection}>
            <View style={styles.logoCircle}>
              <Ionicons name="school" size={56} color="#7C3AED" />
            </View>
            <Text style={styles.appTitle}>Mini-SIAKAD</Text>
            <Text style={styles.appSubtitle}>Akses Akademik Digital</Text>
          </View>

          {/* Login Form */}
          <View style={styles.formContainer}>
            {/* Mode Toggle */}
            <View style={styles.modeToggle}>
              <TouchableOpacity
                style={[styles.modeButton, isNimMode && styles.modeButtonActive]}
                onPress={() => {
                  setIsNimMode(true);
                  setEmail('');
                }}
              >
                <Text
                  style={[
                    styles.modeButtonText,
                    isNimMode && styles.modeButtonTextActive,
                  ]}
                >
                  NIM
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modeButton, !isNimMode && styles.modeButtonActive]}
                onPress={() => {
                  setIsNimMode(false);
                  setNim('');
                }}
              >
                <Text
                  style={[
                    styles.modeButtonText,
                    !isNimMode && styles.modeButtonTextActive,
                  ]}
                >
                  Email
                </Text>
              </TouchableOpacity>
            </View>

            {/* NIM Input */}
            {isNimMode && (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>NIM</Text>
                <View style={styles.inputContainer}>
                  <Ionicons name="id-card" size={20} color="#7C3AED" />
                  <TextInput
                    style={styles.input}
                    placeholder="Masukkan NIM Anda"
                    value={nim}
                    onChangeText={setNim}
                    keyboardType="numeric"
                    editable={!loading}
                  />
                </View>
              </View>
            )}

            {/* Email Input */}
            {!isNimMode && (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Email</Text>
                <View style={styles.inputContainer}>
                  <Ionicons name="mail" size={20} color="#7C3AED" />
                  <TextInput
                    style={styles.input}
                    placeholder="Masukkan email Anda"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    editable={!loading}
                  />
                </View>
              </View>
            )}

            {/* Password Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Password</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="lock-closed" size={20} color="#7C3AED" />
                <TextInput
                  style={styles.input}
                  placeholder="Masukkan password"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  editable={!loading}
                />
                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                  <Ionicons
                    name={showPassword ? 'eye' : 'eye-off'}
                    size={20}
                    color="#7C3AED"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Forgot Password */}
            <TouchableOpacity>
              <Text style={styles.forgotPassword}>Lupa password?</Text>
            </TouchableOpacity>

            {/* Login Button */}
            <TouchableOpacity
              style={[styles.loginButton, loading && styles.loginButtonDisabled]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="log-in" size={20} color="#FFFFFF" />
                  <Text style={styles.loginButtonText}>Masuk</Text>
                </>
              )}
            </TouchableOpacity>

            {/* Register Link */}
            <View style={styles.registerLink}>
              <Text style={styles.registerText}>Belum punya akun? </Text>
              <TouchableOpacity
                onPress={() => router.push({ pathname: '/(tabs)', params: { tab: 'register' } } as any)}
              >
                <Text style={styles.registerLinkText}>Daftar sekarang</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Demo Account Info */}
          <View style={styles.demoBox}>
            <Ionicons name="information-circle" size={20} color="#F59E0B" />
            <View style={styles.demoText}>
              <Text style={styles.demoTitle}>Akun Demo</Text>
              <Text style={styles.demoInfo}>NIM: 232505044 | Password: 12345</Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  keyboardAvoid: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  headerNarrow: {
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#1E293B',
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#F5F3FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  appTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 4,
  },
  appSubtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  formContainer: {
    marginBottom: 32,
  },
  modeToggle: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 4,
    marginBottom: 24,
    gap: 4,
  },
  modeButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  modeButtonActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  modeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  modeButtonTextActive: {
    color: '#7C3AED',
    fontWeight: '700',
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1E293B',
  },
  forgotPassword: {
    fontSize: 14,
    color: '#7C3AED',
    fontWeight: '600',
    textAlign: 'right',
    marginBottom: 24,
  },
  loginButton: {
    flexDirection: 'row',
    backgroundColor: '#7C3AED',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 20,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  loginButtonDisabled: {
    opacity: 0.6,
  },
  loginButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  registerLink: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  registerText: {
    fontSize: 14,
    color: '#6B7280',
  },
  registerLinkText: {
    fontSize: 14,
    color: '#7C3AED',
    fontWeight: '700',
  },
  demoBox: {
    flexDirection: 'row',
    backgroundColor: '#FFFBEB',
    borderWidth: 1,
    borderColor: '#FEE2E2',
    borderRadius: 12,
    padding: 12,
    gap: 12,
    alignItems: 'flex-start',
  },
  demoText: {
    flex: 1,
  },
  demoTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#92400E',
    marginBottom: 2,
  },
  demoInfo: {
    fontSize: 12,
    color: '#B45309',
  },
});
