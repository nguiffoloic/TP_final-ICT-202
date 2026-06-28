import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import Loader from '../components/Loader';
import { contextReader } from '../services/api';
import { MainTabParamList, RootStackParamList } from '../navigation/AppNavigator';

type ContextReaderNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Texte'>,
  StackNavigationProp<RootStackParamList>
>;

interface ContextReaderScreenProps {
  navigation: ContextReaderNavigationProp;
}

const ContextReaderScreen: React.FC<ContextReaderScreenProps> = ({ navigation }) => {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!text.trim()) {
      Alert.alert('Attention', 'Veuillez saisir un texte ou une conversation.');
      return;
    }

    setLoading(true);
    try {
      const result = await contextReader(text.trim());
      navigation.navigate('Result', {
        caption: result.caption,
        source: 'text',
      });
    } catch (error) {
      Alert.alert('Erreur', error instanceof Error ? error.message : 'Échec de la génération.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Texte → Meme</Text>
          <Text style={styles.subtitle}>
            Collez une conversation, un contexte ou n'importe quel texte.
          </Text>

          <TextInput
            style={styles.textInput}
            placeholder="Ex: Mon collègue a encore oublié sa réunion..."
            placeholderTextColor="#666666"
            multiline
            numberOfLines={8}
            textAlignVertical="top"
            value={text}
            onChangeText={setText}
          />

          {loading ? (
            <Loader message="Génération du meme..." />
          ) : (
            <TouchableOpacity
              style={[styles.button, !text.trim() && styles.buttonDisabled]}
              onPress={handleGenerate}
              activeOpacity={0.8}
              disabled={!text.trim()}>
              <Text style={styles.buttonText}>Générer le meme</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0d0d0d',
  },
  flex: {
    flex: 1,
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
  textInput: {
    backgroundColor: '#1a1a1a',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#333333',
    color: '#ffffff',
    fontSize: 16,
    padding: 16,
    minHeight: 180,
    marginBottom: 24,
  },
  button: {
    backgroundColor: '#ff2d78',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '800',
  },
});

export default ContextReaderScreen;
