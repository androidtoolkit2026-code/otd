type User = {
  id: string;
  name: string;
  age: number;
  gender: string;
  interestedIn: string;
  bio: string;
  image: string;
};

export const dummyUsers: User[] = [
  {
    id: 'u1',
    name: 'Aanya',
    age: 26,
    gender: 'female',
    interestedIn: 'male',
    bio: 'Product designer who loves cafe hopping, candid conversations, and weekend getaways.',
    image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'u2',
    name: 'Arjun',
    age: 27,
    gender: 'male',
    interestedIn: 'female',
    bio: 'Runner and product engineer who likes road trips, podcasts, and clean routines.',
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'u3',
    name: 'Mira',
    age: 28,
    gender: 'female',
    interestedIn: 'both',
    bio: 'Engineer into books, mountain trails, and deep talks over slow coffee.',
    image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'u4',
    name: 'Vihaan',
    age: 29,
    gender: 'male',
    interestedIn: 'female',
    bio: 'Architect who enjoys jazz nights, city walks, and intentional dating.',
    image: 'https://images.unsplash.com/photo-1504593811423-6dd665756598?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'u5',
    name: 'Ira',
    age: 25,
    gender: 'female',
    interestedIn: 'male',
    bio: 'Startup operator balancing ambitious workdays with relaxed cooking Sundays.',
    image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=900&q=80',
  },
  {
    id: 'u6',
    name: 'Kabir',
    age: 30,
    gender: 'male',
    interestedIn: 'both',
    bio: 'Minimalist traveler into museums, indie films, and early morning cycling.',
    image: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=900&q=80',
  },
];