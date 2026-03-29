import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Animated, Dimensions, Easing, Image, ImageBackground, Modal, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Swiper from 'react-native-deck-swiper';
import LinearGradient from 'react-native-linear-gradient';

import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenBackdrop } from '../components/ScreenBackdrop';
import { getUsers, likeUser, logoutUser, getProfile } from '../services/apiService';
import type { ApiUser } from '../services/apiService';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import type { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Swipe'>;

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CARD_WIDTH = Math.min(SCREEN_WIDTH * 0.92, 430);
const CARD_HEIGHT = Math.round(SCREEN_HEIGHT * 0.8);
const SWIPE_DEBOUNCE_MS = 500;

function getInitials(name: string) {
  const segments = name.trim().split(/\s+/).filter(Boolean);

  if (!segments.length) {
    return '?';
  }

  if (segments.length === 1) {
    return segments[0].slice(0, 1).toUpperCase();
  }

  return `${segments[0].slice(0, 1)}${segments[1].slice(0, 1)}`.toUpperCase();
}

const SwipeDeckCard = memo(
  function SwipeDeckCard({ user }: { user: ApiUser }) {
    const [isImageLoaded, setIsImageLoaded] = useState(false);
    const [isImageFailed, setIsImageFailed] = useState(false);
    const imageUri = user.images?.[0] ?? '';

    useEffect(() => {
      setIsImageLoaded(false);
      setIsImageFailed(false);
    }, [imageUri]);

    const initials = useMemo(() => getInitials(user.name), [user.name]);

    return (
      <View style={styles.card}>
        <ImageBackground
          resizeMode="cover"
          source={{ uri: imageUri }}
          style={styles.image}
          imageStyle={styles.imageInner}
          fadeDuration={180}
          progressiveRenderingEnabled
          onError={() => {
            setIsImageLoaded(true);
            setIsImageFailed(true);
          }}
          onLoadEnd={() => setIsImageLoaded(true)}>
          {!isImageLoaded && !isImageFailed ? (
            <View style={styles.imageLoadingOverlay}>
              <ActivityIndicator size="small" color="#FFFFFFE0" />
            </View>
          ) : null}

          {isImageFailed ? (
            <LinearGradient
              colors={['#EAA4A6', '#CD4A5A']}
              style={styles.imageErrorOverlay}>
              <Text style={styles.imageErrorInitials}>{initials}</Text>
              <Text style={styles.imageErrorText}>Image unavailable</Text>
            </LinearGradient>
          ) : null}

          <LinearGradient
            colors={['#00000008', '#00000070', '#000000D4']}
            locations={[0.25, 0.64, 1]}
            style={styles.imageOverlay}>
            <Text style={styles.name}>
              {user.name}, {user.age}
            </Text>
            <Text style={styles.bio} numberOfLines={2} ellipsizeMode="tail">
              {user.bio}
            </Text>
          </LinearGradient>
        </ImageBackground>
      </View>
    );
  },
  (prevProps, nextProps) =>
    prevProps.user._id === nextProps.user._id &&
    prevProps.user.images?.[0] === nextProps.user.images?.[0] &&
    prevProps.user.name === nextProps.user.name &&
    prevProps.user.age === nextProps.user.age &&
    prevProps.user.bio === nextProps.user.bio,
);

export function SwipeScreen({ navigation }: Props) {
  const [cards, setCards] = useState<ApiUser[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [matchMessage, setMatchMessage] = useState('');
  const [isMatchModalVisible, setIsMatchModalVisible] = useState(false);
  const [matchedUser, setMatchedUser] = useState<ApiUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<ApiUser | null>(null);
  const isSwipeLockedRef = useRef(false);
  const lastSwipeAtRef = useRef(0);
  const isScreenMountedRef = useRef(true);
  const swipeUnlockTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const matchModalAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    isScreenMountedRef.current = true;
    let isMounted = true;

    const loadData = async () => {
      try {
        const [users, profile] = await Promise.all([getUsers(), getProfile()]);

        if (!isMounted || !isScreenMountedRef.current) {
          return;
        }

        setCards(users);
        setCurrentUser(profile);
      } catch {
        if (isMounted && isScreenMountedRef.current) {
          setCards([]);
        }
      } finally {
        if (isMounted && isScreenMountedRef.current) {
          setIsLoading(false);
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;

      if (swipeUnlockTimeoutRef.current) {
        clearTimeout(swipeUnlockTimeoutRef.current);
      }

      matchModalAnim.stopAnimation();
      isScreenMountedRef.current = false;
    };
  }, [matchModalAnim]);

  const hasCardsLeft = currentIndex < cards.length;

  const tryAcquireSwipeLock = () => {
    const now = Date.now();

    if (isSwipeLockedRef.current) {
      return false;
    }

    if (now - lastSwipeAtRef.current < SWIPE_DEBOUNCE_MS) {
      return false;
    }

    isSwipeLockedRef.current = true;
    lastSwipeAtRef.current = now;
    return true;
  };

  const releaseSwipeLock = () => {
    if (swipeUnlockTimeoutRef.current) {
      clearTimeout(swipeUnlockTimeoutRef.current);
    }

    swipeUnlockTimeoutRef.current = setTimeout(() => {
      isSwipeLockedRef.current = false;
    }, SWIPE_DEBOUNCE_MS);
  };

  const openMatchModal = useCallback((likedUser: ApiUser) => {
    setMatchedUser(likedUser);
    setIsMatchModalVisible(true);
    matchModalAnim.setValue(0);

    Animated.parallel([
      Animated.timing(matchModalAnim, {
        duration: 280,
        toValue: 1,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [matchModalAnim]);

  const closeMatchModal = useCallback((onClosed?: () => void) => {
    Animated.timing(matchModalAnim, {
      duration: 180,
      toValue: 0,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => {
      setIsMatchModalVisible(false);
      setMatchedUser(null);

      if (onClosed) {
        onClosed();
      }
    });
  }, [matchModalAnim]);

  const handleLike = useCallback(async (cardIndex: number) => {
    if (!tryAcquireSwipeLock()) {
      return;
    }

    try {
      const likedUser = cards[cardIndex];

      if (!likedUser) {
        return;
      }

      const result = await likeUser(likedUser._id);

      if (!isScreenMountedRef.current) {
        return;
      }

      if (result.match) {
        setMatchMessage(`It's a match with ${likedUser.name}!`);
        openMatchModal(likedUser);
        return;
      }

      setMatchMessage('');
    } catch {
      if (isScreenMountedRef.current) {
        setMatchMessage('Unable to process like. Please try again.');
      }
    } finally {
      releaseSwipeLock();
    }
  }, [cards, openMatchModal]);

  const handlePass = useCallback(async (cardIndex: number) => {
    if (!tryAcquireSwipeLock()) {
      return;
    }

    try {
      if (isScreenMountedRef.current) {
        setMatchMessage('');
      }
    } finally {
      releaseSwipeLock();
    }
  }, []);

  const handleSwiped = useCallback((cardIndex: number) => {
    setCurrentIndex(cardIndex + 1);
  }, []);

  const handleLogout = useCallback(async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await logoutUser();
          navigation.reset({
            index: 0,
            routes: [{ name: 'Welcome' }],
          });
        },
      },
    ]);
  }, [navigation]);

  const keyExtractor = useCallback((user: ApiUser) => user._id, []);

  const overlayLabels = useMemo(
    () => ({
      left: {
        title: 'NOPE',
        style: {
          label: styles.nopeLabel,
          wrapper: styles.nopeWrapper,
        },
      },
      right: {
        title: 'LIKE',
        style: {
          label: styles.likeLabel,
          wrapper: styles.likeWrapper,
        },
      },
    }),
    [],
  );

  const renderCard = useCallback((user: ApiUser | undefined) => {
    if (!user) {
      return <View style={styles.cardPlaceholder} />;
    }

    return <SwipeDeckCard user={user} />;
  }, []);

  if (isLoading) {
    return (
      <View style={styles.emptyScreen}>
        <ScreenBackdrop />
        <ActivityIndicator color={colors.accentDeep} size="large" />
        <Text style={styles.emptyText}>Loading profiles...</Text>
      </View>
    );
  }

  if (!hasCardsLeft || !cards.length) {
    return (
      <View style={styles.emptyScreen}>
        <ScreenBackdrop />
        <Text style={styles.emptyText}>No more profiles</Text>
        <PrimaryButton
          label="View Matches"
          onPress={() => navigation.navigate('Matches')}
        />
        <PrimaryButton
          label="My Profile"
          onPress={() => navigation.navigate('Profile')}
          variant="ghost"
        />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScreenBackdrop />
      <View style={styles.header}>
        <Text style={styles.title}>Discover</Text>
        {matchMessage ? <Text style={styles.matchMessage}>{matchMessage}</Text> : null}
        <View style={styles.headerChips}>
          <Text style={styles.subtitle}>
            Showing: {currentUser?.interestedIn === 'both' ? 'all genders' : currentUser?.interestedIn ?? 'all'}
          </Text>
          <Text style={styles.counter}>
            {currentIndex + 1} of {cards.length}
          </Text>
        </View>
      </View>

      <View style={styles.cardContainer}>
        <Swiper
          cards={cards}
          cardIndex={currentIndex}
          backgroundColor="transparent"
          disableTopSwipe
          disableBottomSwipe
          infinite={false}
          stackSize={3}
          stackSeparation={14}
          animateCardOpacity
          animateOverlayLabelsOpacity
          overlayLabels={overlayLabels}
          keyExtractor={keyExtractor}
          onSwiped={handleSwiped}
          onSwipedLeft={handlePass}
          onSwipedRight={handleLike}
          renderCard={renderCard}
        />
      </View>

      <View style={styles.actionsCard}>
        <View style={styles.actions}>
          <PrimaryButton label="My Profile" onPress={() => navigation.navigate('Profile')} variant="ghost" />
          <PrimaryButton label="Matches" onPress={() => navigation.navigate('Matches')} />
          <PrimaryButton label="Logout" onPress={handleLogout} variant="ghost" />
        </View>
      </View>

      <Modal
        animationType="none"
        visible={isMatchModalVisible}
        transparent
        onRequestClose={() => closeMatchModal()}>
        <View style={styles.matchModalBackdrop}>
          <Animated.View
            style={[
              styles.matchModalCard,
              {
                opacity: matchModalAnim,
                transform: [
                  {
                    scale: matchModalAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.86, 1],
                    }),
                  },
                ],
              },
            ]}>
            <Text style={styles.matchModalTitle}>It&apos;s a Match!</Text>
            <Text style={styles.matchModalSubtitle}>You both liked each other.</Text>

            <View style={styles.matchImagesRow}>
              {currentUser ? (
                <Image source={{ uri: currentUser.images?.[0] ?? '' }} style={styles.matchImageLeft} />
              ) : null}
              {matchedUser ? (
                <Image source={{ uri: matchedUser.images?.[0] ?? '' }} style={styles.matchImageRight} />
              ) : null}
            </View>

            <View style={styles.matchModalActions}>
              <PrimaryButton
                label="Send Message"
                onPress={() => closeMatchModal(() => navigation.navigate('Chat', { matchId: matchedUser?._id ?? '', matchName: matchedUser?.name ?? '' }))}
              />
              <PrimaryButton
                label="Keep Swiping"
                onPress={() => closeMatchModal()}
                variant="ghost"
              />
            </View>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'space-between',
    position: 'relative',
  },
  header: {
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  headerChips: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 30,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.textPrimary,
    fontSize: 12,
    fontWeight: '700',
    backgroundColor: '#FFFFFFD9',
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    overflow: 'hidden',
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  matchMessage: {
    backgroundColor: '#FFFFFFE8',
    borderColor: colors.accent,
    borderRadius: 999,
    borderWidth: 1,
    color: colors.accentDeep,
    fontSize: 13,
    fontWeight: '800',
    overflow: 'hidden',
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  counter: {
    color: colors.accentDeep,
    fontSize: 12,
    fontWeight: '700',
    backgroundColor: colors.accentSoft,
    borderRadius: 999,
    overflow: 'hidden',
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  cardContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    marginBottom: spacing.md,
    width: '100%',
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: 1,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.28,
    shadowRadius: 22,
    elevation: 12,
    height: CARD_HEIGHT,
    overflow: 'hidden',
    width: CARD_WIDTH,
  },
  cardPlaceholder: {
    backgroundColor: 'transparent',
    borderRadius: 20,
    height: CARD_HEIGHT,
    width: CARD_WIDTH,
  },
  image: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  imageInner: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  imageLoadingOverlay: {
    alignItems: 'center',
    backgroundColor: '#120D0B66',
    bottom: 0,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  imageErrorOverlay: {
    alignItems: 'center',
    bottom: 0,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  imageErrorInitials: {
    color: '#FFFFFF',
    fontSize: 44,
    fontWeight: '900',
    marginBottom: spacing.xs,
  },
  imageErrorText: {
    color: '#FFFFFFE8',
    fontSize: 13,
    fontWeight: '700',
  },
  imageOverlay: {
    alignItems: 'flex-start',
    justifyContent: 'flex-end',
    minHeight: 220,
    padding: spacing.xl,
  },
  emptyScreen: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
  },
  emptyText: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '700',
  },
  name: {
    color: colors.surface,
    fontSize: 34,
    fontWeight: '800',
    marginBottom: spacing.xs,
  },
  bio: {
    color: '#F5F2EC',
    fontSize: 16,
    lineHeight: 23,
    maxWidth: '92%',
  },
  likeWrapper: {
    alignItems: 'flex-start',
    flexDirection: 'column',
    justifyContent: 'flex-start',
    marginLeft: 24,
    marginTop: 30,
  },
  nopeWrapper: {
    alignItems: 'flex-end',
    flexDirection: 'column',
    justifyContent: 'flex-start',
    marginRight: 24,
    marginTop: 30,
  },
  likeLabel: {
    borderColor: '#2ECC71',
    borderRadius: 10,
    borderWidth: 3,
    color: '#2ECC71',
    fontSize: 34,
    fontWeight: '900',
    overflow: 'hidden',
    paddingHorizontal: 12,
    paddingVertical: 4,
    transform: [{ rotate: '-12deg' }],
  },
  nopeLabel: {
    borderColor: '#FF4D4D',
    borderRadius: 10,
    borderWidth: 3,
    color: '#FF4D4D',
    fontSize: 34,
    fontWeight: '900',
    overflow: 'hidden',
    paddingHorizontal: 12,
    paddingVertical: 4,
    transform: [{ rotate: '12deg' }],
  },
  actions: {
    gap: spacing.sm,
  },
  actionsCard: {
    backgroundColor: '#FFFFFFE0',
    borderColor: colors.border,
    borderRadius: 24,
    borderWidth: 1,
    padding: spacing.md,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
  matchModalBackdrop: {
    alignItems: 'center',
    backgroundColor: '#110A08D9',
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
  },
  matchModalCard: {
    alignItems: 'center',
    backgroundColor: '#FFF9F5',
    borderColor: colors.border,
    borderRadius: 30,
    borderWidth: 1,
    maxWidth: 420,
    padding: spacing.xl,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.3,
    shadowRadius: 30,
    elevation: 18,
    width: '100%',
  },
  matchModalTitle: {
    color: colors.accentDeep,
    fontSize: 36,
    fontWeight: '900',
    marginBottom: spacing.xs,
    textAlign: 'center',
  },
  matchModalSubtitle: {
    color: colors.textSecondary,
    fontSize: 15,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  matchImagesRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: spacing.xl,
    minHeight: 130,
  },
  matchImageLeft: {
    borderColor: '#FFFFFF',
    borderRadius: 56,
    borderWidth: 4,
    height: 112,
    marginRight: -14,
    transform: [{ rotate: '-10deg' }],
    width: 112,
  },
  matchImageRight: {
    borderColor: '#FFFFFF',
    borderRadius: 56,
    borderWidth: 4,
    height: 112,
    marginLeft: -14,
    transform: [{ rotate: '10deg' }],
    width: 112,
  },
  matchModalActions: {
    gap: spacing.sm,
    width: '100%',
  },
});