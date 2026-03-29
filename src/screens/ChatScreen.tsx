import React, { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { ScreenBackdrop } from '../components/ScreenBackdrop';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';
import type { RootStackParamList } from '../types/navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'Chat'>;

type Message = {
  id: string;
  text: string;
  fromSelf: boolean;
  timestamp: string;
};

export function ChatScreen({ route }: Props) {
  const { matchName } = route.params;
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');

  const handleSend = () => {
    const trimmed = input.trim();

    if (!trimmed) {
      return;
    }

    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      text: trimmed,
      fromSelf: true,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, newMessage]);
    setInput('');
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <View style={[styles.messageBubble, item.fromSelf ? styles.selfBubble : styles.otherBubble]}>
      <Text style={[styles.messageText, item.fromSelf ? styles.selfText : styles.otherText]}>
        {item.text}
      </Text>
    </View>
  );

  return (
    <View style={styles.screen}>
      <ScreenBackdrop />
      <View style={styles.headerBar}>
        <Text style={styles.headerName}>{matchName}</Text>
      </View>

      <FlatList
        contentContainerStyle={styles.messageList}
        data={messages}
        keyExtractor={item => item.id}
        renderItem={renderMessage}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No messages yet</Text>
            <Text style={styles.emptyCaption}>Say hello to {matchName}!</Text>
          </View>
        }
      />

      <View style={styles.inputBar}>
        <TextInput
          style={styles.textInput}
          placeholder="Type a message..."
          placeholderTextColor={colors.textSecondary}
          value={input}
          onChangeText={setInput}
          onSubmitEditing={handleSend}
          returnKeyType="send"
        />
        <Pressable style={styles.sendButton} onPress={handleSend}>
          <Text style={styles.sendLabel}>Send</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
    flex: 1,
  },
  headerBar: {
    alignItems: 'center',
    backgroundColor: '#FFFFFFEA',
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  headerName: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  messageList: {
    flexGrow: 1,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  messageBubble: {
    borderRadius: 18,
    maxWidth: '80%',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.sm,
  },
  selfBubble: {
    alignSelf: 'flex-end',
    backgroundColor: colors.accent,
  },
  otherBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#FFFFFFEA',
    borderColor: colors.border,
    borderWidth: 1,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 21,
  },
  selfText: {
    color: '#FFFFFF',
  },
  otherText: {
    color: colors.textPrimary,
  },
  emptyState: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
    gap: spacing.sm,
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
  inputBar: {
    alignItems: 'center',
    backgroundColor: '#FFFFFFEA',
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    padding: spacing.md,
  },
  textInput: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: 1,
    color: colors.textPrimary,
    flex: 1,
    fontSize: 15,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  sendButton: {
    alignItems: 'center',
    backgroundColor: colors.accent,
    borderRadius: 20,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  sendLabel: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
});
