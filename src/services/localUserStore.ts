import AsyncStorage from '@react-native-async-storage/async-storage';

type UserProfile = {
  id: string;
  name: string;
  age: number;
  bio: string;
  photos: string[];
};

const USER_PROFILE_KEY = 'otd:userProfile';

let localUser: UserProfile | null = null;

export async function saveLocalUser(profile: UserProfile) {
  localUser = profile;
  await AsyncStorage.setItem(USER_PROFILE_KEY, JSON.stringify(profile));
}

export function getLocalUser() {
  return localUser;
}

export async function loadLocalUser() {
  if (localUser) {
    return localUser;
  }

  const storedProfile = await AsyncStorage.getItem(USER_PROFILE_KEY);

  if (!storedProfile) {
    return null;
  }

  try {
    const parsedProfile = JSON.parse(storedProfile) as UserProfile;
    localUser = parsedProfile;
    return localUser;
  } catch {
    await AsyncStorage.removeItem(USER_PROFILE_KEY);
    return null;
  }
}

export async function clearLocalUser() {
  localUser = null;
  await AsyncStorage.removeItem(USER_PROFILE_KEY);
}