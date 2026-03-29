export type RootStackParamList = {
  Splash: undefined;
  Welcome: undefined;
  Login: undefined;
  CreateProfile: undefined;
  Location: undefined;
  Swipe: undefined;
  Matches: undefined;
  Chat: { matchId: string; matchName: string };
  Profile: undefined;
  Settings: undefined;
};

export type Gender = 'male' | 'female' | 'other';
export type InterestedIn = 'male' | 'female' | 'both';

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