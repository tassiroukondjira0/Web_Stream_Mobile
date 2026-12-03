import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Mail, Send } from 'lucide-react-native';
import { Api } from '@/services/api';
import { AdminContactMessage } from '@/types/media';
import { colors } from '@/theme/theme';

const subjectLabels: Record<AdminContactMessage['subject'], string> = {
  general: 'Question générale',
  account: 'Problème de compte',
  payment: 'Problème de paiement',
  player: 'Problème de lecture',
  premium: 'Abonnement Premium',
  suggestion: 'Suggestion',
  other: 'Autre',
};

export default function AdminContactMessagesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<AdminContactMessage[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [sentMessageIds, setSentMessageIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [sendingMessageId, setSendingMessageId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadMessages = useCallback(async (cursor?: string, append = false) => {
    if (append) setLoadingMore(true);
    else setLoading(true);
    setError(null);
    try {
      const data = await Api.getAdminContactMessages(cursor);
      setMessages((current) => append ? [...current, ...data.messages] : data.messages);
      setNextCursor(data.nextCursor ?? null);
    } catch (loadError: any) {
      setError(loadError?.message || 'Impossible de charger les messages.');
    } finally {
      setLoading(false);
      setRefreshing(false);
      setLoadingMore(false);
    }
  }, []);

  const initialLoadDone = useRef(false);
  useEffect(() => {
    if (!initialLoadDone.current) {
      initialLoadDone.current = true;
      loadMessages();
    }
  }, [loadMessages]);

  const sendReply = async (message: AdminContactMessage) => {
    const reply = (drafts[message.id] || '').trim();
    if (!reply || sendingMessageId) return;
    setSendingMessageId(message.id);
    try {
      await Api.replyToAdminContactMessage(message.id, reply);
      setDrafts((current) => ({ ...current, [message.id]: '' }));
      setSentMessageIds((current) => current.includes(message.id) ? current : [...current, message.id]);
      Alert.alert('Réponse envoyée', `Votre réponse a été envoyée par e-mail à ${message.email}.`);
    } catch (sendError: any) {
      Alert.alert('Erreur', sendError?.message || 'Impossible d’envoyer la réponse.');
    } finally {
      setSendingMessageId(null);
    }
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
            <ArrowLeft color={colors.textPrimary} size={22} />
          </TouchableOpacity>
          <View style={styles.headerTitleWrap}>
            <Mail color={colors.primary} size={18} />
            <Text style={styles.headerTitle}>Messages</Text>
          </View>
          <View style={{ width: 40 }} />
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadMessages();
            }}
            tintColor={colors.primary}
          />
        }
      >
        <Text style={styles.description}>Répondez aux utilisateurs directement depuis l’application. La réponse leur sera envoyée par e-mail.</Text>
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : messages.length === 0 ? (
          <Text style={styles.emptyText}>Aucun message de contact.</Text>
        ) : (
          <View style={styles.list}>
            {messages.map((message) => (
              <View key={message.id} style={styles.messageCard}>
                <View style={styles.messageHeader}>
                  <View style={styles.userInfo}>
                    <Text style={styles.name}>{message.name}</Text>
                    <Text style={styles.email}>{message.email}</Text>
                  </View>
                  <Text style={styles.date}>{new Date(message.createdAt).toLocaleDateString('fr-FR')}</Text>
                </View>
                <Text style={styles.subject}>Sujet : {subjectLabels[message.subject] || message.subject}</Text>
                <Text style={styles.originalMessage}>{message.message}</Text>
                <TextInput
                  value={drafts[message.id] || ''}
                  onChangeText={(text) => setDrafts((current) => ({ ...current, [message.id]: text }))}
                  placeholder={`Répondre à ${message.name}…`}
                  placeholderTextColor={colors.textTertiary}
                  style={styles.replyInput}
                  multiline
                  maxLength={5000}
                  textAlignVertical="top"
                  accessibilityLabel={`Réponse à ${message.name}`}
                />
                {sentMessageIds.includes(message.id) ? (
                  <Text style={styles.successText}>Réponse envoyée par e-mail.</Text>
                ) : null}
                <TouchableOpacity
                  style={[styles.sendButton, (!drafts[message.id]?.trim() || sendingMessageId !== null) && styles.disabledButton]}
                  onPress={() => sendReply(message)}
                  disabled={!drafts[message.id]?.trim() || sendingMessageId !== null}
                  activeOpacity={0.8}
                >
                  {sendingMessageId === message.id ? (
                    <ActivityIndicator size="small" color={colors.primaryForeground} />
                  ) : (
                    <Send color={colors.primaryForeground} size={16} />
                  )}
                  <Text style={styles.sendButtonText}>{sendingMessageId === message.id ? 'Envoi…' : 'Envoyer la réponse'}</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
        {nextCursor && !loading ? (
          <TouchableOpacity
            style={styles.loadMoreButton}
            onPress={() => loadMessages(nextCursor, true)}
            disabled={loadingMore}
            activeOpacity={0.8}
          >
            {loadingMore ? <ActivityIndicator size="small" color={colors.primary} /> : null}
            <Text style={styles.loadMoreText}>{loadingMore ? 'Chargement…' : 'Charger les messages précédents'}</Text>
          </TouchableOpacity>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.muted,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  description: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    marginHorizontal: 16,
    marginTop: 16,
  },
  loadingWrap: {
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 200,
  },
  errorText: {
    color: '#f87171',
    fontSize: 13,
    marginHorizontal: 16,
    marginTop: 16,
  },
  emptyText: {
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 40,
    fontSize: 15,
  },
  list: {
    paddingHorizontal: 16,
    marginTop: 16,
    gap: 12,
  },
  messageCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
  },
  messageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  userInfo: {
    flex: 1,
    gap: 3,
  },
  name: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  email: {
    color: colors.primaryLight,
    fontSize: 12,
  },
  date: {
    color: colors.textTertiary,
    fontSize: 10,
  },
  subject: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  originalMessage: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  replyInput: {
    minHeight: 100,
    color: colors.textPrimary,
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    fontSize: 13,
    lineHeight: 19,
  },
  successText: {
    color: colors.success,
    fontSize: 12,
  },
  sendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 11,
    paddingHorizontal: 14,
  },
  disabledButton: {
    opacity: 0.5,
  },
  sendButtonText: {
    color: colors.primaryForeground,
    fontSize: 13,
    fontWeight: '700',
  },
  loadMoreButton: {
    marginHorizontal: 16,
    marginTop: 16,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
  },
  loadMoreText: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
});