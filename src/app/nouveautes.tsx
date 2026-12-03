import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { Sparkles } from 'lucide-react-native';
import { MediaCard } from '@/components/MediaCard';
import { PageHeader } from '@/components/InfoPageLayout';
import { Api } from '@/services/api';
import { getStableKey } from '@/services/media.utils';
import { MediaItem } from '@/types/media';
import { colors } from '@/theme/theme';

export default function NewReleasesScreen() {
  const { width } = useWindowDimensions();
  const cardWidth = Math.max(120, (width - 48) / 2);
  const [items, setItems] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Api.getLatestCatalogItems(48)
      .then((latestItems) => {
        if (!cancelled) setItems(latestItems);
      })
      .catch((cause) => {
        if (!cancelled) {
          setError(cause instanceof Error ? cause.message : 'Impossible de charger les nouveautés.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const refresh = useCallback(() => {
    setRefreshing(true);
    setError(null);
    Api.getLatestCatalogItems(48)
      .then(setItems)
      .catch((cause) => setError(cause instanceof Error ? cause.message : 'Impossible de charger les nouveautés.'))
      .finally(() => setRefreshing(false));
  }, []);

  return (
    <View style={styles.container}>
      <PageHeader title="Nouveautés" />
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} size="large" />
          <Text style={styles.statusText}>Chargement des derniers ajouts…</Text>
        </View>
      ) : (
        <FlatList
          data={items}
          numColumns={2}
          keyExtractor={getStableKey}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.row}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} />}
          ListHeaderComponent={
            <View style={styles.listHeader}>
              <View style={styles.badge}>
                <Sparkles color={colors.primaryLight} size={15} />
                <Text style={styles.badgeText}>Derniers ajouts</Text>
              </View>
              <Text style={styles.title}>Les nouveautés CinéMax</Text>
              <Text style={styles.subtitle}>Films, séries et animés récemment ajoutés au catalogue.</Text>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>{error ? 'Nouveautés indisponibles' : 'Aucune nouveauté pour le moment'}</Text>
              <Text style={styles.statusText}>{error || 'Le catalogue sera bientôt enrichi de nouveaux titres.'}</Text>
              {error && <TouchableOpacity style={styles.retryButton} onPress={refresh} activeOpacity={0.8}><Text style={styles.retryText}>Réessayer</Text></TouchableOpacity>}
            </View>
          }
          renderItem={({ item }) => <MediaCard media={item} width={cardWidth} />}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingHorizontal: 12,
    paddingBottom: 32,
  },
  row: {
    justifyContent: 'space-between',
  },
  listHeader: {
    paddingHorizontal: 4,
    paddingTop: 20,
    paddingBottom: 18,
  },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(124, 58, 237, 0.15)',
  },
  badgeText: {
    color: colors.primaryLight,
    fontSize: 12,
    fontWeight: '700',
  },
  title: {
    color: colors.textPrimary,
    fontSize: 24,
    fontWeight: '800',
    marginTop: 12,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 6,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  statusText: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 10,
  },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 36,
  },
  emptyTitle: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 14,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: colors.primary,
  },
  retryText: {
    color: colors.primaryForeground,
    fontSize: 13,
    fontWeight: '700',
  },
});