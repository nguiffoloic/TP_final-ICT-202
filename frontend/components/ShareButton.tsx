import React from 'react';
import { Alert, Share, StyleSheet, Text, TouchableOpacity } from 'react-native';

interface ShareButtonProps {
  caption: string;
  imageUri?: string | null;
}

const ShareButton: React.FC<ShareButtonProps> = ({ caption, imageUri }) => {
  const handleShare = async () => {
    try {
      const message = imageUri
        ? `🔥 Mon meme : "${caption}"\n${imageUri}`
        : `🔥 Mon meme : "${caption}"`;

      await Share.share({ message, title: 'Partager mon meme' });
    } catch (error) {
      Alert.alert('Erreur', 'Impossible de partager le meme.');
    }
  };

  return (
    <TouchableOpacity
      style={styles.button}
      onPress={handleShare}
      activeOpacity={0.75}>
      <Text style={styles.buttonText}>📤 Partager</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#2a2a2a',
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#b040fb',
    alignItems: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
});

export default ShareButton;
