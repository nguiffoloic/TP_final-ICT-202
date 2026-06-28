import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AudioRecorderPlayer from 'react-native-audio-recorder-player';
import {
  PERMISSIONS,
  RESULTS,
  check,
  request,
} from 'react-native-permissions';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { StackNavigationProp } from '@react-navigation/stack';
import RNFS from 'react-native-fs';
import Loader from '../components/Loader';
import { voiceToMeme } from '../services/api';
import { MainTabParamList, RootStackParamList } from '../navigation/AppNavigator';

type VoiceToMemeNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Voix'>,
  StackNavigationProp<RootStackParamList>
>;

interface VoiceToMemeScreenProps {
  navigation: VoiceToMemeNavigationProp;
}

const audioRecorderPlayer = new AudioRecorderPlayer();

const formatTime = (milliseconds: number): string => {
  const totalSeconds = Math.floor(milliseconds / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

const VoiceToMemeScreen: React.FC<VoiceToMemeScreenProps> = ({ navigation }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordTime, setRecordTime] = useState('00:00');
  const [audioPath, setAudioPath] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const recordListenerRef = useRef<ReturnType<typeof audioRecorderPlayer.addRecordBackListener> | null>(null);

  const requestMicrophonePermission = async () => {
    const permission =
      Platform.OS === 'ios'
        ? PERMISSIONS.IOS.MICROPHONE
        : PERMISSIONS.ANDROID.RECORD_AUDIO;

    const status = await check(permission);

    if (status === RESULTS.GRANTED) {
      setPermissionGranted(true);
      return;
    }

    const result = await request(permission);
    if (result === RESULTS.GRANTED) {
      setPermissionGranted(true);
    } else {
      Alert.alert(
        'Permission requise',
        'L\'accès au microphone est nécessaire pour enregistrer votre voix.',
      );
    }
  };

  useEffect(() => {
    requestMicrophonePermission();

    return () => {
      audioRecorderPlayer.removeRecordBackListener();
      audioRecorderPlayer.stopRecorder().catch(() => {});
    };
  }, []);

  const startRecording = async () => {
    if (!permissionGranted) {
      await requestMicrophonePermission();
      return;
    }

    try {
      const path = Platform.select({
        ios: `${RNFS.DocumentDirectoryPath}/recording.m4a`,
        android: `${RNFS.CachesDirectoryPath}/recording.m4a`,
      })!;

      await audioRecorderPlayer.startRecorder(path);
      recordListenerRef.current = audioRecorderPlayer.addRecordBackListener((e) => {
        setRecordTime(formatTime(e.currentPosition));
      });

      setAudioPath(path);
      setIsRecording(true);
      setRecordTime('00:00');
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de démarrer l\'enregistrement.');
    }
  };

  const stopRecording = async () => {
    try {
      await audioRecorderPlayer.stopRecorder();
      audioRecorderPlayer.removeRecordBackListener();
      setIsRecording(false);
    } catch (error) {
      Alert.alert('Erreur', 'Impossible d\'arrêter l\'enregistrement.');
    }
  };

  const handleSend = async () => {
    if (!audioPath) {
      Alert.alert('Attention', 'Enregistrez d\'abord un message vocal.');
      return;
    }

    setLoading(true);
    try {
      const uri = Platform.OS === 'android' ? `file://${audioPath}` : audioPath;
      const result = await voiceToMeme(uri, 'recording.m4a');
      navigation.navigate('Result', {
        caption: result.caption,
        transcription: result.transcription,
        source: 'voice',
      });
    } catch (error) {
      Alert.alert('Erreur', error instanceof Error ? error.message : 'Échec de l\'envoi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Voix → Meme</Text>
        <Text style={styles.subtitle}>
          Enregistrez votre voix et laissez l'IA créer un meme.
        </Text>

        <View style={styles.recorderContainer}>
          <View style={[styles.micCircle, isRecording && styles.micCircleActive]}>
            <Text style={styles.micIcon}>🎤</Text>
          </View>

          <Text style={styles.timer}>{recordTime}</Text>
          <Text style={styles.status}>
            {isRecording ? 'Enregistrement en cours...' : audioPath ? 'Prêt à envoyer' : 'Appuyez pour enregistrer'}
          </Text>

          <View style={styles.recordButtons}>
            {!isRecording ? (
              <TouchableOpacity
                style={styles.recordButton}
                onPress={startRecording}
                activeOpacity={0.8}>
                <Text style={styles.recordButtonText}>● Enregistrer</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.recordButton, styles.stopButton]}
                onPress={stopRecording}
                activeOpacity={0.8}>
                <Text style={styles.recordButtonText}>■ Arrêter</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {loading ? (
          <Loader message="Transcription et génération..." />
        ) : (
          <TouchableOpacity
            style={[styles.sendButton, !audioPath && styles.buttonDisabled]}
            onPress={handleSend}
            activeOpacity={0.8}
            disabled={!audioPath || isRecording}>
            <Text style={styles.sendButtonText}>Envoyer et générer</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0d0d0d',
  },
  content: {
    flex: 1,
    padding: 24,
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
    marginBottom: 32,
    lineHeight: 22,
  },
  recorderContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#1a1a1a',
    borderWidth: 3,
    borderColor: '#b040fb',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  micCircleActive: {
    borderColor: '#ff2d78',
    backgroundColor: '#2a0a1a',
  },
  micIcon: {
    fontSize: 48,
  },
  timer: {
    fontSize: 42,
    fontWeight: '800',
    color: '#ffffff',
    fontVariant: ['tabular-nums'],
    marginBottom: 8,
  },
  status: {
    fontSize: 15,
    color: '#888888',
    marginBottom: 32,
  },
  recordButtons: {
    marginBottom: 32,
  },
  recordButton: {
    backgroundColor: '#b040fb',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  stopButton: {
    backgroundColor: '#ff2d78',
  },
  recordButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  sendButton: {
    backgroundColor: '#ff2d78',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  sendButtonText: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '800',
  },
});

export default VoiceToMemeScreen;
