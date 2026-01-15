import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

export interface BiodataFormData {
  fullName: string;
  email: string;
  phone: string;
  birthDate: string;
  address: string;
  isVerified: boolean;
  isPublic: boolean;
  acceptTerms: boolean;
}

interface BiodataContextType {
  formData: BiodataFormData;
  updateFormData: (data: Partial<BiodataFormData>) => void;
  saveFormData: () => Promise<void>;
  loadFormData: () => Promise<void>;
  resetFormData: () => void;
}

const BiodataContext = createContext<BiodataContextType | undefined>(undefined);

const BIODATA_STORAGE_KEY = 'USER_BIODATA';

const defaultBiodataData: BiodataFormData = {
  fullName: '',
  email: '',
  phone: '',
  birthDate: '',
  address: '',
  isVerified: false,
  isPublic: true,
  acceptTerms: false,
};

export function BiodataProvider({ children }: { children: React.ReactNode }) {
  const [formData, setFormData] = useState<BiodataFormData>(defaultBiodataData);

  // Load biodata from AsyncStorage on mount
  useEffect(() => {
    loadFormData();
  }, []);

  const loadFormData = async () => {
    try {
      const savedData = await AsyncStorage.getItem(BIODATA_STORAGE_KEY);
      if (savedData) {
        const parsedData = JSON.parse(savedData);
        setFormData({ ...defaultBiodataData, ...parsedData });
      }
    } catch (error) {
      console.error('Error loading biodata:', error);
    }
  };

  const updateFormData = (data: Partial<BiodataFormData>) => {
    setFormData((prev) => ({ ...prev, ...data }));
  };

  const saveFormData = async () => {
    try {
      await AsyncStorage.setItem(BIODATA_STORAGE_KEY, JSON.stringify(formData));
    } catch (error) {
      console.error('Error saving biodata:', error);
      throw error;
    }
  };

  const resetFormData = () => {
    setFormData(defaultBiodataData);
  };

  const value: BiodataContextType = {
    formData,
    updateFormData,
    saveFormData,
    loadFormData,
    resetFormData,
  };

  return (
    <BiodataContext.Provider value={value}>
      {children}
    </BiodataContext.Provider>
  );
}

export function useBiodataForm() {
  const context = useContext(BiodataContext);
  if (context === undefined) {
    throw new Error('useBiodataForm must be used within BiodataProvider');
  }
  return context;
}
