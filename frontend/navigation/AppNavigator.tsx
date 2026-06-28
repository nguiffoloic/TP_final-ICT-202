import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '../screens/HomeScreen';
import ContextReaderScreen from '../screens/ContextReaderScreen';
import VoiceToMemeScreen from '../screens/VoiceToMemeScreen';
import StatusRemixerScreen from '../screens/StatusRemixerScreen';
import ResultScreen from '../screens/ResultScreen';

export type MainTabParamList = {
  Accueil: undefined;
  Texte: undefined;
  Voix: undefined;
  Image: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  Result: {
    caption: string;
    imageUri?: string;
    transcription?: string;
    source: 'text' | 'voice' | 'image';
  };
};

const Tab = createBottomTabNavigator<MainTabParamList>();
const Stack = createStackNavigator<RootStackParamList>();

const darkTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#b040fb',
    background: '#0d0d0d',
    card: '#1a1a1a',
    text: '#ffffff',
    border: '#2a2a2a',
    notification: '#ff2d78',
  },
};

const MainTabs: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#1a1a1a' },
        headerTintColor: '#ffffff',
        headerTitleStyle: { fontWeight: '700' },
        tabBarStyle: {
          backgroundColor: '#1a1a1a',
          borderTopColor: '#2a2a2a',
        },
        tabBarActiveTintColor: '#b040fb',
        tabBarInactiveTintColor: '#666666',
      }}>
      <Tab.Screen
        name="Accueil"
        component={HomeScreen}
        options={{ tabBarLabel: 'Accueil', tabBarIcon: () => null }}
      />
      <Tab.Screen
        name="Texte"
        component={ContextReaderScreen}
        options={{ title: 'Texte → Meme', tabBarLabel: 'Texte', tabBarIcon: () => null }}
      />
      <Tab.Screen
        name="Voix"
        component={VoiceToMemeScreen}
        options={{ title: 'Voix → Meme', tabBarLabel: 'Voix', tabBarIcon: () => null }}
      />
      <Tab.Screen
        name="Image"
        component={StatusRemixerScreen}
        options={{ title: 'Image → Meme', tabBarLabel: 'Image', tabBarIcon: () => null }}
      />
    </Tab.Navigator>
  );
};

const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer theme={darkTheme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#1a1a1a' },
          headerTintColor: '#ffffff',
          headerTitleStyle: { fontWeight: '700' },
          cardStyle: { backgroundColor: '#0d0d0d' },
        }}>
        <Stack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Result"
          component={ResultScreen}
          options={{ title: 'Résultat' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
