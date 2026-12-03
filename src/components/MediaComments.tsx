import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MessageSquare, Star } from 'lucide-react-native';
import { Api } from '@/services/api';
import { MediaReview } from '@/types/media';
import { useAuth } from '@/context/AuthContext';
import { colors } from '@/theme/theme';

export default function MediaComments({ mediaSlug }: { mediaSlug: string }) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [reviews, setReviews] = useState<MediaReview[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const data = await Api.getMediaReviews(mediaSlug);
      setReviews(data.reviews || []);
      setRating(data.currentUserReview?.rating ?? 5);
      setComment(data.currentUserReview?.comment ?? '');
      setError(null);
    } catch (e: any) {
      setError(e?.message || 'Impossible de charger les commentaires.');
    } finally {
      setLoading(false);
    }
  }, [mediaSlug]);

  useEffect(() => {
    let active = true;
    Api.getMediaReviews(mediaSlug)
      .then((data) => {
        if (!active) return;
        setReviews(data.reviews || []);
        setRating(data.currentUserReview?.rating ?? 5);
        setComment(data.currentUserReview?.comment ?? '');
        setError(null);
      })
      .catch((e: any) => {
        if (active) setError(e?.message || 'Impossible de charger les commentaires.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [mediaSlug]);

  const submitComment = async () => {
    const trimmedComment = comment.trim();
    if (!trimmedComment) {
      Alert.alert('Commentaire requis', 'Écrivez un commentaire avant de le publier.');
      return;
    }
    setSubmitting(true);
    try {
      await Api.submitMediaReview(mediaSlug, rating, trimmedComment);
      Alert.alert('Merci', 'Votre commentaire a été publié.');
      await loadReviews();
    } catch (e: any) {
      Alert.alert('Erreur', e?.message || 'Impossible de publier le commentaire.');
    } finally {
      setSubmitting(false);
    }
  };

  const comments = reviews.filter((review) => review.comment?.trim());

  return (
    <View style={styles.section}>
      <View style={styles.headingRow}>
        <MessageSquare color={colors.primary} size={19} />
        <Text style={styles.heading}>Commentaires</Text>
        <Text style={styles.count}>{comments.length}</Text>
      </View>

      {loading ? (
        <ActivityIndicator color={colors.primary} style={styles.loader} />
      ) : error ? (
        <Text style={styles.emptyText}>{error}</Text>
      ) : comments.length === 0 ? (
        <Text style={styles.emptyText}>Aucun commentaire pour ce titre. Soyez le premier à donner votre avis.</Text>
      ) : (
        comments.map((review) => (
          <View key={review.id} style={styles.commentCard}>
            <View style={styles.commentHeader}>
              <Text style={styles.userName}>{review.userName}</Text>
              <View style={styles.ratingRow}>
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star
                    key={index}
                    color={index < review.rating ? colors.warning : colors.textTertiary}
                    fill={index < review.rating ? colors.warning : 'transparent'}
                    size={13}
                  />
                ))}
              </View>
            </View>
            <Text style={styles.commentText}>{review.comment}</Text>
            <Text style={styles.dateText}>
              {new Date(review.createdAt).toLocaleDateString('fr-FR')}
            </Text>
          </View>
        ))
      )}

      {isAuthenticated ? (
        <View style={styles.form}>
          <Text style={styles.formTitle}>Votre commentaire</Text>
          <View style={styles.ratingPicker}>
            {Array.from({ length: 5 }).map((_, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => setRating(index + 1)}
                accessibilityLabel={`Noter ${index + 1} sur 5`}
                activeOpacity={0.7}
              >
                <Star
                  color={index < rating ? colors.warning : colors.textTertiary}
                  fill={index < rating ? colors.warning : 'transparent'}
                  size={23}
                />
              </TouchableOpacity>
            ))}
          </View>
          <TextInput
            style={styles.input}
            value={comment}
            onChangeText={setComment}
            placeholder="Partagez votre avis sur ce titre…"
            placeholderTextColor={colors.textTertiary}
            multiline
            maxLength={1000}
            textAlignVertical="top"
          />
          <TouchableOpacity
            style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
            onPress={submitComment}
            disabled={submitting}
            activeOpacity={0.8}
          >
            <Text style={styles.submitButtonText}>{submitting ? 'Publication…' : 'Publier le commentaire'}</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          style={styles.loginPrompt}
          onPress={() => router.push('/login')}
          activeOpacity={0.8}
        >
          <Text style={styles.loginPromptText}>Connectez-vous pour laisser un commentaire.</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: 24,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  heading: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
  },
  count: {
    color: colors.textTertiary,
    fontSize: 13,
  },
  loader: {
    paddingVertical: 20,
  },
  emptyText: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 12,
  },
  commentCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  userName: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
  },
  ratingRow: {
    flexDirection: 'row',
    gap: 2,
  },
  commentText: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
  },
  dateText: {
    color: colors.textTertiary,
    fontSize: 11,
    marginTop: 9,
  },
  form: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    marginTop: 8,
  },
  formTitle: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 10,
  },
  ratingPicker: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  input: {
    minHeight: 92,
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 10,
    color: colors.textPrimary,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  submitButton: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    marginTop: 12,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '700',
  },
  loginPrompt: {
    backgroundColor: colors.card,
    borderRadius: 10,
    padding: 14,
    marginTop: 8,
  },
  loginPromptText: {
    color: colors.textSecondary,
    fontSize: 13,
  },
});