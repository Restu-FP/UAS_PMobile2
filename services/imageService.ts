import * as ImagePicker from 'expo-image-picker';

export interface SelectedImage {
  uri: string;
  name?: string;
  type?: string;
}

export const imageService = {
  // Request permission untuk media library
  async requestMediaLibraryPermission() {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Error requesting media library permission:', error);
      return false;
    }
  },

  // Request permission untuk camera
  async requestCameraPermission() {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Error requesting camera permission:', error);
      return false;
    }
  },

  // Pick image dari gallery
  async pickImageFromGallery(): Promise<SelectedImage | null> {
    try {
      console.log('[imageService] pickImageFromGallery started');
      
      // Cek permission
      const hasPermission = await this.requestMediaLibraryPermission();
      if (!hasPermission) {
        console.warn('[imageService] Media library permission denied');
        throw new Error('Permission denied for media library access');
      }

      // Launch image picker
      console.log('[imageService] Launching image library picker');
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      console.log('[imageService] Image picker result:', {
        canceled: result.canceled,
        assetCount: result.assets?.length || 0,
      });

      if (result.canceled) {
        console.log('[imageService] Image picker was canceled by user');
        return null;
      }

      if (!result.assets || result.assets.length === 0) {
        console.warn('[imageService] No assets returned from picker');
        return null;
      }

      const asset = result.assets[0];
      const selectedImage: SelectedImage = {
        uri: asset.uri,
        name: asset.fileName || `photo_${Date.now()}`,
        type: asset.type,
      };

      console.log('[imageService] Image selected:', selectedImage.uri);
      return selectedImage;
    } catch (error) {
      console.error('[imageService] Error picking image from gallery:', error);
      throw error;
    }
  },

  // Ambil foto dengan kamera
  async takePhotoWithCamera(): Promise<SelectedImage | null> {
    try {
      console.log('[imageService] takePhotoWithCamera started');

      // Cek permission
      const hasPermission = await this.requestCameraPermission();
      if (!hasPermission) {
        console.warn('[imageService] Camera permission denied');
        throw new Error('Permission denied for camera access');
      }

      // Launch camera
      console.log('[imageService] Launching camera');
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      console.log('[imageService] Camera result:', {
        canceled: result.canceled,
        assetCount: result.assets?.length || 0,
      });

      if (result.canceled) {
        console.log('[imageService] Camera was canceled by user');
        return null;
      }

      if (!result.assets || result.assets.length === 0) {
        console.warn('[imageService] No assets returned from camera');
        return null;
      }

      const asset = result.assets[0];
      const takenPhoto: SelectedImage = {
        uri: asset.uri,
        name: asset.fileName || `photo_${Date.now()}`,
        type: asset.type,
      };

      console.log('[imageService] Photo taken:', takenPhoto.uri);
      return takenPhoto;
    } catch (error) {
      console.error('[imageService] Error taking photo with camera:', error);
      throw error;
    }
  },
};
