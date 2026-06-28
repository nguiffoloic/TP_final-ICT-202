// Remplacez par l'adresse IP locale de votre machine hôte (pas localhost)
// Exemple : 'http://192.168.1.42:3000'
export const API_BASE_URL = 'http://192.168.1.100:3000';

export interface ContextReaderResponse {
  caption: string;
}

export interface VoiceToMemeResponse {
  transcription: string;
  caption: string;
}

export interface StatusRemixerResponse {
  caption: string;
}

export interface GenerateImageResponse {
  imageUrl: string;
}

export interface ApiError {
  error: string;
}

async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json();

  if (!response.ok) {
    const errorData = data as ApiError;
    throw new Error(errorData.error || 'Une erreur est survenue.');
  }

  return data as T;
}

export async function contextReader(text: string): Promise<ContextReaderResponse> {
  const response = await fetch(`${API_BASE_URL}/api/context-reader`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });

  return handleResponse<ContextReaderResponse>(response);
}

export async function voiceToMeme(audioUri: string, fileName: string): Promise<VoiceToMemeResponse> {
  const formData = new FormData();
  formData.append('audio', {
    uri: audioUri,
    type: 'audio/m4a',
    name: fileName,
  } as unknown as Blob);

  const response = await fetch(`${API_BASE_URL}/api/voice-to-meme`, {
    method: 'POST',
    body: formData,
  });

  return handleResponse<VoiceToMemeResponse>(response);
}

export async function statusRemixer(imageUri: string, fileName: string): Promise<StatusRemixerResponse> {
  const formData = new FormData();
  formData.append('image', {
    uri: imageUri,
    type: 'image/jpeg',
    name: fileName,
  } as unknown as Blob);

  const response = await fetch(`${API_BASE_URL}/api/status-remixer`, {
    method: 'POST',
    body: formData,
  });

  return handleResponse<StatusRemixerResponse>(response);
}

export async function generateImage(caption: string): Promise<GenerateImageResponse> {
  const response = await fetch(`${API_BASE_URL}/api/generate-image`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ caption }),
  });

  return handleResponse<GenerateImageResponse>(response);
}
