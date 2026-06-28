import React from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { CompositeNavigationProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { MainTabParamList, RootStackParamList } from '../navigation/AppNavigator';

type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Accueil'>,
  StackNavigationProp<RootStackParamList>
>;

interface HomeScreenProps {
  navigation: HomeScreenNavigationProp;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const quickActions = [
    { label: '📝 Texte → Meme', tab: 'Texte' as const },
    { label: '🎤 Voix → Meme', tab: 'Voix' as const },
    { label: '🖼️ Image → Meme', tab: 'Image' as const },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>MemeGen</Text>
          <Text style={styles.subtitle}>Générateur de Memes Multimodal</Text>
          <Text style={styles.description}>
            Transformez du texte, de la voix ou une image en memes hilarants grâce à l'IA.
          </Text>
        </View>

        <View style={styles.actionsContainer}>
          {quickActions.map((action) => (
            <TouchableOpacity
              key={action.tab}
              style={styles.actionButton}
              activeOpacity={0.8}
              onPress={() => navigation.navigate(action.tab)}>
              <Text style={styles.actionButtonText}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Propulsé par GPT-4o, Whisper & DALL-E 3
          </Text>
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
    flexGrow: 1,
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  title: {
    fontSize: 48,
    fontWeight: '900',
    color: '#b040fb',
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 18,
    color: '#ff2d78',
    fontWeight: '700',
    marginTop: 8,
    textAlign: 'center',
  },
  description: {
    fontSize: 15,
    color: '#aaaaaa',
    marginTop: 16,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 16,
  },
  actionsContainer: {
    gap: 16,
  },
  actionButton: {
    backgroundColor: '#1a1a1a',
    paddingVertical: 18,
    paddingHorizontal: 24,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#b040fb',
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '700',
  },
  footer: {
    marginTop: 48,
    alignItems: 'center',
  },
  footerText: {
    color: '#666666',
    fontSize: 13,
  },
});

export default HomeScreen;
