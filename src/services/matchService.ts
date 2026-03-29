import AsyncStorage from '@react-native-async-storage/async-storage';

type User = {
  id: string;
  name: string;
  age: number;
  bio: string;
  image: string;
};

type UserProfile = {
  id: string;
  name: string;
  age: number;
  bio: string;
  photos: string[];
};

const SWIPE_DATA_KEY = 'otd:swipeData';

type StoredUser = {
  id: string;
  name: string;
  age: number;
  bio: string;
  image: string;
};

type SwipeDataStore = {
  users: Record<string, StoredUser>;
  likes: Record<string, Record<string, string>>;
  swipes: Record<string, Record<string, SwipeRecord>>;
  matches: Record<string, MatchRecord>;
};

type SwipeDirection = 'left' | 'right';

type SwipeRecord = {
  direction: SwipeDirection;
  swipedAt: string;
};

export type MatchRecord = {
  id: string;
  users: [string, string];
  createdAt: string;
};

export type MatchResult = {
  isMatch: boolean;
  match: MatchRecord | null;
};

const EMPTY_STORE: SwipeDataStore = {
  users: {},
  likes: {},
  swipes: {},
  matches: {},
};

function normalizeUser(user: User | UserProfile): StoredUser {
  if ('image' in user) {
    return {
      id: user.id,
      name: user.name,
      age: user.age,
      bio: user.bio,
      image: user.image,
    };
  }

  return {
    id: user.id,
    name: user.name,
    age: user.age,
    bio: user.bio,
    image: user.photos[0] ?? '',
  };
}

async function getSwipeStore(): Promise<SwipeDataStore> {
  const raw = await AsyncStorage.getItem(SWIPE_DATA_KEY);

  if (!raw) {
    return EMPTY_STORE;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<SwipeDataStore>;

    return {
      users: parsed.users ?? {},
      likes: parsed.likes ?? {},
      swipes: parsed.swipes ?? {},
      matches: parsed.matches ?? {},
    };
  } catch {
    await AsyncStorage.removeItem(SWIPE_DATA_KEY);
    return EMPTY_STORE;
  }
}

async function saveSwipeStore(store: SwipeDataStore) {
  await AsyncStorage.setItem(SWIPE_DATA_KEY, JSON.stringify(store));
}

function getMatchKey(userAId: string, userBId: string) {
  return [userAId, userBId].sort().join('__');
}

export async function getSwipedUserIdsForUser(userId: string): Promise<string[]> {
  const store = await getSwipeStore();
  return Object.keys(store.swipes[userId] ?? {});
}

export async function saveSwipeAction(
  userA: User | UserProfile,
  userB: User | UserProfile,
  direction: SwipeDirection,
) {
  const store = await getSwipeStore();

  const fromUser = normalizeUser(userA);
  const toUser = normalizeUser(userB);

  store.users[fromUser.id] = fromUser;
  store.users[toUser.id] = toUser;

  if (!store.swipes[fromUser.id]) {
    store.swipes[fromUser.id] = {};
  }

  store.swipes[fromUser.id][toUser.id] = {
    direction,
    swipedAt: new Date().toISOString(),
  };

  await saveSwipeStore(store);
}

export async function saveLikeAndCheckMatch(
  userA: User | UserProfile,
  userB: User | UserProfile,
): Promise<MatchResult> {
  const store = await getSwipeStore();

  const fromUser = normalizeUser(userA);
  const toUser = normalizeUser(userB);

  store.users[fromUser.id] = fromUser;
  store.users[toUser.id] = toUser;

  if (!store.swipes[fromUser.id]) {
    store.swipes[fromUser.id] = {};
  }

  store.swipes[fromUser.id][toUser.id] = {
    direction: 'right',
    swipedAt: new Date().toISOString(),
  };

  if (!store.likes[fromUser.id]) {
    store.likes[fromUser.id] = {};
  }

  store.likes[fromUser.id][toUser.id] = new Date().toISOString();

  const hasMutualLike = Boolean(store.likes[toUser.id]?.[fromUser.id]);

  if (!hasMutualLike) {
    await saveSwipeStore(store);
    return { isMatch: false, match: null };
  }

  const matchKey = getMatchKey(fromUser.id, toUser.id);
  const existingMatch = store.matches[matchKey];

  if (existingMatch) {
    await saveSwipeStore(store);
    return { isMatch: true, match: existingMatch };
  }

  const match: MatchRecord = {
    id: `match-${matchKey}`,
    users: [fromUser.id, toUser.id],
    createdAt: new Date().toISOString(),
  };

  store.matches[matchKey] = match;
  await saveSwipeStore(store);

  return { isMatch: true, match };
}
