import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import ImagePicker from 'react-native-image-crop-picker';
import {
  PERMISSIONS,
  RESULTS,
  check,
  request,
  requestMultiple,
} from 'react-native-permissions';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import Loader from '../components/Loader';
import { statusRemixer } from '../services/api';
import { MainTabParamList, RootStackParamList } from '../navigation/AppNavigator';

type StatusRemixerNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Image'>,
  StackNavigationProp<RootStackParamList>
>;

interface StatusRemixerScreenProps {
  navigation: StatusRemixerNavigationProp;
}

interface SelectedImage {
  uri: string;
  fileName: string;
}

const StatusRemixerScreen: React.FC<StatusRemixerScreenProps> = ({ navigation }) => {
  const [selectedImage, setSelectedImage] = useState<SelectedImage | null>(null);
  const [loading, setLoading] = useState(false);
  const [permissionsReady, setPermissionsReady] = useState(false);

  const requestPermissions = async () => {
    if (Platform.OS === 'ios') {
      const cameraStatus = await check(PERMISSIONS.IOS.CAMERA);
      const photoStatus = await check(PERMISSIONS.IOS.PHOTO_LIBRARY);

      if (cameraStatus !== RESULTS.GRANTED) {
        await request(PERMISSIONS.IOS.CAMERA);
      }
      if (photoStatus !== RESULTS.GRANTED) {
        await request(PERMISSIONS.IOS.PHOTO_LIBRARY);
      }
    } else {
      const results = await requestMultiple([
        PERMISSIONS.ANDROID.CAMERA,
        PERMISSIONS.ANDROID.READ_MEDIA_IMAGES,
        PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE,
      ]);

      const hasAccess = Object.values(results).some(
        (status) => status === RESULTS.GRANTED || status === RESULTS.LIMITED,
      );

      if (!hasAccess) {
        Alert.alert(
          'Permissions requises',
          'L\'accès à la caméra et à la galerie est nécessaire.',
        );
      }
    }

    setPermissionsReady(true);
  };

  useEffect(() => {
    requestPermissions();
  }, []);

  const handlePickFromGallery = async () => {
    try {
      const image = await ImagePicker.openPicker({
        width: 1024,
        height: 1024,
        cropping: false,
        mediaType: 'photo',
      });

      setSelectedImage({
        uri: image.path,
        fileName: image.filename || `image_${Date.now()}.jpg`,
      });
    } catch (error) {
      const err = error as { code?: string };
      if (err.code !== 'E_PICKER_CANCELLED') {
        Alert.alert('Erreur', 'Impossible d\'accéder à la galerie.');
      }
    }
  };

  const handleOpenCamera = async () => {
    try {
      const image = await ImagePicker.openCamera({
        width: 1024,
        height: 1024,
        cropping: false,
        mediaType: 'photo',
      });

      setSelectedImage({
        uri: image.path,
        fileName: image.filename || `photo_${Date.now()}.jpg`,
      });
    } catch (error) {
      const err = error as { code?: string };
      if (err.code !== 'E_PICKER_CANCELLED') {
        Alert.alert('Erreur', 'Impossible d\'accéder à la caméra.');
      }
    }
  };

  const handleRemix = async () => {
    if (!selectedImage) {
      Alert.alert('Attention', 'Sélectionnez ou capturez une image d\'abord.');
      return;
    }

    setLoading(true);
    try {
      const uri =
        Platform.OS === 'android' && !selectedImage.uri.startsWith('file://')
          ? `file://${selectedImage.uri}`
          : selectedImage.uri;

      const result = await statusRemixer(uri, selectedImage.fileName);
      navigation.navigate('Result', {
        caption: result.caption,
        imageUri: selectedImage.uri,
        source: 'image',
      });
    } catch (error) {
      Alert.alert('Erreur', error instanceof Error ? error.message : 'Échec du remix.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Image → Meme</Text>
        <Text style={styles.subtitle}>
          Importez une photo ou capturez un moment à remixer en meme.
        </Text>

        <View style={styles.pickButtons}>
          <TouchableOpacity
            style={styles.pickButton}
            onPress={handlePickFromGallery}
            activeOpacity={0.8}
            disabled={!permissionsReady}>
            <Text style={styles.pickButtonText}>🖼️ Galerie</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.pickButton, styles.cameraButton]}
            onPress={handleOpenCamera}
            activeOpacity={0.8}
            disabled={!permissionsReady}>
            <Text style={styles.pickButtonText}>📷 Caméra</Text>
          </TouchableOpacity>
        </View>

        {selectedImage ? (
          <View style={styles.previewContainer}>
            <Image
              source={{ uri: selectedImage.uri }}
              style={styles.preview}
              resizeMode="cover"
            />
            <TouchableOpacity
              style={styles.clearButton}
              onPress={() => setSelectedImage(null)}
              activeOpacity={0.8}>
              <Text style={styles.clearButtonText}>✕ Supprimer</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderEmoji}>🖼️</Text>
            <Text style={styles.placeholderText}>Aucune image sélectionnée</Text>
          </View>
        )}

        {loading ? (
          <Loader message="Analyse de l'image..." />
        ) : (
          <TouchableOpacity
            style={[styles.remixButton, !selectedImage && styles.buttonDisabled]}
            onPress={handleRemix}
            activeOpacity={0.8}
            disabled={!selectedImage}>
            <Text style={styles.remixButtonText}>Remixer en meme</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0d0d0d',
  },
  content: {
    padding: 24,
    flexGrow: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#b040fb',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: '#aaaaaa',
    marginBottom: 24,
    lineHeight: 22,
  },
  pickButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  pickButton: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#b040fb',
    alignItems: 'center',
  },
  cameraButton: {
    borderColor: '#ff2d78',
  },
  pickButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  previewContainer: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#333333',
  },
  preview: {
    width: '100%',
    aspectRatio: 1,
  },
  clearButton: {
    backgroundColor: '#2a2a2a',
    paddingVertical: 10,
    alignItems: 'center',
  },
  clearButtonText: {
    color: '#ff2d78',
    fontWeight: '600',
  },
  placeholder: {
    aspectRatio: 1,
    backgroundColor: '#1a1a1a',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#333333',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  placeholderEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  placeholderText: {
    color: '#666666',
    fontSize: 15,
  },
  remixButton: {
    backgroundColor: '#ff2d78',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  remixButtonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '800',
  },
});

export default StatusRemixerScreen;
