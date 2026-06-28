import React from 'react';
import {
  Image,
  ImageSourcePropType,
  StyleSheet,
  Text,
  View,
} from 'react-native';

interface MemeCardProps {
  caption: string;
  imageUri?: string | null;
  emoji?: string;
}

const MemeCard: React.FC<MemeCardProps> = ({
  caption,
  imageUri,
  emoji = '😂',
}) => {
  const hasImage = Boolean(imageUri);

  return (
    <View style={styles.card}>
      {hasImage ? (
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: imageUri! } as ImageSourcePropType}
            style={styles.image}
            resizeMode="cover"
          />
          <View style={styles.captionOverlay}>
            <Text style={styles.captionText}>{caption.toUpperCase()}</Text>
          </View>
        </View>
      ) : (
        <View style={styles.gradientFallback}>
          <Text style={styles.emoji}>{emoji}</Text>
          <Text style={styles.captionTextFallback}>{caption.toUpperCase()}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#2a2a2a',
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    aspectRatio: 1,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  captionOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingVertical: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  captionText: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '900',
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 1,
    textShadowColor: '#000000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
    fontFamily: 'System',
  },
  gradientFallback: {
    width: '100%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#1a0a2e',
    borderWidth: 2,
    borderColor: '#b040fb',
  },
  emoji: {
    fontSize: 64,
    marginBottom: 24,
  },
  captionTextFallback: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '900',
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    textShadowColor: '#000000',
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 6,
  },
});

export default MemeCard;
