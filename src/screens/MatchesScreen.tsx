import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { PrimaryButton } from '../components/PrimaryButton';
import { ScreenBackdrop } from '../components/ScreenBackdrop';
import { getMatches } from '../services/apiService';
import type { ApiUser } from '../services/apiService';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import type { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Matches'>;

function MatchSeparator() {
  return <View style={styles.separator} />;
}

export function MatchesScreen({ navigation }: Props) {
  const [matches, setMatches] = useState<ApiUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadMatches = useCallback(async () => {
    try {
      setIsLoading(true);
      const data = await getMatches();
      setMatches(data);
    } catch {
      setMatches([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMatches();
  }, [loadMatches]);

  const renderMatchItem = ({ item }: { item: ApiUser }) => (
    <Pressable
      style={styles.matchCard}
      onPress={() => navigation.navigate('Chat', { matchId: item._id, matchName: item.name })}>
      <Image source={{ uri: item.images?.[0] ?? '' }} style={styles.avatar} />
      <View style={styles.matchInfo}>
        <Text style={styles.matchName}>{item.name}</Text>
        <Text style={styles.matchBio} numberOfLines={1}>{item.bio}</Text>
      </View>
      <View style={styles.agePill}>
        <Text style={styles.ageText}>{item.age}</Text>
      </View>
    </Pressable>
  );

  const headerContent = (
    <View style={styles.header}>
      <Text style={styles.title}>Matches</Text>
      <Text style={styles.caption}>People you liked and should message first.</Text>
    </View>
  );

  const footerContent = (
    <View style={styles.footer}>
      <PrimaryButton label="Back to Swipe" onPress={() => navigation.navigate('Swipe')} />
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingScreen}>
        <ScreenBackdrop />
        <ActivityIndicator color={colors.accentDeep} size="large" />
        <Text style={styles.loadingText}>Loading matches...</Text>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScreenBackdrop />
      <FlatList
        contentContainerStyle={styles.content}
        data={matches}
        keyExtractor={item => item._id}
        renderItem={renderMatchItem}
        ListHeaderComponent={headerContent}
        ListFooterComponent={footerContent}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No matches yet</Text>
            <Text style={styles.emptyCaption}>Keep swiping to find your match!</Text>
          </View>
        }
        ItemSeparatorComponent={MatchSeparator}
        scrollEnabled
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
    flex: 1,
    position: 'relative',
  },
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  header: {
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 34,
    textAlign: 'center',
  },
  caption: {
    color: colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  matchCard: {
    alignItems: 'flex-start',
    backgroundColor: '#FFFFFFEA',
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  avatar: {
    borderColor: colors.surface,
    borderRadius: 28,
    borderWidth: 2,
    height: 56,
    marginTop: 2,
    width: 56,
  },
  matchName: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  matchInfo: {
    flex: 1,
    gap: 2,
  },
  matchBio: {
    color: colors.textSecondary,
    fontSize: 13,
  },
  agePill: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: 999,
    minWidth: 42,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  ageText: {
    color: colors.accentDeep,
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
  },
  separator: {
    height: spacing.sm,
  },
  footer: {
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  loadingScreen: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: 'center',
    gap: spacing.md,
  },
  loadingText: {
    color: colors.textSecondary,
    fontSize: 15,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
  },
  emptyText: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  emptyCaption: {
    color: colors.textSecondary,
    fontSize: 14,
  },
});