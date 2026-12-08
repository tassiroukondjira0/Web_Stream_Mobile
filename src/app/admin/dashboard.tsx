import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Crown,
  Database,
  Download,
  Film,
  Library,
  Mail,
  MessageSquare,
  Send,
  Server,
  ShieldCheck,
  Star,
  Users,
} from 'lucide-react-native';
import { Image } from 'expo-image';
import { Api } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { type AdminMediaItem, type AdminStatsResponse } from '@/types/media';
import { colors } from '@/theme/theme';

export default function AdminDashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const [stats, setStats] = useState<AdminStatsResponse | null>(null);
  const [medias, setMedias] = useState<AdminMediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = useCallback(async () => {
    try {
      const [data, catalog] = await Promise.all([Api.getAdminStats(), Api.getAdminMedias()]);
      setStats(data);
      setMedias(catalog);
    } catch (e: any) {
      Alert.alert('Erreur', e?.message || 'Impossible de charger les statistiques.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const initialLoadDone = useRef(false);
  useEffect(() => {
    if (!initialLoadDone.current) {
      initialLoadDone.current = true;
      loadStats();
    }
  }, [loadStats]);

  const onRefresh = () => {
    setRefreshing(true);
    loadStats();
  };

  const maxViews = stats
    ? Math.max(...stats.viewsByMonth.map((v) => v.views), 1)
    : 1;
  const catalogStats = {
    total: medias.length,
    published: medias.filter((media) => media.isPublished).length,
    free: medias.filter((media) => media.accessLevel === 'FREE').length,
    premium: medias.filter((media) => media.accessLevel === 'PREMIUM').length,
  };
  const firstName = user?.name?.trim().split(/\s+/)[0] || 'Administrateur';
  const adminRole = user?.role === 'SUPER_ADMIN' ? 'Super administrateur' : 'Administrateur';

  const adminMenuItems = [
    { label: 'Utilisateurs', desc: 'Gérer les rôles', icon: Users, color: colors.primary, route: '/admin/users' as const },
    { label: 'Médias', desc: 'Catalogue', icon: Database, color: '#3b82f6', route: '/admin/medias' as const },
    { label: 'Notifications', desc: 'Envoyer push', icon: Send, color: colors.warning, route: '/admin/notifications' as const },
    { label: 'Messages', desc: 'Répondre aux utilisateurs', icon: Mail, color: '#e879f9', route: '/admin/contact-messages' as const },
    { label: 'Avis', desc: 'Modération', icon: Star, color: colors.success, route: '/admin/reviews' as const },
    { label: 'Synchronisation', desc: 'TMDB, partenaires', icon: Server, color: '#a855f7', route: '/admin/sync' as const },
    { label: 'Assets partenaires', desc: 'Publication', icon: MessageSquare, color: '#06b6d4', route: '/admin/provider-assets' as const },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn} activeOpacity={0.7}>
            <ArrowLeft color={colors.textPrimary} size={22} />
          </TouchableOpacity>
          <View style={styles.headerTitleWrap}>
            <ShieldCheck color={colors.warning} size={18} />
            <Text style={styles.headerTitle}>Administration</Text>
          </View>
          <View style={{ width: 40 }} />
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <>
            <View style={styles.welcomeCard}>
              <View style={styles.welcomeCopy}>
                <View style={styles.welcomeEyebrow}>
                  <View style={styles.welcomeDot} />
                  <Text style={styles.welcomeEyebrowText}>Vue d’ensemble</Text>
                </View>
                <Text style={styles.welcomeTitle}>Bonjour, {firstName}.</Text>
                <Text style={styles.welcomeSubtitle}>
                  Suivez votre catalogue, votre audience et vos abonnements en un coup d’œil.
                </Text>
              </View>
              <View style={styles.identityCard}>
                <View style={styles.identityAvatar}>
                  <Text style={styles.identityInitial}>{user?.name?.trim().charAt(0).toUpperCase() || 'A'}</Text>
                </View>
                <View style={styles.identityInfo}>
                  <Text style={styles.identityName} numberOfLines={1}>{user?.name || 'Administrateur'}</Text>
                  <Text style={styles.identityRole} numberOfLines={1}>{adminRole}</Text>
                  {user?.email ? <Text style={styles.identityEmail} numberOfLines={1}>{user.email}</Text> : null}
                </View>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Vue du catalogue</Text>
              <View style={styles.statsGrid}>
                {[
                  { label: 'Total catalogue', value: catalogStats.total, detail: `${catalogStats.free} gratuits`, icon: Film, color: colors.primaryLight },
                  { label: 'Publications', value: catalogStats.published, detail: 'œuvres publiées', icon: CheckCircle2, color: colors.successLight },
                  { label: 'Partenaires', value: stats?.totals.partnerTotal ?? 0, detail: 'titres partenaires', icon: Users, color: colors.primaryLight },
                  { label: 'Premium', value: catalogStats.premium, detail: 'accès Premium', icon: Crown, color: colors.warningLight },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <View key={item.label} style={styles.statCard}>
                      <View style={styles.statCardTop}>
                        <Text style={styles.statLabel}>{item.label}</Text>
                        <View style={[styles.statIcon, { backgroundColor: `${item.color}20` }]}>
                          <Icon color={item.color} size={18} />
                        </View>
                      </View>
                      <Text style={styles.statValue}>{item.value.toLocaleString('fr-FR')}</Text>
                      <Text style={styles.statDetail}>{item.detail}</Text>
                    </View>
                  );
                })}
              </View>
            </View>

            <View style={styles.dashboardPanels}>
              <View style={styles.panel}>
                <View style={styles.panelHeader}>
                  <View style={styles.panelHeading}>
                    <Text style={styles.panelTitle}>Statistiques du catalogue</Text>
                    <Text style={styles.panelSubtitle}>État des œuvres disponibles sur CinéMax</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.panelLink}
                    onPress={() => router.push('/admin/medias')}
                    activeOpacity={0.75}
                    accessibilityRole="link"
                  >
                    <Text style={styles.panelLinkText}>Catalogue</Text>
                    <ChevronRight color={colors.textSecondary} size={15} />
                  </TouchableOpacity>
                </View>
                {[
                  { label: 'Œuvres publiées', value: catalogStats.published, color: colors.success },
                  { label: 'Accès gratuit', value: catalogStats.free, color: '#38bdf8' },
                  { label: 'Accès Premium', value: catalogStats.premium, color: colors.warning },
                ].map((item) => {
                  const percentage = catalogStats.total > 0 ? Math.round((item.value / catalogStats.total) * 100) : 0;
                  return (
                    <View key={item.label} style={styles.progressRow}>
                      <View style={styles.progressLabels}>
                        <Text style={styles.progressLabel}>{item.label}</Text>
                        <Text style={styles.progressValue}>
                          {item.value.toLocaleString('fr-FR')} <Text style={styles.progressPercent}>{percentage}%</Text>
                        </Text>
                      </View>
                      <View style={styles.progressTrack}>
                        <View style={[styles.progressFill, { width: `${percentage}%`, backgroundColor: item.color }]} />
                      </View>
                    </View>
                  );
                })}
                <View style={styles.catalogFooter}>
                  <Text style={styles.catalogPill}>{catalogStats.total.toLocaleString('fr-FR')} œuvres au total</Text>
                  <Text style={styles.partnerPill}>{(stats?.totals.partnerTotal ?? 0).toLocaleString('fr-FR')} titres partenaires</Text>
                </View>
              </View>

              <View style={styles.panel}>
                <View style={styles.panelHeader}>
                  <View style={styles.panelHeading}>
                    <Text style={styles.panelTitle}>Dernières œuvres</Text>
                    <Text style={styles.panelSubtitle}>Ajouts récents au catalogue</Text>
                  </View>
                  <Library color={colors.textSecondary} size={18} />
                </View>
                {medias.length === 0 ? (
                  <Text style={styles.emptyCatalog}>Aucune œuvre dans le catalogue.</Text>
                ) : medias.slice(0, 4).map((media) => (
                  <View key={media.id} style={styles.latestRow}>
                    {media.posterUrl ? (
                      <Image source={{ uri: media.posterUrl }} style={styles.poster} contentFit="cover" />
                    ) : (
                      <View style={[styles.poster, styles.posterPlaceholder]}>
                        <Film color={colors.textTertiary} size={17} />
                      </View>
                    )}
                    <View style={styles.latestInfo}>
                      <Text style={styles.latestTitle} numberOfLines={1}>{media.title}</Text>
                      <Text style={styles.latestMeta}>
                        {media.type === 'SERIES' ? 'Série' : media.type === 'ANIME' ? 'Animé' : 'Film'}
                        {media.releaseYear ? ` · ${media.releaseYear}` : ''}
                      </Text>
                    </View>
                    <View style={[styles.statusBadge, media.isPublished ? styles.publishedBadge : styles.draftBadge]}>
                      <Text style={[styles.statusText, media.isPublished ? styles.publishedText : styles.draftText]}>
                        {media.isPublished ? 'Publié' : 'Brouillon'}
                      </Text>
                    </View>
                  </View>
                ))}
                <View style={styles.quickActions}>
                  <TouchableOpacity
                    style={styles.quickActionPrimary}
                    onPress={() => router.push('/admin/medias')}
                    activeOpacity={0.8}
                    accessibilityRole="link"
                  >
                    <Database color={colors.primaryForeground} size={15} />
                    <Text style={styles.quickActionPrimaryText}>Gérer le catalogue</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.quickActionSecondary}
                    onPress={() => router.push('/admin/sync')}
                    activeOpacity={0.8}
                    accessibilityRole="link"
                  >
                    <Download color={colors.textPrimary} size={15} />
                    <Text style={styles.quickActionSecondaryText}>Importer</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Traffic chart */}
            {stats?.viewsByMonth && stats.viewsByMonth.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Trafic (12 derniers mois)</Text>
                <View style={styles.chartContainer}>
                  {stats.viewsByMonth.map((m) => (
                    <View key={m.label} style={styles.chartBarWrap}>
                      <View style={styles.chartBar}>
                        <View
                          style={[
                            styles.chartFill,
                            { height: `${Math.max((m.views / maxViews) * 100, 4)}%` },
                          ]}
                        />
                      </View>
                      <Text style={styles.chartLabel}>{m.label.slice(0, 3)}</Text>
                      <Text style={styles.chartValue}>{m.views}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Signups chart */}
            {stats?.signupsByMonth && stats.signupsByMonth.length > 0 && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Inscriptions (12 derniers mois)</Text>
                <View style={styles.chartContainer}>
                  {stats.signupsByMonth.map((m) => {
                    const maxS = Math.max(...stats.signupsByMonth.map((s) => s.signups), 1);
                    return (
                      <View key={m.label} style={styles.chartBarWrap}>
                        <View style={styles.chartBar}>
                          <View
                            style={[
                              styles.chartFillGreen,
                              { height: `${Math.max((m.signups / maxS) * 100, 4)}%` },
                            ]}
                          />
                        </View>
                        <Text style={styles.chartLabel}>{m.label.slice(0, 3)}</Text>
                        <Text style={styles.chartValue}>{m.signups}</Text>
                      </View>
                    );
                  })}
                </View>
              </View>
            )}

            {/* Admin menu */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Menu d&apos;administration</Text>
              {adminMenuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <TouchableOpacity
                    key={item.label}
                    style={styles.menuItem}
                    onPress={() => router.push(item.route as any)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.menuIcon, { backgroundColor: item.color + '20' }]}>
                      <Icon color={item.color} size={22} />
                    </View>
                    <View style={styles.menuTextWrap}>
                      <Text style={styles.menuLabel}>{item.label}</Text>
                      <Text style={styles.menuDesc}>{item.desc}</Text>
                    </View>
                    <ArrowLeft color={colors.textTertiary} size={16} style={{ transform: [{ rotate: '180deg' }] }} />
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Share app */}
            <View style={styles.section}>
              <TouchableOpacity
                style={styles.shareBtn}
                onPress={() =>
                  Share.share({
                    message: 'Découvrez CinéMax — votre plateforme de streaming !',
                    title: 'CinéMax',
                  })
                }
                activeOpacity={0.7}
              >
                <Send color={colors.primaryForeground} size={18} />
                <Text style={styles.shareBtnText}>Partager l&apos;application</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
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
  loadingWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 200,
  },
  section: {
    marginTop: 20,
    paddingHorizontal: 16,
  },
  welcomeCard: {
    marginHorizontal: 16,
    marginTop: 18,
    padding: 16,
    gap: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderLight,
    backgroundColor: colors.card,
  },
  welcomeCopy: {
    gap: 4,
  },
  welcomeEyebrow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  welcomeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.successLight,
  },
  welcomeEyebrowText: {
    color: colors.successLight,
    fontSize: 10,
    fontWeight: '600',
  },
  welcomeTitle: {
    color: colors.textPrimary,
    fontSize: 23,
    fontWeight: '800',
    marginTop: 7,
  },
  welcomeSubtitle: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
  },
  identityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 11,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.background,
  },
  identityAvatar: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 21,
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.3)',
    backgroundColor: 'rgba(124, 58, 237, 0.18)',
  },
  identityInitial: {
    color: colors.primaryLight,
    fontSize: 16,
    fontWeight: '700',
  },
  identityInfo: {
    flex: 1,
  },
  identityName: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  identityRole: {
    color: colors.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  identityEmail: {
    color: colors.textTertiary,
    fontSize: 10,
    marginTop: 2,
  },
  sectionTitle: {
    color: colors.textTertiary,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 13,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statCardTop: {
    minHeight: 31,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  statIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statLabel: {
    flex: 1,
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '600',
  },
  statValue: {
    color: colors.textPrimary,
    fontSize: 25,
    fontWeight: '800',
    marginTop: 8,
  },
  statDetail: {
    color: colors.textTertiary,
    fontSize: 10,
    marginTop: 2,
  },
  dashboardPanels: {
    gap: 12,
    marginTop: 20,
    paddingHorizontal: 16,
  },
  panel: {
    padding: 15,
    borderWidth: 1,
    borderColor: colors.borderLight,
    borderRadius: 16,
    backgroundColor: colors.card,
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 18,
  },
  panelHeading: {
    flex: 1,
  },
  panelTitle: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  panelSubtitle: {
    color: colors.textTertiary,
    fontSize: 10,
    marginTop: 4,
  },
  panelLink: {
    minHeight: 34,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
  },
  panelLinkText: {
    color: colors.textSecondary,
    fontSize: 10,
    fontWeight: '600',
  },
  progressRow: {
    marginBottom: 14,
  },
  progressLabels: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressLabel: {
    color: colors.textSecondary,
    fontSize: 11,
  },
  progressValue: {
    color: colors.textPrimary,
    fontSize: 11,
    fontWeight: '700',
  },
  progressPercent: {
    color: colors.textTertiary,
    fontSize: 10,
    fontWeight: '400',
  },
  progressTrack: {
    height: 7,
    overflow: 'hidden',
    borderRadius: 5,
    backgroundColor: colors.accent,
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
  },
  catalogFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 2,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  catalogPill: {
    overflow: 'hidden',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 14,
    color: colors.textSecondary,
    backgroundColor: colors.accent,
    fontSize: 10,
  },
  partnerPill: {
    overflow: 'hidden',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 14,
    color: colors.primaryLight,
    backgroundColor: 'rgba(124, 58, 237, 0.12)',
    fontSize: 10,
  },
  emptyCatalog: {
    color: colors.textTertiary,
    fontSize: 12,
    textAlign: 'center',
    paddingVertical: 24,
  },
  latestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
  },
  poster: {
    width: 40,
    height: 56,
    borderRadius: 7,
    backgroundColor: colors.muted,
  },
  posterPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  latestInfo: {
    flex: 1,
  },
  latestTitle: {
    color: colors.textPrimary,
    fontSize: 12,
    fontWeight: '600',
  },
  latestMeta: {
    color: colors.textTertiary,
    fontSize: 10,
    marginTop: 5,
  },
  statusBadge: {
    paddingHorizontal: 7,
    paddingVertical: 5,
    borderRadius: 10,
  },
  publishedBadge: {
    backgroundColor: 'rgba(52, 211, 153, 0.12)',
  },
  draftBadge: {
    backgroundColor: colors.accent,
  },
  statusText: {
    fontSize: 9,
    fontWeight: '600',
  },
  publishedText: {
    color: colors.successLight,
  },
  draftText: {
    color: colors.textTertiary,
  },
  quickActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 13,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  quickActionPrimary: {
    minHeight: 42,
    flex: 1.3,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 8,
    borderRadius: 9,
    backgroundColor: colors.primary,
  },
  quickActionPrimaryText: {
    color: colors.primaryForeground,
    fontSize: 10,
    fontWeight: '700',
  },
  quickActionSecondary: {
    minHeight: 42,
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: colors.borderLight,
    borderRadius: 9,
    backgroundColor: colors.accent,
  },
  quickActionSecondaryText: {
    color: colors.textPrimary,
    fontSize: 10,
    fontWeight: '600',
  },
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    height: 140,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chartBarWrap: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  chartBar: {
    flex: 1,
    width: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  chartFill: {
    width: '60%',
    backgroundColor: colors.primary,
    borderRadius: 4,
    minHeight: 4,
  },
  chartFillGreen: {
    width: '60%',
    backgroundColor: colors.success,
    borderRadius: 4,
    minHeight: 4,
  },
  chartLabel: {
    color: colors.textTertiary,
    fontSize: 8,
    fontWeight: '600',
  },
  chartValue: {
    color: colors.textSecondary,
    fontSize: 8,
    fontWeight: '700',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
    gap: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  menuIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuTextWrap: {
    flex: 1,
  },
  menuLabel: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
  },
  menuDesc: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 2,
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    gap: 8,
  },
  shareBtnText: {
    color: colors.primaryForeground,
    fontSize: 15,
    fontWeight: '700',
  },
});
