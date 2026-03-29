import type { Gender } from '../types/navigation';

export type MockUser = {
  id: string;
  name: string;
  age: number;
  gender: Gender;
  bio: string;
  image: string;
};

export const mockUsers: MockUser[] = [
  {
    id: 'u1',
    name: 'Aanya',
    age: 26,
    gender: 'female',
    bio: 'Product designer who likes coffee runs, intentional conversations, and weekend travel.',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'u2',
    name: 'Arjun',
    age: 27,
    gender: 'male',
    bio: 'Runner and product engineer who is into clean routines and weekend road trips.',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'u3',
    name: 'Mira',
    age: 27,
    gender: 'female',
    bio: 'Engineer who loves books, hikes, podcasts, and clear communication.',
    image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'u4',
    name: 'Vihaan',
    age: 29,
    gender: 'male',
    bio: 'Architect who likes jazz nights, coffee brews, and deep conversations.',
    image: 'https://images.unsplash.com/photo-1504593811423-6dd665756598?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'u5',
    name: 'Ira',
    age: 28,
    gender: 'female',
    bio: 'Startup operator who balances ambitious workdays with relaxed Sunday cooking.',
    image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'u6',
    name: 'Kabir',
    age: 30,
    gender: 'male',
    bio: 'Minimalist traveler who enjoys museums, indie cinema, and early morning cycling.',
    image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=900&q=80',
  },
];