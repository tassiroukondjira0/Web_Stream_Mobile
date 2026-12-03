import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Bot, Send, User as UserIcon } from 'lucide-react-native';
import { Api } from '@/services/api';
import { colors } from '@/theme/theme';

type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
};

export default function AssistantScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<ChatMessage>>(null);
  const nextMessageId = useRef(0);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Bonjour ! Je suis l’assistant IA de CinéMax. Comment puis-je t’aider aujourd’hui ?',
    },
  ]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);

  const createMessage = (role: ChatMessage['role'], content: string): ChatMessage => {
    nextMessageId.current += 1;
    return { id: `${role}-${nextMessageId.current}`, role, content };
  };

  const handleSendMessage = async () => {
    const message = input.trim();
    if (!message || isSending) return;

    setMessages((current) => [...current, createMessage('user', message)]);
    setInput('');
    setIsSending(true);

    try {
      const history = messages.slice(-12).map(({ role, content }) => ({ role, content }));
      const response = await Api.sendChatMessage(message, history);
      const reply = response.reply?.trim() || 'Désolé, une erreur s’est produite.';
      setMessages((current) => [...current, createMessage('assistant', reply)]);
    } catch {
      setMessages((current) => [
        ...current,
        createMessage('assistant', 'Désolé, je ne peux pas répondre pour le moment. Vérifiez votre connexion puis réessayez.'),
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel="Retour"
        >
          <ArrowLeft color={colors.textPrimary} size={22} />
        </TouchableOpacity>
        <View style={styles.headerIcon}>
          <Bot color={colors.primaryLight} size={21} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Assistant IA CinéMax</Text>
          <Text style={styles.headerSubtitle}>Assistant IA générative • aide CinéMax</Text>
        </View>
      </View>

      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const isUser = item.role === 'user';
          return (
            <View style={[styles.messageRow, isUser && styles.userMessageRow]}>
              {!isUser && (
                <View style={styles.messageAvatar}>
                  <Bot color={colors.primaryLight} size={17} />
                </View>
              )}
              <View style={[styles.messageBubble, isUser ? styles.userBubble : styles.assistantBubble]}>
                <Text style={[styles.messageText, isUser && styles.userMessageText]}>{item.content}</Text>
              </View>
              {isUser && (
                <View style={[styles.messageAvatar, styles.userAvatar]}>
                  <UserIcon color={colors.textSecondary} size={17} />
                </View>
              )}
            </View>
          );
        }}
        ListFooterComponent={isSending ? (
          <View style={styles.messageRow}>
            <View style={styles.messageAvatar}>
              <Bot color={colors.primaryLight} size={17} />
            </View>
            <View style={[styles.messageBubble, styles.assistantBubble, styles.typingBubble]}>
              <ActivityIndicator color={colors.primaryLight} size="small" />
              <Text style={styles.typingText}>L’assistant prépare sa réponse…</Text>
            </View>
          </View>
        ) : undefined}
        contentContainerStyle={styles.messageList}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      />

      <View style={[styles.composerContainer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View style={styles.composer}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            onSubmitEditing={handleSendMessage}
            placeholder="Posez votre question..."
            placeholderTextColor={colors.textTertiary}
            returnKeyType="send"
            maxLength={500}
            editable={!isSending}
            accessibilityLabel="Votre question"
          />
          <TouchableOpacity
            style={[styles.sendButton, (!input.trim() || isSending) && styles.sendButtonDisabled]}
            onPress={handleSendMessage}
            disabled={!input.trim() || isSending}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Envoyer le message"
          >
            <Send color={colors.primaryForeground} size={19} />
          </TouchableOpacity>
        </View>
        <Text style={styles.inputHint}>Réponses générées • 500 caractères maximum</Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: colors.card,
  },
  headerIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: `${colors.primary}33`,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  headerSubtitle: {
    color: colors.textTertiary,
    fontSize: 11,
    marginTop: 3,
  },
  messageList: {
    flexGrow: 1,
    gap: 14,
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 16,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  userMessageRow: {
    justifyContent: 'flex-end',
  },
  messageAvatar: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    backgroundColor: `${colors.primary}33`,
  },
  userAvatar: {
    backgroundColor: colors.muted,
  },
  messageBubble: {
    maxWidth: '84%',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  assistantBubble: {
    backgroundColor: colors.card,
    borderBottomLeftRadius: 5,
  },
  userBubble: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 5,
  },
  messageText: {
    color: colors.textPrimary,
    fontSize: 14,
    lineHeight: 21,
  },
  userMessageText: {
    color: colors.primaryForeground,
  },
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  typingText: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  composerContainer: {
    paddingTop: 12,
    paddingHorizontal: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.background,
  },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  input: {
    flex: 1,
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: colors.card,
    paddingHorizontal: 14,
    color: colors.textPrimary,
    fontSize: 14,
  },
  sendButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: colors.primary,
  },
  sendButtonDisabled: {
    opacity: 0.45,
  },
  inputHint: {
    color: colors.textTertiary,
    fontSize: 10,
    textAlign: 'center',
    marginTop: 8,
  },
});