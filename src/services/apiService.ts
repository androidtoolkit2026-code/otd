import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const BASE_URL = 'http://10.0.2.2:5000/api';

const TOKEN_KEY = 'otd:authToken';

async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY);
}

async function saveToken(token: string): Promise<void> {
  await AsyncStorage.setItem(TOKEN_KEY, token);
}

async function removeToken(): Promise<void> {
  await AsyncStorage.removeItem(TOKEN_KEY);
}

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message =
      error.response?.data?.message || error.message || 'Request failed';
    throw new Error(message);
  },
);

export type RegisterPayload = {
  username: string;
  password: string;
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  interestedIn: 'male' | 'female' | 'both';
  bio?: string;
  images?: string[];
};

export type LoginPayload = {
  username: string;
  password: string;
};

export type UpdateProfilePayload = {
  name?: string;
  age?: number;
  bio?: string;
  images?: string[];
};

export type ApiUser = {
  _id: string;
  username: string;
  name: string;
  age: number;
  gender: string;
  interestedIn: string;
  bio: string;
  images: string[];
  location?: {
    type: string;
    coordinates: number[];
  };
};

export async function registerUser(payload: RegisterPayload) {
  return api.post('/auth/register', payload);
}

export async function loginUser(payload: LoginPayload) {
  const data: any = await api.post('/auth/login', payload);
  await saveToken(data.token);
  return data;
}

export async function getUsers(): Promise<ApiUser[]> {
  return api.get('/users') as any;
}

export async function likeUser(targetUserId: string): Promise<{ match: boolean; matchedUser?: ApiUser }> {
  return api.post(`/users/like/${targetUserId}`) as any;
}

export async function getMatches() {
  return api.get('/users/matches') as any;
}

export async function getProfile(): Promise<ApiUser> {
  return api.get('/users/profile') as any;
}

export async function updateProfile(payload: UpdateProfilePayload): Promise<ApiUser> {
  return api.put('/users/profile', payload) as any;
}

export async function updateLocation(latitude: number, longitude: number): Promise<ApiUser> {
  return api.put('/users/location', { latitude, longitude }) as any;
}

export async function logoutUser(): Promise<void> {
  await removeToken();
}

export async function uploadPhoto(uri: string, fileName: string, type: string): Promise<string> {
  const formData = new FormData();
  formData.append('photo', { uri, name: fileName, type } as any);

  const data: any = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.url;
}

export { getToken, saveToken, removeToken };
