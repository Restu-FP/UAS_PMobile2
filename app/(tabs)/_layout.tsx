import { auth } from '@/firebase/config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { usePathname, useRouter } from 'expo-router';
import { onAuthStateChanged } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { Alert, Animated, Image, Keyboard, Platform, StatusBar, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
// Use centralized auth service for logout
import { handleLogout as serviceLogout } from '@/services/authService';
import { Ionicons } from '@expo/vector-icons';

// Import semua screen yang diperlukan
// Define route type
type Route = {
  name: string;
  label: string;
  icon: string;
  locked?: boolean;
};

import BiodataScreen from './biodata';
import DashboardScreen from './dashboard';
import JadwalKuliahScreen from './jadwal_kuliah';
import KHSScreen from './khs';
import LoginScreen from './login';
import LogoutScreen from './logout';
import ProfileScreen from './profile';
import RegisterScreen from './register';
import TranskripNilaiScreen from './transkip_nilai';
import WelcomeScreen from './welcome';

// Keys untuk AsyncStorage
const AUTH_STORAGE_KEY = 'USER_AUTH';
const KHS_STORAGE_KEY = 'KHS_DATA';

// Web Navigation Component dengan Profil dan Logout
function WebNavigation({ 
  currentRoute, 
  onNavigate, 
  userData, 
  onProfilePress, 
  isLoggedIn, 
  onLogout,
  showNotification 
}: any) {
  // Semua routes ditampilkan, tapi dengan validasi akses
  const getRoutes = () => {
    // Routes dasar yang selalu ditampilkan
    const routes: Route[] = [
      { name: 'welcome', label: 'Beranda', icon: 'home' },
      { name: 'dashboard', label: 'Dashboard', icon: 'speedometer', locked: !isLoggedIn },
      { name: 'khs', label: 'Mini-SIAKAD', icon: 'document-text', locked: !isLoggedIn },
      { name: 'biodata', label: 'Biodata', icon: 'person', locked: !isLoggedIn },
    ];

    // Tampilkan tombol Login jika belum login, atau Logout jika sudah login
    if (isLoggedIn) {
      routes.push({ name: 'logout', label: 'Logout', icon: 'log-out' });
    } else {
      routes.push({ name: 'login', label: 'Login', icon: 'log-in' });
    }

    return routes;
  };

  const routes = getRoutes();

  return (
    <View style={styles.webNavContainer}>
      <View style={styles.webNav}>
        {/* Logo Section */}
        <View style={styles.logoContainer}>
          <TouchableOpacity 
            style={styles.logoButton}
            onPress={() => onNavigate('welcome')}
          >
            <View style={styles.logoIconContainer}>
              <Ionicons name="school" size={28} color="#7C3AED" />
            </View>
            <View style={styles.logoTextContainer}>
              <Text style={styles.webNavTitle}>Mini-SIAKAD</Text>
              <Text style={styles.webNavSubtitle}>Academic Portal</Text>
            </View>
          </TouchableOpacity>
        </View>
        
        {/* Navigation Links */}
        <View style={styles.webNavLinks}>
          {routes.map((route) => (
            <TouchableOpacity
              key={route.name}
              style={[
                styles.webNavLink,
                currentRoute === route.name && styles.webNavLinkActive
              ]}
              onPress={() => {
                // Handle logout action
                if (route.name === 'logout') {
                  onNavigate('logout');
                  return;
                }
                
                // Validasi akses untuk route yang membutuhkan login
                if ((route.name === 'dashboard' || route.name === 'khs') && !isLoggedIn) {
                  showNotification('⚠️ Silakan login terlebih dahulu untuk mengakses fitur ini');
                  
                  Alert.alert(
                    'Akses Terbatas',
                    'Anda belum login. Apakah Anda ingin login sekarang?',
                    [
                      {
                        text: 'Batal',
                        style: 'cancel'
                      },
                      {
                        text: 'Login Sekarang',
                        onPress: () => onNavigate('login')
                      }
                    ]
                  );
                  return;
                }
                onNavigate(route.name);
              }}
            >
              <Ionicons 
                name={route.icon as any} 
                size={20} 
                color={currentRoute === route.name ? '#7C3AED' : '#6B7280'} 
              />
              <Text style={[
                styles.webNavText,
                currentRoute === route.name && styles.webNavTextActive
              ]}>
                {route.label}
              </Text>
              {currentRoute === route.name && (
                <View style={styles.activeIndicator} />
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Profile Section di Header */}
        <View style={styles.headerRight}>
          <TouchableOpacity 
            style={styles.profileContainer}
            onPress={onProfilePress}
          >
            <View style={styles.profileImageContainer}>
              {userData?.profileImage ? (
                <Image 
                  source={{ uri: userData.profileImage }} 
                  style={styles.profileImage} 
                />
              ) : (
                <View style={styles.profilePlaceholder}>
                  <Ionicons name="person" size={20} color="#FFFFFF" />
                </View>
              )}
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName} numberOfLines={1}>
                {isLoggedIn ? (userData?.name || 'User') : 'Guest'}
              </Text>
              <Text style={styles.profileStatus} numberOfLines={1}>
                {isLoggedIn ? (userData?.nim || 'Mahasiswa') : 'Silakan login'}
              </Text>
            </View>
            <Ionicons name="chevron-down" size={16} color="#6B7280" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

// Floating Notification Component
function FloatingNotification({ message, isVisible, onHide }: any) {
  const fadeAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    if (isVisible) {
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.delay(3000),
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start(() => {
        onHide();
      });
    }
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <Animated.View style={[styles.notification, { opacity: fadeAnim }]}>
      <Ionicons name="notifications" size={20} color="#FFFFFF" />
      <Text style={styles.notificationText}>{message}</Text>
    </Animated.View>
  );
}

// Mobile bottom tab bar (only 4 tabs: Beranda, Dashboard, KHS, Login/Logout)
function MobileTabBar({ currentRoute, onNavigate, isLoggedIn, onLogout }: any) {
  const tabs: Array<{ name: string; label: string; icon: string }> = [
    { name: 'welcome', label: 'Beranda', icon: 'home' },
    { name: 'dashboard', label: 'Dashboard', icon: 'speedometer' },
    { name: 'khs', label: 'KHS', icon: 'document-text' },
    { name: isLoggedIn ? 'logout' : 'login', label: isLoggedIn ? 'Logout' : 'Login', icon: isLoggedIn ? 'log-out' : 'log-in' },
  ];

  return (
    <View style={styles.mobileTabBar}>
      {tabs.map((tab) => (
        <TouchableOpacity
          key={tab.name}
          style={[styles.mobileTabItem, currentRoute === tab.name && styles.mobileTabItemActive]}
          onPress={async () => {
            if (tab.name === 'logout') {
              await onLogout();
              return;
            }
            onNavigate(tab.name);
          }}
        >
          <View style={[styles.mobileTabIconWrapper, currentRoute === tab.name && styles.mobileTabIconWrapperActive]}>
            <Ionicons 
              name={tab.icon as any} 
              size={22} 
              color={currentRoute === tab.name ? '#FFFFFF' : '#6B7280'} 
            />
          </View>
          <Text style={[styles.mobileTabLabel, currentRoute === tab.name && styles.mobileTabLabelActive]}>
            {tab.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export default function TabLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const [currentRoute, setCurrentRoute] = useState('welcome');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const showEvent = Platform.OS === 'android' ? 'keyboardDidShow' : 'keyboardWillShow';
    const hideEvent = Platform.OS === 'android' ? 'keyboardDidHide' : 'keyboardWillHide';

    const subs: { remove: () => void }[] = [];
    subs.push(Keyboard.addListener(showEvent, () => setKeyboardVisible(true)));
    subs.push(Keyboard.addListener(hideEvent, () => setKeyboardVisible(false)));
    subs.push(Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true)));
    subs.push(Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false)));

    return () => subs.forEach((s) => s.remove());
  }, []);
  
  const [userData, setUserData] = useState({
    name: 'Guest',
    email: '',
    nim: '',
    phone: '',
    profileImage: null
  });
  const [notification, setNotification] = useState({
    visible: false,
    message: ''
  });

  // Listen to Firebase Auth state changes
  useEffect(() => {
    console.log('Setting up Firebase auth state listener...');
    
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log('Firebase auth state changed:', firebaseUser ? 'logged in' : 'logged out');
      
      if (firebaseUser) {
        await loadAuthStatus();
      } else {
        console.log('Firebase: User signed out, cleaning up...');
        await handleUserSignOut();
      }
    });

    const currentUser = auth.currentUser;
    console.log('Current Firebase user:', currentUser ? 'exists' : 'none');

    return () => {
      console.log('Cleaning up Firebase auth listener...');
      unsubscribe();
    };
  }, []);

  // Load auth status dari AsyncStorage
  useEffect(() => {
    loadAuthStatus();
  }, []);

  // Sync currentRoute dengan pathname
  useEffect(() => {
    const route = pathname.split('/').pop() || 'welcome';
    setCurrentRoute(route);
  }, [pathname]);

  const loadAuthStatus = async () => {
    try {
      const authData = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
      if (authData) {
        const parsedData = JSON.parse(authData);
        console.log('Loaded auth data:', parsedData);
        setIsLoggedIn(parsedData.isLoggedIn);
        if (parsedData.user) {
          setUserData(parsedData.user);
        }
      } else {
        console.log('No auth data found');
        setIsLoggedIn(false);
        resetUserData();
      }
    } catch (error) {
      console.error('Error loading auth status:', error);
      setIsLoggedIn(false);
      resetUserData();
    }
  };

  const saveAuthStatus = async (loggedIn: boolean, user?: any) => {
    try {
      const authData = {
        isLoggedIn: loggedIn,
        user: user || userData,
        timestamp: new Date().toISOString()
      };
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
      console.log('Auth status saved:', authData);
      setIsLoggedIn(loggedIn);
      if (user) {
        setUserData(user);
      }
    } catch (error) {
      console.error('Error saving auth status:', error);
    }
  };

  const resetUserData = () => {
    setUserData({
      name: 'Guest',
      email: '',
      nim: '',
      phone: '',
      profileImage: null
    });
  };

  const handleUserSignOut = async () => {
    try {
      await AsyncStorage.multiRemove([AUTH_STORAGE_KEY, KHS_STORAGE_KEY]);
      setIsLoggedIn(false);
      resetUserData();
      await auth.currentUser?.reload();
      console.log('User data reset to guest');
    } catch (error) {
      console.error('Error in handleUserSignOut:', error);
      setIsLoggedIn(false);
      resetUserData();
    }
  };

  const showNotification = (message: string) => {
    setNotification({ visible: true, message });
  };

  const hideNotification = () => {
    setNotification({ visible: false, message: '' });
  };

  const handleLogout = (): Promise<boolean> => {
    console.log('=== LOGOUT PROCESS STARTED ===');

    return new Promise((resolve) => {
      Alert.alert(
        'Konfirmasi Logout',
        'Apakah Anda yakin ingin keluar?',
        [
          { 
            text: 'Batal', 
            style: 'cancel',
            onPress: () => {
              console.log('Logout dibatalkan');
              resolve(false);
            }
          },
          { 
            text: 'Ya, Keluar', 
            style: 'destructive',
            onPress: async () => {
              try {
                const ok = await serviceLogout();
                if (ok) {
                  setIsLoggedIn(false);
                  resetUserData();
                  showNotification('Berhasil logout dari sistem');
                  setTimeout(() => {
                    setCurrentRoute('welcome');
                    router.replace('/(tabs)/welcome');
                  }, 300);
                  resolve(true);
                } else {
                  setIsLoggedIn(false);
                  resetUserData();
                  router.replace('/(tabs)/welcome');
                  resolve(false);
                }
              } catch (error) {
                console.error('Error during logout:', error);
                setIsLoggedIn(false);
                resetUserData();
                router.replace('/(tabs)/welcome');
                resolve(false);
              }
            }
          }
        ]
      );
    });
  };

  const handleWebNavigate = (route: string) => {
    console.log('Navigate to:', route, 'isLoggedIn:', isLoggedIn);
    
    if ((route === 'dashboard' || route === 'khs') && !isLoggedIn) {
      showNotification('⚠️ Silakan login terlebih dahulu untuk mengakses fitur ini');
      
      Alert.alert(
        'Akses Terbatas',
        'Anda belum login. Apakah Anda ingin login sekarang?',
        [
          {
            text: 'Batal',
            style: 'cancel',
            onPress: () => {
              setCurrentRoute('welcome');
              router.replace('/(tabs)/welcome');
            }
          },
          {
            text: 'Login Sekarang',
            onPress: () => {
              setCurrentRoute('login');
              router.replace('/(tabs)/login');
            }
          }
        ]
      );
      return;
    }

    setCurrentRoute(route);
    router.replace(`/(tabs)/${route}` as any);
  };

  const handleProfilePress = () => {
    console.log('Profile pressed, isLoggedIn:', isLoggedIn);
    
    if (!isLoggedIn) {
      showNotification('Silakan login terlebih dahulu untuk mengakses profil');
      setCurrentRoute('login');
      router.replace('/(tabs)/login');
      return;
    }
    setCurrentRoute('profile');
    router.push('/(tabs)/profile');
  };

  const handleLoginSuccess = (user: any) => {
    console.log('Login success with user:', user);
    saveAuthStatus(true, user);
    setCurrentRoute('dashboard');
    router.replace('/(tabs)/dashboard');
    showNotification('Login berhasil! Selamat datang kembali');
  };

  const handleRegisterSuccess = (user: any) => {
    console.log('Register success with user:', user);
    saveAuthStatus(true, user);
    setCurrentRoute('dashboard');
    router.replace('/(tabs)/dashboard');
    showNotification('Registrasi berhasil! Akun Anda telah dibuat');
  };

  const renderScreen = () => {
    if ((currentRoute === 'dashboard' || currentRoute === 'khs' || currentRoute === 'profile') && !isLoggedIn) {
      return <LoginScreen onLoginSuccess={handleLoginSuccess} showNotification={showNotification} />;
    }

    switch (currentRoute) {
      case 'welcome':
        return <WelcomeScreen />;
      case 'biodata':
        return <BiodataScreen />;
      case 'profile':
        return <ProfileScreen userData={userData} onUpdateUserData={setUserData} />;
      case 'login':
        return <LoginScreen onLoginSuccess={handleLoginSuccess} showNotification={showNotification} />;
      case 'logout':
        return <LogoutScreen />;
      case 'register':
        return <RegisterScreen onRegisterSuccess={handleRegisterSuccess} />;
      case 'dashboard':
        return <DashboardScreen userData={userData} onLogout={handleLogout} />;
      case 'khs':
        return <KHSScreen />;
      case 'jadwal_kuliah':
        return <JadwalKuliahScreen />;
      case 'transkip_nilai':
        return <TranskripNilaiScreen />;
      default:
        return <WelcomeScreen />;
    }
  };

  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const tabBarHeight = 56;

  if (isMobile) {
    return (
      <SafeAreaView style={styles.mobileContainer} edges={['top', 'bottom']}>
        <StatusBar backgroundColor="#FFFFFF" barStyle="dark-content" />
        
        {/* Mobile Header dengan Icon */}
        <View style={styles.mobileHeader}>
          <View style={styles.mobileHeaderContent}>
            <View style={styles.mobileLogo}>
              <Ionicons name="school" size={24} color="#7C3AED" />
              <Text style={styles.mobileHeaderTitle}>KHS Mobile</Text>
            </View>
            <TouchableOpacity 
              style={styles.mobileProfileButton}
              onPress={handleProfilePress}
            >
              <View style={styles.mobileProfileIcon}>
                <Ionicons name="person" size={20} color="#6B7280" />
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.mobileContent, { paddingBottom: tabBarHeight }]}>
          {renderScreen()}
        </View>

        {!isKeyboardVisible && (
          <MobileTabBar
            currentRoute={currentRoute}
            onNavigate={(r: string) => {
              setCurrentRoute(r);
              router.replace(`/(tabs)/${r}` as any);
            }}
            isLoggedIn={isLoggedIn}
            onLogout={handleLogout}
          />
        )}

        <FloatingNotification
          message={notification.message}
          isVisible={notification.visible}
          onHide={hideNotification}
        />
      </SafeAreaView>
    );
  }

  // Desktop / web layout
  return (
    <View style={styles.webContainer}>
      <WebNavigation 
        currentRoute={currentRoute} 
        onNavigate={handleWebNavigate}
        userData={userData}
        onProfilePress={handleProfilePress}
        onLogout={handleLogout}
        isLoggedIn={isLoggedIn}
        showNotification={showNotification}
      />
      <View style={styles.webContent}>
        {renderScreen()}
      </View>
      
      <FloatingNotification
        message={notification.message}
        isVisible={notification.visible}
        onHide={hideNotification}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  webContainer: {
    flex: 1,
    flexDirection: 'column',
    backgroundColor: '#F8FAFC',
  },
  webNavContainer: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
    zIndex: 1000,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  webNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 12,
    maxWidth: 1200,
    marginHorizontal: 'auto',
    width: '100%',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 8,
    borderRadius: 12,
  },
  logoIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#F5F3FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoTextContainer: {
    alignItems: 'flex-start',
  },
  webNavTitle: {
    color: '#1E293B',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  webNavSubtitle: {
    color: '#7C3AED',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  webNavLinks: {
    flexDirection: 'row',
    gap: 4,
  },
  webNavLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: 'transparent',
    position: 'relative',
    minWidth: 100,
    justifyContent: 'center',
  },
  webNavLinkActive: {
    backgroundColor: '#F5F3FF',
  },
  webNavText: {
    color: '#6B7280',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  webNavTextActive: {
    color: '#7C3AED',
    fontWeight: '700',
  },
  activeIndicator: {
    position: 'absolute',
    bottom: 0,
    left: '50%',
    transform: [{ translateX: -8 }],
    width: 16,
    height: 3,
    backgroundColor: '#7C3AED',
    borderTopLeftRadius: 2,
    borderTopRightRadius: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  profileContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    minWidth: 180,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  profileImageContainer: {
    position: 'relative',
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  profilePlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: {
    flex: 1,
    minWidth: 0,
  },
  profileName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1F2937',
  },
  profileStatus: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  webContent: {
    flex: 1,
  },
  notification: {
    position: 'absolute',
    top: 100,
    left: '50%',
    transform: [{ translateX: -150 }],
    width: 300,
    backgroundColor: '#7C3AED',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
    zIndex: 9999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  notificationText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  /* Mobile Header Styles */
  mobileContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  mobileHeader: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  mobileHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mobileLogo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mobileHeaderTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E293B',
  },
  mobileProfileButton: {
    padding: 8,
  },
  mobileProfileIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  mobileContent: {
    flex: 1,
  },
  /* Mobile Tab Bar Styles */
  mobileTabBar: {
    height: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  mobileTabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    paddingVertical: 4,
    flex: 1,
  },
  mobileTabItemActive: {
    // Active state handled by icon wrapper
  },
  mobileTabIconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC',
    marginBottom: 4,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  mobileTabIconWrapperActive: {
    backgroundColor: '#7C3AED',
    borderColor: '#7C3AED',
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  mobileTabLabel: {
    fontSize: 10,
    color: '#6B7280',
    fontWeight: '500',
    marginTop: 2,
  },
  mobileTabLabelActive: {
    color: '#7C3AED',
    fontWeight: '700',
  },
});