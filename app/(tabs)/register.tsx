import { auth } from '@/firebase/config';
import { saveUserProfile } from '@/services/authService';
import { createUserDoc } from '@/services/userService';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword, fetchSignInMethodsForEmail } from 'firebase/auth';
import React, { useState } from 'react';
import {
    Alert,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

interface RegisterScreenProps {
  onRegisterSuccess?: (user: any) => void;
}

export default function RegisterScreen({ onRegisterSuccess }: RegisterScreenProps) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    nama: '',
    nim: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleRegister = async () => {
    // Validasi form
    if (!formData.nama || !formData.nim || !formData.email || !formData.password) {
      Alert.alert('Error', 'Semua field harus diisi!');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      Alert.alert('Error', 'Password dan Konfirmasi Password tidak cocok!');
      return;
    }

    if (formData.password.length < 6) {
      Alert.alert('Error', 'Password harus minimal 6 karakter!');
      return;
    }

    setLoading(true);

    try {
      // Pre-check apakah email sudah terdaftar
      try {
        const methods = await fetchSignInMethodsForEmail(auth, formData.email);
        if (methods && methods.length > 0) {
          Alert.alert('Error', 'Email sudah terdaftar. Silakan login atau gunakan email lain.');
          setLoading(false);
          return;
        }
      } catch (e) {
        console.warn('fetchSignInMethodsForEmail failed (continuing):', e);
      }

      // Create user dengan Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );
      const user = userCredential.user;

      // Simpan data user ke Firestore
      try {
        await saveUserProfile({ nim: formData.nim, email: formData.email, name: formData.nama });
      } catch (e) {
        console.warn('saveUserProfile failed:', e);
      }
      try {
        const docId = user?.uid || formData.email;
        await createUserDoc(docId, {
          nim: formData.nim,
          name: formData.nama,
          email: formData.email,
          phone: '+6281234567890',
          khs: null,
          transkrip: null,
          jadwal: null,
        });
      } catch (e) {
        console.warn('createUserDoc failed:', e);
      }

      // Setelah register, arahkan ke halaman login
      Alert.alert(
        'Registrasi Berhasil!',
        `Akun ${formData.nama} berhasil dibuat! Silakan login untuk melanjutkan.`,
        [
          {
            text: 'OK',
            onPress: () => router.replace('/(tabs)/login')
          }
        ]
      );

      // Reset form
      setFormData({
        nama: '',
        nim: '',
        email: '',
        password: '',
        confirmPassword: ''
      });

    } catch (error: any) {
      console.error('Error registrasi:', error);
      if (error.code === 'auth/email-already-in-use') {
        Alert.alert('Error', 'Email sudah terdaftar!');
      } else if (error.code === 'auth/invalid-email') {
        Alert.alert('Error', 'Format email tidak valid!');
      } else if (error.code === 'auth/weak-password') {
        Alert.alert('Error', 'Password terlalu lemah!');
      } else {
        Alert.alert('Error', 'Terjadi kesalahan saat registrasi');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Header dengan Icon */}
        <View style={styles.headerSection}>
          <View style={styles.headerContent}>
            <View style={styles.headerIconContainer}>
              <Ionicons name="school" size={40} color="#FFFFFF" />
            </View>
            <Text style={styles.headerTitle}>Bergabung dengan Mini-SIAKAD</Text>
            <Text style={styles.headerSubtitle}>
              Buat akun Anda dan mulai pantau perkembangan akademik dengan mudah
            </Text>
          </View>
        </View>

        {/* Form Section */}
        <View style={styles.formSection}>
          <View style={styles.formContainer}>
            <View style={styles.formCard}>
              
              {/* Form Header dengan Progress Steps */}
              <View style={styles.formHeader}>
                <View style={styles.progressSteps}>
                  <View style={styles.stepActive}>
                    <Text style={styles.stepNumber}>1</Text>
                  </View>
                  <View style={styles.stepLine} />
                  <View style={styles.stepInactive}>
                    <Text style={styles.stepNumber}>2</Text>
                  </View>
                  <View style={styles.stepLine} />
                  <View style={styles.stepInactive}>
                    <Text style={styles.stepNumber}>3</Text>
                  </View>
                </View>
                <Text style={styles.formTitle}>Data Diri Mahasiswa</Text>
                <Text style={styles.formDescription}>
                  Lengkapi informasi berikut untuk membuat akun baru
                </Text>
              </View>

              {/* Form Fields dengan Icon */}
              <View style={styles.form}>
                
                {/* Nama */}
                <View style={styles.inputGroup}>
                  <View style={styles.labelContainer}>
                    <Ionicons name="person" size={20} color="#7C3AED" />
                    <Text style={styles.label}>Nama Lengkap</Text>
                  </View>
                  <TextInput
                    style={styles.input}
                    placeholder="Masukkan nama lengkap Anda"
                    value={formData.nama}
                    onChangeText={(text) => setFormData({...formData, nama: text})}
                    placeholderTextColor="#94A3B8"
                  />
                </View>

                {/* NIM */}
                <View style={styles.inputGroup}>
                  <View style={styles.labelContainer}>
                    <Ionicons name="card" size={20} color="#7C3AED" />
                    <Text style={styles.label}>Nomor Induk Mahasiswa</Text>
                  </View>
                  <TextInput
                    style={styles.input}
                    placeholder="Masukkan NIM Anda"
                    value={formData.nim}
                    onChangeText={(text) => setFormData({...formData, nim: text})}
                    keyboardType="numeric"
                    placeholderTextColor="#94A3B8"
                  />
                </View>

                {/* Email */}
                <View style={styles.inputGroup}>
                  <View style={styles.labelContainer}>
                    <Ionicons name="mail" size={20} color="#7C3AED" />
                    <Text style={styles.label}>Email Akademik</Text>
                  </View>
                  <TextInput
                    style={styles.input}
                    placeholder="contoh@student.university.ac.id"
                    value={formData.email}
                    onChangeText={(text) => setFormData({...formData, email: text})}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    placeholderTextColor="#94A3B8"
                  />
                </View>

                {/* Password */}
                <View style={styles.inputGroup}>
                  <View style={styles.labelContainer}>
                    <Ionicons name="lock-closed" size={20} color="#7C3AED" />
                    <Text style={styles.label}>Password</Text>
                  </View>
                  <View style={styles.passwordContainer}>
                    <TextInput
                      style={styles.passwordInput}
                      placeholder="Minimal 6 karakter"
                      value={formData.password}
                      onChangeText={(text) => setFormData({...formData, password: text})}
                      secureTextEntry={!showPassword}
                      placeholderTextColor="#94A3B8"
                    />
                    <TouchableOpacity 
                      style={styles.eyeButton}
                      onPress={() => setShowPassword(!showPassword)}
                    >
                      <Ionicons 
                        name={showPassword ? "eye-off" : "eye"} 
                        size={20} 
                        color="#64748B" 
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Confirm Password */}
                <View style={styles.inputGroup}>
                  <View style={styles.labelContainer}>
                    <Ionicons name="checkmark-circle" size={20} color="#7C3AED" />
                    <Text style={styles.label}>Konfirmasi Password</Text>
                  </View>
                  <View style={styles.passwordContainer}>
                    <TextInput
                      style={styles.passwordInput}
                      placeholder="Ketik ulang password Anda"
                      value={formData.confirmPassword}
                      onChangeText={(text) => setFormData({...formData, confirmPassword: text})}
                      secureTextEntry={!showConfirmPassword}
                      placeholderTextColor="#94A3B8"
                    />
                    <TouchableOpacity 
                      style={styles.eyeButton}
                      onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                    >
                      <Ionicons 
                        name={showConfirmPassword ? "eye-off" : "eye"} 
                        size={20} 
                        color="#64748B" 
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Register Button */}
                <TouchableOpacity
                  style={[
                    styles.registerButton,
                    loading && styles.buttonDisabled
                  ]}
                  onPress={handleRegister}
                  disabled={loading}
                >
                  <Ionicons 
                    name={loading ? "time" : "rocket"} 
                    size={20} 
                    color="#FFFFFF" 
                  />
                  <Text style={styles.registerButtonText}>
                    {loading ? 'Membuat Akun...' : 'Daftar Sekarang'}
                  </Text>
                </TouchableOpacity>

                {/* Divider */}
                <View style={styles.divider}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>atau</Text>
                  <View style={styles.dividerLine} />
                </View>

                {/* Login Link */}
                <View style={styles.loginContainer}>
                  <Text style={styles.loginText}>Sudah punya akun? </Text>
                  <TouchableOpacity 
                    style={styles.loginLinkButton}
                    onPress={() => router.replace('/(tabs)/login')}
                  >
                    <Ionicons name="arrow-forward" size={16} color="#7C3AED" />
                    <Text style={styles.loginLink}>Login di sini</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Security Info Card */}
            <View style={styles.securityCard}>
              <View style={styles.securityHeader}>
                <Ionicons name="shield-checkmark" size={24} color="#0369A1" />
                <Text style={styles.securityTitle}>Keamanan Data Terjamin</Text>
              </View>
              <Text style={styles.securityText}>
                Data pribadi Anda diamankan dengan enkripsi tingkat tinggi dan hanya digunakan untuk keperluan akademik yang sah.
              </Text>
              <View style={styles.securityFeatures}>
                <View style={styles.featureItem}>
                  <Ionicons name="lock-closed" size={16} color="#0369A1" />
                  <Text style={styles.featureText}>Firebase Authentication</Text>
                </View>
                <View style={styles.featureItem}>
                  <Ionicons name="phone-portrait" size={16} color="#0369A1" />
                  <Text style={styles.featureText}>Data Tersimpan Aman</Text>
                </View>
                <View style={styles.featureItem}>
                  <Ionicons name="flash" size={16} color="#0369A1" />
                  <Text style={styles.featureText}>Akses Cepat & Real-time</Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  content: {
    flex: 1,
  },
  // Header Section
  headerSection: {
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 24,
    paddingVertical: 40,
    alignItems: 'center',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: {
    maxWidth: 500,
    width: '100%',
    alignItems: 'center',
  },
  headerIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  headerIcon: {
    fontSize: 36,
  },
  headerTitle: {
    fontSize: Platform.OS === 'web' ? 32 : 26,
    fontWeight: '800',
    color: '#1E293B',
    textAlign: 'center',
    marginBottom: 12,
    lineHeight: Platform.OS === 'web' ? 40 : 32,
  },
  headerSubtitle: {
    fontSize: Platform.OS === 'web' ? 16 : 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 24,
  },
  // Form Section
  formSection: {
    paddingHorizontal: 24,
    paddingVertical: 32,
    alignItems: 'center',
  },
  formContainer: {
    maxWidth: 500,
    width: '100%',
    gap: 20,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 6,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  formHeader: {
    marginBottom: 32,
    alignItems: 'center',
  },
  progressSteps: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  stepActive: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepInactive: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumber: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  stepLine: {
    width: 40,
    height: 2,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 8,
  },
  formTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 8,
    textAlign: 'center',
  },
  formDescription: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
  },
  form: {
    width: '100%',
  },
  inputGroup: {
    marginBottom: 24,
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  inputIcon: {
    fontSize: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#374151',
  },
  input: {
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    backgroundColor: '#F8FAFC',
    color: '#1E293B',
    fontWeight: '500',
  },
  passwordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
  },
  passwordInput: {
    flex: 1,
    padding: 16,
    fontSize: 16,
    color: '#1E293B',
    fontWeight: '500',
  },
  eyeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  eyeIcon: {
    fontSize: 16,
  },
  registerButton: {
    backgroundColor: '#7C3AED',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 24,
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  buttonDisabled: {
    backgroundColor: '#9CA3AF',
    shadowColor: '#9CA3AF',
  },
  registerButtonIcon: {
    fontSize: 18,
  },
  registerButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E2E8F0',
  },
  dividerText: {
    paddingHorizontal: 16,
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  loginText: {
    fontSize: 14,
    color: '#64748B',
  },
  loginLinkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  loginLinkIcon: {
    fontSize: 14,
  },
  loginLink: {
    fontSize: 14,
    color: '#7C3AED',
    fontWeight: '700',
  },
  // Security Card
  securityCard: {
    backgroundColor: '#F0F9FF',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  securityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  securityIcon: {
    fontSize: 20,
  },
  securityTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0369A1',
  },
  securityText: {
    fontSize: 13,
    color: '#0369A1',
    lineHeight: 20,
    marginBottom: 16,
  },
  securityFeatures: {
    gap: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featureIcon: {
    fontSize: 14,
  },
  featureText: {
    fontSize: 12,
    color: '#0369A1',
    fontWeight: '500',
  },
});