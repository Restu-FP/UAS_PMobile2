import { useRouter } from 'expo-router';
import React from 'react';
import {
    Image,
    Linking,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    useWindowDimensions,
} from 'react-native';

export default function WelcomeScreen() {
  const router = useRouter();
  const { width: winWidth } = useWindowDimensions();
  const isNarrow = winWidth < 768;

  const stats = [
    { number: '50K+', label: 'Mahasiswa' },
    { number: '96%', label: 'Kepuasan' },
    { number: '24/7', label: 'Akses' },
    { number: '100%', label: 'Akurat' }
  ];

  const features = [
  { icon: '📚', title: 'Mini-SIAKAD', desc: 'Akses nilai mudah dimana saja' },
    { icon: '📊', title: 'Analitik', desc: 'Grafik perkembangan akademik' },
    { icon: '🔔', title: 'Notif Real-time', desc: 'Update nilai langsung' },
    { icon: '📅', title: 'Jadwal', desc: 'Monitoring jadwal kuliah' }
  ];

  const testimonials = [
    { name: 'Sarah Maharani', role: 'Mahasiswa Teknik', text: 'Sangat memudahkan monitoring nilai semesteran!' },
    { name: 'Budi Santoso', role: 'Mahasiswa Ekonomi', text: 'Interface yang user-friendly dan responsif.' },
    { name: 'Aisyah Putri', role: 'Mahasiswa Kedokteran', text: 'Notifikasi real-time sangat membantu.' }
  ];

  const footerLinks = [
    { 
      title: 'Perusahaan', 
      links: ['Tentang Kami', 'Tim Developer', 'Partner', 'Karir'] 
    },
    { 
      title: 'Layanan', 
      links: ['Kartu Hasil Studi', 'Monitoring Nilai', 'Transkrip', 'Konsultasi'] 
    },
    { 
      title: 'Dukungan', 
      links: ['Pusat Bantuan', 'FAQ', 'Kontak', 'Blog'] 
    },
    { 
      title: 'Legal', 
      links: ['Kebijakan Privasi', 'Syarat Layanan', 'Cookie', 'Lisensi'] 
    }
  ];

  const socialMedia = [
    { name: 'Instagram', icon: '📷', url: 'https://instagram.com' },
    { name: 'Twitter', icon: '🐦', url: 'https://twitter.com' },
    { name: 'Facebook', icon: '📘', url: 'https://facebook.com' },
    { name: 'YouTube', icon: '📺', url: 'https://youtube.com' }
  ];

  const openSocialMedia = (url: string) => {
    Linking.openURL(url);
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.webInner}>
          
          {/* Header Baru */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <View style={styles.logo}>
                <Text style={styles.logoIcon}>🎓</Text>
              </View>
              <View>
                <Text style={styles.logoText}>Mini-SIAKAD</Text>
                <Text style={styles.logoSubtitle}>Academic Portal</Text>
              </View>
            </View>
            <View style={styles.headerButtons}>
              <TouchableOpacity 
                style={styles.secondaryButton}
                onPress={() => router.push('/(tabs)/login')}
              >
                <Text style={styles.secondaryButtonText}>Masuk</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.primaryButton}
                onPress={() => router.push('/(tabs)/register')}
              >
                <Text style={styles.primaryButtonText}>Daftar</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Hero Section - Layout Baru */}
          <View style={[styles.heroSection, isNarrow && styles.heroSectionNarrow]}>
            <View style={[styles.heroContent, isNarrow && styles.heroContentNarrow]}>
              <View style={styles.heroTextContainer}>
                <View style={styles.heroBadge}>
                  <Text style={styles.heroBadgeText}>✨ Platform Terbaik 2024</Text>
                </View>
                <Text style={[styles.heroTitle, isNarrow && styles.heroTitleNarrow]}>
                  Pantau Nilai Akademik{'\n'}
                  <Text style={styles.heroHighlight}>Lebih Cepat</Text> &{'\n'}
                  <Text style={styles.heroHighlight}> Efisien</Text>
                </Text>
                
                <Text style={styles.heroSubtitle}>
                  Akses Kartu Hasil Studi digital kapan saja, dimana saja.{'\n'}
                  Monitoring perkembangan akademik dengan teknologi terkini.
                </Text>
                
                <View style={[styles.heroButtons, isNarrow && styles.heroButtonsNarrow]}>
                  <TouchableOpacity 
                    style={styles.ctaButton}
                    onPress={() => router.push('/(tabs)/register')}
                  >
                    <Text style={styles.ctaButtonText}>Mulai Sekarang</Text>
                    <Text style={styles.buttonArrow}> →</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={styles.outlineButton}
                    onPress={() => router.push('/(tabs)/login')}
                  >
                    <Text style={styles.outlineButtonText}>Lihat Demo</Text>
                  </TouchableOpacity>
                </View>

                <View style={[styles.heroStats, isNarrow && styles.heroStatsNarrow]}>
                  <View style={styles.statMini}>
                    <Text style={[styles.statMiniNumber, isNarrow && styles.statMiniNumberNarrow]}>50K+</Text>
                    <Text style={[styles.statMiniLabel, isNarrow && styles.statMiniLabelNarrow]}>Pengguna</Text>
                  </View>
                  <View style={styles.statMini}>
                    <Text style={[styles.statMiniNumber, isNarrow && styles.statMiniNumberNarrow]}>4.8</Text>
                    <Text style={[styles.statMiniLabel, isNarrow && styles.statMiniLabelNarrow]}>Rating</Text>
                  </View>
                  <View style={styles.statMini}>
                    <Text style={[styles.statMiniNumber, isNarrow && styles.statMiniNumberNarrow]}>99.9%</Text>
                    <Text style={[styles.statMiniLabel, isNarrow && styles.statMiniLabelNarrow]}>Uptime</Text>
                  </View>
                </View>
              </View>

              {/* Hero Visual */}
              <View style={[styles.heroVisual, isNarrow && styles.heroVisualNarrow]}>
                    <View style={[styles.visualCard, isNarrow && styles.visualCardNarrow]}>
                    <View style={[styles.logoWrapper, isNarrow && styles.logoWrapperNarrow, isNarrow && { width: 120, height: 120, borderRadius: 12 }]}>
                    <Image
                      source={require('../../assets/images/logo.jpg')}
                      style={styles.logoImage}
                    />
                  </View>
                </View>
              </View>
            </View>
          </View>

          {/* Features Section - Layout Grid Baru */}
          <View style={styles.featuresSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Fitur Unggulan</Text>
              <Text style={styles.sectionSubtitle}>
                Semua yang Anda butuhkan untuk monitoring akademik
              </Text>
            </View>
            <View style={styles.featuresGrid}>
              {features.map((feature, index) => (
                <View key={index} style={styles.featureCard}>
                  <View style={styles.featureIconContainer}>
                    <Text style={styles.featureIcon}>{feature.icon}</Text>
                  </View>
                  <Text style={styles.featureTitle}>{feature.title}</Text>
                  <Text style={styles.featureDesc}>{feature.desc}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Stats Section - Desain Baru */}
          <View style={styles.statsSection}>
            <View style={[styles.statsContainer, isNarrow && styles.statsContainerNarrow]}>
              {stats.map((stat, index) => (
                <View key={index} style={styles.statItem}>
                  <Text style={[styles.statNumber, isNarrow && styles.statNumberNarrow]}>{stat.number}</Text>
                  <Text style={[styles.statLabel, isNarrow && styles.statLabelNarrow]}>{stat.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Testimonials Section Baru */}
          <View style={styles.testimonialsSection}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Apa Kata Mereka?</Text>
              <Text style={styles.sectionSubtitle}>
                Testimoni dari mahasiswa pengguna Mini-SIAKAD
              </Text>
            </View>
            <View style={styles.testimonialsGrid}>
              {testimonials.map((testimonial, index) => (
                <View key={index} style={styles.testimonialCard}>
                  <Text style={styles.testimonialText}>"{testimonial.text}"</Text>
                  <View style={styles.testimonialAuthor}>
                    <Text style={styles.authorName}>{testimonial.name}</Text>
                    <Text style={styles.authorRole}>{testimonial.role}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* CTA Section - Desain Baru */}
          <View style={styles.ctaSection}>
            <View style={styles.ctaCard}>
              <View style={styles.ctaContent}>
                <Text style={styles.ctaTitle}>
                  Siap Optimalkan{'\n'}Performa Akademik?
                </Text>
                <Text style={styles.ctaSubtitle}>
                  Bergabung dengan ribuan mahasiswa yang telah merasakan{'\n'}
                  kemudahan monitoring nilai dengan Mini-SIAKAD
                </Text>
                
                <View style={styles.ctaButtons}>
                  <TouchableOpacity 
                    style={styles.ctaPrimaryButton}
                    onPress={() => router.push('/(tabs)/register')}
                  >
                    <Text style={styles.ctaPrimaryText}>Daftar Gratis</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity 
                    style={styles.ctaSecondaryButton}
                    onPress={() => router.push('/(tabs)/login')}
                  >
                    <Text style={styles.ctaSecondaryText}>Login Sekarang</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>

          {/* Footer - Desain Baru */}
          <View style={styles.footer}>
            <View style={styles.footerContainer}>
              <View style={styles.footerMain}>
                <View style={styles.brandSection}>
                  <View style={styles.footerLogo}>
                    <View style={styles.footerLogoIcon}>
                      <Text style={styles.logoIconText}>🎓</Text>
                    </View>
                    <View>
                      <Text style={styles.footerLogoText}>Mini-SIAKAD</Text>
                      <Text style={styles.footerLogoSubtitle}>Academic Excellence</Text>
                    </View>
                  </View>
                  <Text style={styles.brandDescription}>
                    Platform monitoring akademik terdepan untuk mahasiswa Indonesia. 
                    Akses nilai, pantau perkembangan, dan raih prestasi terbaik.
                  </Text>
                  <View style={styles.socialMedia}>
                    {socialMedia.map((social, index) => (
                      <TouchableOpacity
                        key={index}
                        style={styles.socialIcon}
                        onPress={() => openSocialMedia(social.url)}
                      >
                        <Text style={styles.socialIconText}>{social.icon}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.footerLinks}>
                  {footerLinks.map((section, index) => (
                    <View key={index} style={styles.linkSection}>
                      <Text style={styles.linkSectionTitle}>{section.title}</Text>
                      {section.links.map((link, linkIndex) => (
                        <TouchableOpacity key={linkIndex} style={styles.linkItem}>
                          <Text style={styles.linkText}>{link}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.footerBottom}>
                <View style={styles.copyright}>
                  <Text style={styles.copyrightText}>
                    © 2024 Mini-SIAKAD. All rights reserved.
                  </Text>
                </View>
                <View style={styles.creatorInfo}>
                  <Text style={styles.creatorText}>
                    Dibangun dengan ❤️ untuk pendidikan Indonesia
                  </Text>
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
  webInner: {
    width: '100%',
    maxWidth: 1200,
    alignSelf: 'center',
  },
  // Header Styles
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F8F9FA',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logo: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  logoIcon: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  logoText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  logoSubtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 2,
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  primaryButton: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#E2E8F0',
  },
  secondaryButtonText: {
    color: '#64748B',
    fontSize: 14,
    fontWeight: '600',
  },
  // Hero Section
  heroSection: {
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 20,
    paddingVertical: 80,
  },
  heroContent: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    alignItems: 'center',
    justifyContent: 'space-between',
    maxWidth: 1200,
    width: '100%',
    alignSelf: 'center',
    gap: Platform.OS === 'web' ? 60 : 40,
  },
  heroContentNarrow: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    gap: 24,
  },
  heroTextContainer: {
    flex: Platform.OS === 'web' ? 1 : undefined,
  },
  heroBadge: {
    backgroundColor: '#EDE9FE',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#DDD6FE',
  },
  heroBadgeText: {
    fontSize: 14,
    color: '#7C3AED',
    fontWeight: '600',
  },
  heroTitle: {
    fontSize: Platform.OS === 'web' ? 52 : 36,
    fontWeight: 'bold',
    color: '#1E293B',
    lineHeight: Platform.OS === 'web' ? 60 : 44,
    marginBottom: 20,
    textAlign: 'left',
  },
  heroHighlight: {
    color: '#8B5CF6',
  },
  heroSubtitle: {
    fontSize: Platform.OS === 'web' ? 18 : 16,
    color: '#64748B',
    lineHeight: 28,
    marginBottom: 32,
    textAlign: 'left',
  },
  heroButtons: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    gap: 16,
    marginBottom: 40,
    alignItems: Platform.OS === 'web' ? 'flex-start' : 'stretch',
  },
  ctaButton: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: Platform.OS === 'web' ? 32 : 24,
    paddingVertical: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
    minWidth: Platform.OS === 'web' ? 200 : '100%',
  },
  ctaButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonArrow: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  outlineButton: {
    backgroundColor: 'transparent',
    paddingHorizontal: Platform.OS === 'web' ? 32 : 24,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#8B5CF6',
    minWidth: Platform.OS === 'web' ? 150 : '100%',
  },
  outlineButtonText: {
    color: '#8B5CF6',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  heroStats: {
    flexDirection: 'row',
    gap: 30,
    alignItems: 'center',
  },
  statMini: {
    alignItems: 'flex-start',
  },
  statMiniNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#8B5CF6',
    marginBottom: 4,
  },
  statMiniLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  heroVisual: {
    flex: Platform.OS === 'web' ? 1 : undefined,
    alignItems: 'center',
  },
  visualCard: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
    minWidth: Platform.OS === 'web' ? 280 : '100%',
    alignItems: 'center',
  },
  visualCardNarrow: {
    minWidth: '100%',
    alignSelf: 'stretch',
    marginTop: 64,
    padding: 20,
  },
  visualIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  visualTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 8,
    textAlign: 'center',
  },
  visualSubtitle: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 20,
    textAlign: 'center',
  },
  visualProgress: {
    width: '100%',
    alignItems: 'center',
  },
  progressBar: {
    width: '100%',
    height: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 4,
    marginBottom: 8,
    overflow: 'hidden',
  },
  progressFill: {
    width: '85%',
    height: '100%',
    backgroundColor: '#8B5CF6',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '500',
  },
  // Features Section
  featuresSection: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 80,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    alignItems: 'center',
    marginBottom: 60,
  },
  sectionTitle: {
    fontSize: Platform.OS === 'web' ? 36 : 28,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 12,
    textAlign: 'center',
  },
  sectionSubtitle: {
    fontSize: Platform.OS === 'web' ? 18 : 16,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 28,
  },
  featuresGrid: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    gap: 24,
    flexWrap: 'wrap',
    maxWidth: 1000,
    width: '100%',
    alignSelf: 'center',
  },
  featureCard: {
    flex: Platform.OS === 'web' ? 1 : undefined,
    backgroundColor: '#F8FAFC',
    padding: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    alignItems: 'center',
    minWidth: Platform.OS === 'web' ? 200 : '100%',
  },
  featureIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: '#EDE9FE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  featureIcon: {
    fontSize: 24,
  },
  featureTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 12,
    textAlign: 'center',
  },
  featureDesc: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 22,
  },
  // Stats Section
  statsSection: {
    backgroundColor: '#8B5CF6',
    paddingVertical: 80,
    paddingHorizontal: 20,
  },
  statsContainer: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    justifyContent: 'space-around',
    alignItems: 'center',
    maxWidth: 1000,
    width: '100%',
    alignSelf: 'center',
    gap: Platform.OS === 'web' ? 0 : 40,
  },
  statItem: {
    alignItems: 'center',
    flex: Platform.OS === 'web' ? 1 : undefined,
  },
  statNumber: {
    fontSize: Platform.OS === 'web' ? 52 : 42,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  statLabel: {
    fontSize: Platform.OS === 'web' ? 18 : 16,
    color: '#EDE9FE',
    fontWeight: '600',
    textAlign: 'center',
  },
  // Testimonials Section
  testimonialsSection: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 80,
    paddingHorizontal: 20,
  },
  testimonialsGrid: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    gap: 24,
    maxWidth: 1000,
    width: '100%',
    alignSelf: 'center',
  },
  testimonialCard: {
    flex: Platform.OS === 'web' ? 1 : undefined,
    backgroundColor: '#F8FAFC',
    padding: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  testimonialText: {
    fontSize: 16,
    color: '#475569',
    lineHeight: 24,
    marginBottom: 20,
    fontStyle: 'italic',
  },
  testimonialAuthor: {
    alignItems: 'flex-start',
  },
  authorName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  authorRole: {
    fontSize: 14,
    color: '#64748B',
  },
  // CTA Section
  ctaSection: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 80,
    paddingHorizontal: 20,
  },
  ctaCard: {
    width: '100%',
    maxWidth: 800,
    backgroundColor: '#1E293B',
    borderRadius: 24,
    paddingVertical: 60,
    paddingHorizontal: Platform.OS === 'web' ? 60 : 32,
    alignSelf: 'center',
  },
  ctaContent: {
    alignItems: 'center',
  },
  ctaTitle: {
    fontSize: Platform.OS === 'web' ? 36 : 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: Platform.OS === 'web' ? 44 : 36,
  },
  ctaSubtitle: {
    fontSize: Platform.OS === 'web' ? 18 : 16,
    color: '#94A3B8',
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 28,
  },
  ctaButtons: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    gap: 16,
    alignItems: 'center',
  },
  ctaPrimaryButton: {
    backgroundColor: '#8B5CF6',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    minWidth: Platform.OS === 'web' ? 180 : '100%',
  },
  ctaPrimaryText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  ctaSecondaryButton: {
    backgroundColor: 'transparent',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#475569',
    minWidth: Platform.OS === 'web' ? 180 : '100%',
  },
  ctaSecondaryText: {
    color: '#E2E8F0',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  // Footer
  footer: {
    backgroundColor: '#0F172A',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  footerContainer: {
    maxWidth: 1200,
    width: '100%',
    alignSelf: 'center',
  },
  footerMain: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    justifyContent: 'space-between',
    marginBottom: 40,
    gap: 60,
  },
  brandSection: {
    flex: Platform.OS === 'web' ? 1 : undefined,
  },
  footerLogo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  footerLogoIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#8B5CF6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoIconText: {
    fontSize: 18,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  footerLogoText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  footerLogoSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
  },
  brandDescription: {
    fontSize: 14,
    color: '#94A3B8',
    lineHeight: 22,
    marginBottom: 24,
  },
  socialMedia: {
    flexDirection: 'row',
    gap: 12,
  },
  socialIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialIconText: {
    fontSize: 16,
    color: '#E2E8F0',
  },
  footerLinks: {
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    flex: Platform.OS === 'web' ? 2 : undefined,
    gap: Platform.OS === 'web' ? 40 : 30,
    flexWrap: 'wrap',
  },
  linkSection: {
    flex: 1,
    minWidth: Platform.OS === 'web' ? 150 : '100%',
  },
  linkSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  linkItem: {
    marginBottom: 12,
  },
  linkText: {
    fontSize: 14,
    color: '#94A3B8',
  },
  footerBottom: {
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    paddingTop: 30,
    flexDirection: Platform.OS === 'web' ? 'row' : 'column',
    justifyContent: 'space-between',
    alignItems: Platform.OS === 'web' ? 'center' : 'flex-start',
    gap: 20,
  },
  copyright: {
    alignItems: Platform.OS === 'web' ? 'flex-start' : 'center',
  },
  copyrightText: {
    fontSize: 14,
    color: '#64748B',
  },
  creatorInfo: {
    alignItems: Platform.OS === 'web' ? 'flex-end' : 'center',
  },
  // Logo wrapper used in hero visual
  logoWrapper: {
    width: Platform.OS === 'web' ? 160 : 120,
    height: Platform.OS === 'web' ? 160 : 120,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#EDE9FE',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    marginBottom: 8,
  },
  logoImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  // Responsive overrides for narrow/mobile screens
  heroSectionNarrow: {
    paddingVertical: 40,
  },
  heroTitleNarrow: {
    fontSize: 34,
    lineHeight: 42,
    marginBottom: 16,
  },
  heroButtonsNarrow: {
    flexDirection: 'column',
    gap: 12,
    alignItems: 'stretch',
    marginBottom: 36,
  },
  heroStatsNarrow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  statMiniNumberNarrow: {
    fontSize: 18,
  },
  statMiniLabelNarrow: {
    fontSize: 12,
  },
  // Stats section (large purple strip) narrow overrides
  statsContainerNarrow: {
    flexDirection: 'column',
    gap: 20,
    paddingVertical: 40,
    alignItems: 'center',
  },
  statNumberNarrow: {
    fontSize: 36,
  },
  statLabelNarrow: {
    fontSize: 14,
  },
  heroVisualNarrow: {
    alignItems: 'flex-start',
    width: '100%',
    marginTop: 12,
  },
  logoWrapperNarrow: {
    marginTop: 12,
  },
  creatorText: {
    fontSize: 14,
    color: '#64748B',
  },
});