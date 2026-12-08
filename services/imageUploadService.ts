import * as ImagePicker from 'expo-image-picker';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { firebaseStorage, isFirebaseConfigured } from '@/firebase/config';

export async function pickMultiplePropertyImages(maxSelection: number = 6): Promise<string[]> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    throw new Error('Photo library permission is required to select property photos.');
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: true,
    selectionLimit: maxSelection,
    quality: 0.8,
  });

  if (result.canceled || !result.assets) {
    return [];
  }

  return result.assets.map((asset) => asset.uri);
}

export async function capturePropertyImage(): Promise<string | null> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    throw new Error('Camera permission is required to capture a photo.');
  }

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images'],
    quality: 0.8,
  });

  if (result.canceled || !result.assets?.[0]) {
    return null;
  }

  return result.assets[0].uri;
}

export async function uploadPropertyPhotos(
  ownerId: string,
  localOrRemoteUris: string[]
): Promise<string[]> {
  if (!isFirebaseConfigured || !firebaseStorage) {
    // In local Sandbox mode, keep URIs directly so gallery works offline/instantly
    return localOrRemoteUris;
  }

  const uploadedUrls: string[] = [];
  for (let i = 0; i < localOrRemoteUris.length; i += 1) {
    const uri = localOrRemoteUris[i];
    if (uri.startsWith('https://') || uri.startsWith('http://')) {
      uploadedUrls.push(uri);
      continue;
    }

    const response = await fetch(uri);
    const blob = await response.blob();
    const filename = `pg_${Date.now()}_${i}.jpg`;
    const storageRef = ref(firebaseStorage, `pg-photos/${ownerId}/${filename}`);
    await uploadBytes(storageRef, blob);
    const downloadUrl = await getDownloadURL(storageRef);
    uploadedUrls.push(downloadUrl);
  }

  return uploadedUrls;
}
