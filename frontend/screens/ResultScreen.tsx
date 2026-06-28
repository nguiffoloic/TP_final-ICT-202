import React, { useState } from 'react';
import {
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import MemeCard from '../components/MemeCard';
import ShareButton from '../components/ShareButton';
import Loader from '../components/Loader';
import { generateImage } from '../services/api';
import { RootStackParamList } from '../navigation/AppNavigator';

type ResultScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Result'>;
type ResultScreenRouteProp = RouteProp<RootStackParamList, 'Result'>;

interface ResultScreenProps {
  navigation: ResultScreenNavigationProp;
  route: ResultScreenRouteProp;
}

const SOURCE_EMOJI: Record<string, string> = {
  text: '📝',
  voice: '🎤',
  image: '🖼️',
};

const ResultScreen: React.FC<ResultScreenProps> = ({ navigation, route }) => {
  const { caption, imageUri: initialImageUri, transcription, source } = route.params;
  const [imageUri, setImageUri] = useState<string | null>(initialImageUri || null);
  const [generating, setGenerating] = useState(false);

  const emoji = SOURCE_EMOJI[source] || '😂';

  const handleGenerateImage = async () => {
    setGenerating(true);
    try {
      const result = await generateImage(caption);
      setImageUri(result.imageUrl);
    } catch (error) {
      Alert.alert('Erreur', error instanceof Error ? error.message : 'Échec de la génération d\'image.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Votre Meme</Text>

        <MemeCard caption={caption} imageUri={imageUri} emoji={emoji} />

        {transcription ? (
          <View style={styles.transcriptionBox}>
            <Text style={styles.transcriptionLabel}>Transcription :</Text>
            <Text style={styles.transcriptionText}>{transcription}</Text>
          </View>
        ) : null}

        <View style={styles.actions}>
          {generating ? (
            <Loader message="Génération de l'image IA..." />
          ) : (
            <TouchableOpacity
              style={styles.generateButton}
              onPress={handleGenerateImage}
              activeOpacity={0.8}>
              <Text style={styles.generateButtonText}>✨ Générer une image IA</Text>
            </TouchableOpacity>
          )}

          <ShareButton caption={caption} imageUri={imageUri} />

          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}>
            <Text style={styles.backButtonText}>← Retour</Text>
          </TouchableOpacity>
        </View>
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
    marginBottom: 24,
    textAlign: 'center',
  },
  transcriptionBox: {
    backgroundColor: '#1a1a1a',
    borderRadius: 12,
    padding: 16,
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#333333',
  },
  transcriptionLabel: {
    color: '#b040fb',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 6,
  },
  transcriptionText: {
    color: '#cccccc',
    fontSize: 15,
    lineHeight: 22,
    fontStyle: 'italic',
  },
  actions: {
    marginTop: 24,
    gap: 12,
  },
  generateButton: {
    backgroundColor: '#b040fb',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  generateButtonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '800',
  },
  backButton: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  backButtonText: {
    color: '#888888',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ResultScreen;
