/**
 * Enhanced theme system with light/dark mode support
 * Colors harmonized with jadwal_kuliah.tsx design
 */

export type ThemeMode = 'light' | 'dark';

export const AppTheme = {
  light: {
    // Primary colors (Blue theme from jadwal_kuliah.tsx)
    primary: '#3B82F6',
    primaryDark: '#1E40AF',
    primaryLight: '#60A5FA',
    
    // Background & Surface
    background: '#FFFFFF',
    surface: '#F8FAFC',
    surfaceSecondary: '#F0F9FF',
    
    // Text colors
    text: '#111827',
    textSecondary: '#374151',
    textTertiary: '#6B7280',
    textDisabled: '#9CA3AF',
    
    // Status & Semantic
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',
    
    // Borders & Dividers
    border: '#E5E7EB',
    borderLight: '#F1F5F9',
    divider: '#F1F5F9',
    
    // Icon & Interactive
    icon: '#687076',
    iconSecondary: '#9CA3AF',
    tint: '#3B82F6',
  },
  dark: {
    // Primary colors (Blue theme adjusted for dark mode)
    primary: '#60A5FA',
    primaryDark: '#3B82F6',
    primaryLight: '#93C5FD',
    
    // Background & Surface
    background: '#0F172A',
    surface: '#1E293B',
    surfaceSecondary: '#334155',
    
    // Text colors
    text: '#F1F5F9',
    textSecondary: '#CBD5E1',
    textTertiary: '#94A3B8',
    textDisabled: '#64748B',
    
    // Status & Semantic
    success: '#34D399',
    warning: '#FBBF24',
    error: '#F87171',
    info: '#60A5FA',
    
    // Borders & Dividers
    border: '#475569',
    borderLight: '#334155',
    divider: '#334155',
    
    // Icon & Interactive
    icon: '#9BA1A6',
    iconSecondary: '#64748B',
    tint: '#60A5FA',
  },
};

export const getTheme = (mode: ThemeMode) => AppTheme[mode];
