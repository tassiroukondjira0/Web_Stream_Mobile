import React, { useCallback, useEffect, useState, useMemo } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useVideoPlayer, VideoView } from 'expo-video';
import { WebView } from 'react-native-webview';
import { ArrowLeft, BookOpen, Check, RefreshCw, Server, Volume2 } from 'lucide-react-native';
import { Api, getBaseApiUrl, resolveApiUrl } from '@/services/api';
import {
  cleanTitle,
  isVidzyUrl,
  mergeMediaSources,
  normalizeMediaIndex,
  selectPreferredMediaSource,
} from '@/services/media.utils';
import { MediaSourceItem } from '@/types/media';

const CHROME_USER_AGENT =
    'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';

type ResolvedSources = {
  sources: MediaSourceItem[];
  activeUrl: string | null;
  error: string | null;
};

export default function PlayerScreen() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    id?: string;
    externalId?: string;
    title?: string;
    tmdbId?: string;
    type?: string;
    provider?: string;
    webPath?: string;
    streamUrl?: string;
  }>();

  const [loading, setLoading] = useState(true);
  const [sources, setSources] = useState<MediaSourceItem[]>([]);

  const [selectedLang, setSelectedLang] = useState('VF');
  const [selectedHost, setSelectedHost] = useState('');
  const [selectedSeason, setSelectedSeason] = useState<number | null>(null);
  const [selectedEpisode, setSelectedEpisode] = useState<number | null>(null);

  const [activeUrl, setActiveUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [reloadCount, setReloadCount] = useState(0);
  const [showWebFallback, setShowWebFallback] = useState(false);
  const [synopsis, setSynopsis] = useState<string | null>(null);

  const mediaType = (params.type || 'movie').toLowerCase();

  const isSeries =
      mediaType === 'series' || mediaType === 'anime';

  const provider = (params.provider || 'FSTREAMTV').toUpperCase();

  const targetId =
      provider === 'TMDB'
          ? params.tmdbId || params.externalId || params.id
          : params.externalId || params.id;

  const fallbackPageUrl = useMemo(() => {
    const path = params.webPath?.trim();
    if (!path || !path.startsWith('/') || path.startsWith('//') || path.includes('\\')) return null;
    return resolveApiUrl(path);
  }, [params.webPath]);

  const isDirect = activeUrl
      ? /\.(m3u8|mp4|webm)($|\?)/i.test(activeUrl)
      : false;

  // Lecteur vidéo natif
  const player = useVideoPlayer(
      isDirect ? activeUrl : null,
      (p) => {
        p.loop = false;
        p.play();
      }
  );

  useEffect(() => {
    if (isDirect && activeUrl && player) {
      try {
        player.replace(activeUrl);
        player.play();
      } catch (e) {
        console.warn('Erreur replace expo-video :', e);
      }
    }
  }, [isDirect, activeUrl, player]);

  // Récupération des sources vidéo
  const resolveSources = useCallback(async (): Promise<ResolvedSources> => {
    // Cas d'une URL directement transmise
    if (params.streamUrl) {
      const streamUrl = resolveApiUrl(params.streamUrl);

      return {
        sources: [
          {
            host: 'direct',
            label: 'Direct',
            lang: 'VF',
            season: null,
            episode: null,
            url: streamUrl,
          },
        ],
        activeUrl: streamUrl,
        error: null,
      };
    }


    if (!targetId) {
      return {
        sources: [],
        activeUrl: null,
        error: 'Identifiant de vidéo introuvable.',
      };
    }

    let sourceError: unknown;
    let resolved: MediaSourceItem[] = [];
    try {
      const apiType = mediaType === 'anime' ? 'anime' : mediaType === 'series' ? 'series' : 'movie';
      const res = await Api.getMediaSources(
          targetId,
          apiType,
          params.provider || 'FSTREAMTV',
          params.title || ''
      );

      resolved = (res?.sources ?? [])
          .filter((source) => typeof source.url === 'string' && source.url.trim().length > 0)
          .map((source) => ({
            ...source,
            url: resolveApiUrl(source.url),
            season: normalizeMediaIndex(source.season),
            episode: normalizeMediaIndex(source.episode),
          }));
    } catch (apiError) {
      sourceError = apiError;
    }

    const playbackId = provider === 'TMDB' ? params.tmdbId || params.externalId || targetId : null;
    if (isSeries && playbackId && /^\d{1,10}$/.test(playbackId)) {
      try {
        const playback = await Api.getMediaPlayback({
          tmdbId: playbackId,
          type: 'tv',
          title: params.title || '',
        });
        const playbackSources = (playback.sources ?? [])
            .filter((source) => typeof source.url === 'string' && source.url.trim().length > 0)
            .map((source) => ({
              ...source,
              url: resolveApiUrl(source.url),
              season: normalizeMediaIndex(source.season),
              episode: normalizeMediaIndex(source.episode),
            }));
        resolved = mergeMediaSources(resolved, playbackSources);
      } catch {
        // Les sources directes restent utilisables si les métadonnées de playback sont indisponibles.
      }
    }

    if (resolved.length > 0) {
      const firstSource = isSeries
          ? resolved.find((source) => source.season !== null && source.episode !== null) ?? resolved[0]
          : resolved[0];
      const initialSource = selectPreferredMediaSource(
          resolved.filter(
              (source) =>
                  (source.lang || '').toLowerCase() === (firstSource.lang || '').toLowerCase() &&
                  source.season === firstSource.season &&
                  source.episode === firstSource.episode,
          ),
      ) ?? firstSource;
      return {
        sources: resolved,
        activeUrl: initialSource.url,
        error: null,
      };
    }

    console.warn('Erreur de récupération des sources vidéo :', sourceError);
    return {
      sources: [],
      activeUrl: null,
      error: sourceError instanceof Error
          ? sourceError.message
          : 'Aucune source vidéo valide n’a été fournie par le serveur. Réessaie plus tard.',
    };
  }, [
    params.streamUrl,
    params.provider,
    params.title,
    params.tmdbId,
    params.externalId,
    mediaType,
    isSeries,
    provider,
    targetId,
  ]);

  // Application des sources récupérées
  const applySources = useCallback((result: ResolvedSources) => {
    setSources(result.sources);
    const useWebFallback = result.sources.length === 0 && fallbackPageUrl !== null;
    setShowWebFallback(useWebFallback);
    setError(useWebFallback ? null : result.error);
    setActiveUrl(result.activeUrl);

    const first = result.sources.find((source) => source.url === result.activeUrl) ??
        (isSeries
            ? result.sources.find((source) => source.season !== null && source.episode !== null) ?? result.sources[0]
            : result.sources[0]);

    if (first) {
      setSelectedLang(first.lang || 'VF');
      setSelectedHost(first.host);
      setSelectedSeason(first.season);
      setSelectedEpisode(first.episode);
    }

    setLoading(false);
  }, [fallbackPageUrl, isSeries]);

  // Rechargement
  const reload = useCallback(() => {
    setLoading(true);
    setError(null);
    setShowWebFallback(false);

    setReloadCount((count) => count + 1);

    void (async () => {
      const result = await resolveSources();
      applySources(result);
    })();
  }, [applySources, resolveSources]);

  // Chargement initial
  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const result = await resolveSources();

      if (cancelled) return;

      applySources(result);
    })();

    return () => {
      cancelled = true;
    };
  }, [resolveSources, applySources]);

  // Charge le synopsis depuis TMDB
  useEffect(() => {
    if (!params.title) return;

    let cancelled = false;
    (async () => {
      try {
        const cleaned = cleanTitle(params.title);
        const { overview } = await Api.getMediaOverview(cleaned);
        if (!cancelled && overview) {
          setSynopsis(overview);
        }
      } catch {
        // Silencieux : pas de synopsis affiché
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [params.title]);

  // Langues disponibles
  const availableLangs = useMemo(() => {
    const langs = Array.from(
        new Set(sources.map((source) => source.lang || 'VF'))
    );

    return langs.length > 0 ? langs : ['VF'];
  }, [sources]);

  // Sources de la langue sélectionnée
  const langSources = useMemo(() => {
    const list = sources.filter(
        (source) => (source.lang || 'VF') === selectedLang
    );

    return list.length > 0 ? list : sources;
  }, [sources, selectedLang]);

  // Saisons disponibles
  const seasons = useMemo(() => {
    return Array.from(
        new Set(
            langSources
                .map((source) => source.season)
                .filter((season): season is number => season !== null)
        )
    ).sort((a, b) => a - b);
  }, [langSources]);

  // Sources de la saison sélectionnée
  const seasonSources = useMemo(() => {
    if (selectedSeason === null) return [];
    return langSources.filter((source) => source.season === selectedSeason);
  }, [langSources, selectedSeason]);

  // Épisodes de la saison sélectionnée
  const episodes = useMemo(() => {
    return Array.from(
        new Set(
            seasonSources
                .map((source) => source.episode)
                .filter((episode): episode is number => episode !== null)
        )
    ).sort((a, b) => a - b);
  }, [seasonSources]);

  // Serveurs disponibles pour l'épisode sélectionné
  const episodeSources = useMemo(() => {
    if (selectedEpisode === null) return [];
    return seasonSources.filter((source) => source.episode === selectedEpisode);
  }, [seasonSources, selectedEpisode]);

  const selectedEpisodeLabel = [
    selectedSeason !== null ? `S${selectedSeason}` : null,
    selectedEpisode !== null ? `Ép. ${selectedEpisode}` : null,
  ].filter((label): label is string => label !== null).join(' ');

  // Document affiché dans le WebView
  const webViewSource = useMemo(() => {
    if (!activeUrl) return null;

    const headers = isVidzyUrl(activeUrl)
      ? undefined
      : {
          Referer: getBaseApiUrl(),
          Origin: getBaseApiUrl(),
        };

    return {
      uri: activeUrl,
      ...(headers ? { headers } : {}),
    };
  }, [activeUrl]);

  const fallbackWebViewSource = useMemo(() => {
    if (!fallbackPageUrl) return null;

    return {
      uri: fallbackPageUrl,
      headers: {
        Referer: getBaseApiUrl(),
        Origin: getBaseApiUrl(),
      },
    };
  }, [fallbackPageUrl]);

  // Changement de langue
  const handleSelectLang = (lang: string) => {
    setSelectedLang(lang);

    const available = sources.filter(
        (source) => (source.lang || 'VF') === lang
    );

    if (available.length > 0) {
      const firstSource = available[0];
      const target = selectPreferredMediaSource(
          available.filter(
              (source) => source.season === firstSource.season && source.episode === firstSource.episode,
          ),
      ) ?? firstSource;

      setSelectedSeason(target.season);
      setSelectedEpisode(target.episode);
      setSelectedHost(target.host);
      setActiveUrl(target.url);
    }
  };

  // Changement de saison
  const handleSelectSeason = (season: number) => {
    setSelectedSeason(season);

    const firstSource = langSources.find((source) => source.season === season);
    const target = firstSource
        ? selectPreferredMediaSource(
            langSources.filter(
                (source) => source.season === season && source.episode === firstSource.episode,
            ),
        ) ?? firstSource
        : null;

    if (target) {
      setSelectedEpisode(target.episode);
      setSelectedHost(target.host);
      setActiveUrl(target.url);
    }

    if (provider === 'TMDB' && isSeries && targetId && /^\d{1,10}$/.test(targetId)) {
      void Api.getMediaPlayback({
        tmdbId: targetId,
        type: 'tv',
        title: params.title || '',
        season,
      })
        .then((playback) => {
          const playbackSources = (playback.sources ?? [])
            .filter((source) => typeof source.url === 'string' && source.url.trim().length > 0)
            .map((source) => ({
              ...source,
              url: resolveApiUrl(source.url),
              season: normalizeMediaIndex(source.season),
              episode: normalizeMediaIndex(source.episode),
            }));

          if (playbackSources.length > 0) {
            setSources((current) => mergeMediaSources(current, playbackSources));
          }
        })
        .catch(() => {
          // Les sources déjà chargées restent utilisables si les autres hébergeurs sont indisponibles.
        });
    }
  };

  // Changement de serveur
  const handleSelectHost = (source: MediaSourceItem) => {
    setSelectedHost(source.host);
    setActiveUrl(source.url);
  };

  // Changement d'épisode
  const handleSelectEpisode = (episode: number) => {
    setSelectedEpisode(episode);

    const target = selectPreferredMediaSource(seasonSources.filter((source) => source.episode === episode));

    if (target) {
      setSelectedHost(target.host);
      setActiveUrl(target.url);
    }
  };

  return (
      <View style={styles.container}>
        {/* En-tête */}
        <SafeAreaView edges={['top']} style={styles.header}>
          <TouchableOpacity
              style={styles.circleBtn}
              onPress={() => router.back()}
              activeOpacity={0.8}
          >
            <ArrowLeft color="#ffffff" size={22} />
          </TouchableOpacity>

          <View style={styles.headerTitleContainer}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {cleanTitle(params.title) || 'Lecture Vidéo'}
            </Text>

            {selectedHost ? (
                <Text style={styles.headerSub}>
                  {selectedHost} • {selectedLang}
                  {isSeries && selectedEpisodeLabel ? ` • ${selectedEpisodeLabel}` : ''}
                </Text>
            ) : null}
          </View>
        </SafeAreaView>

        {/* Lecteur vidéo */}
        <View style={showWebFallback ? styles.fallbackSurface : styles.videoSurface}>
          {showWebFallback && fallbackWebViewSource ? (
              <WebView
                  key={`${fallbackPageUrl}#${reloadCount}`}
                  source={fallbackWebViewSource}
                  style={styles.videoPlayer}
                  originWhitelist={['*']}
                  allowsFullscreenVideo
                  javaScriptEnabled
                  domStorageEnabled
                  mixedContentMode="always"
                  mediaPlaybackRequiresUserAction={false}
                  allowsInlineMediaPlayback
                  userAgent={CHROME_USER_AGENT}
                  onError={() => {
                    setShowWebFallback(false);
                    setError('Impossible de charger la page de lecture du site. Vérifie ta connexion puis réessaie.');
                  }}
              />
          ) : loading ? (
              <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#e50914" />
                <Text style={styles.loadingText}>
                  Recherche des serveurs disponibles...
                </Text>
              </View>
          ) : error ? (
              <View style={styles.centerContainer}>
                <Text style={styles.errorText}>{error}</Text>

                <TouchableOpacity
                    style={styles.retryBtn}
                    onPress={reload}
                >
                  <RefreshCw color="#ffffff" size={16} />
                  <Text style={styles.retryText}>Réessayer</Text>
                </TouchableOpacity>
              </View>
          ) : activeUrl && isDirect ? (
              <VideoView
                  style={styles.videoPlayer}
                  player={player}
                  nativeControls
                  allowsPictureInPicture
                  startsPictureInPictureAutomatically
              />
          ) : activeUrl && !webViewSource ? (
              <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#e50914" />
                <Text style={styles.loadingText}>
                  Chargement du lecteur...
                </Text>
              </View>
          ) : activeUrl && webViewSource ? (
              <WebView
                  key={`${activeUrl}#${reloadCount}`}
                  source={webViewSource}
                  style={styles.videoPlayer}
                  originWhitelist={['*']}
                  allowsFullscreenVideo
                  javaScriptEnabled
                  domStorageEnabled
                  mixedContentMode="always"
                  mediaPlaybackRequiresUserAction={false}
                  allowsInlineMediaPlayback
                  userAgent={CHROME_USER_AGENT}
                  onError={() => {
                    setError(
                        'Impossible de charger le lecteur vidéo. Vérifie ta connexion puis réessaie.'
                    );
                  }}
              />
          ) : null}
        </View>

        {/* Commandes du lecteur */}
        {!showWebFallback && (
        <ScrollView
            style={styles.controlsScroll}
            showsVerticalScrollIndicator={false}
        >
          {/* Synopsis */}
          {synopsis && (
              <View style={styles.controlSection}>
                <View style={styles.sectionHeader}>
                  <BookOpen color="#a1a1aa" size={16} />
                  <Text style={styles.sectionTitle}>
                    Synopsis
                  </Text>
                </View>
                <Text style={styles.synopsisText} numberOfLines={10}>
                  {synopsis}
                </Text>
              </View>
          )}

          {/* Langues */}
          {availableLangs.length > 1 && (
              <View style={styles.controlSection}>
                <View style={styles.sectionHeader}>
                  <Volume2 color="#a1a1aa" size={16} />
                  <Text style={styles.sectionTitle}>
                    Langue audio
                  </Text>
                </View>

                <View style={styles.pillsRow}>
                  {availableLangs.map((lang) => (
                      <TouchableOpacity
                          key={lang}
                          style={[
                            styles.pill,
                            selectedLang === lang && styles.activePill,
                          ]}
                          onPress={() => handleSelectLang(lang)}
                          activeOpacity={0.8}
                      >
                        <Text
                            style={[
                              styles.pillText,
                              selectedLang === lang &&
                              styles.activePillText,
                            ]}
                        >
                          {lang}
                        </Text>
                      </TouchableOpacity>
                  ))}
                </View>
              </View>
          )}

          {/* Saisons */}
          {isSeries && (seasons.length > 1 || (seasons.length === 1 && selectedSeason === null)) && (
              <View style={styles.controlSection}>
                <Text style={styles.sectionTitle}>Saisons</Text>

                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.seasonsScroll}>
                  {seasons.map((season) => (
                      <TouchableOpacity
                          key={season}
                          style={[
                            styles.pill,
                            selectedSeason === season &&
                            styles.activePill,
                          ]}
                          onPress={() => handleSelectSeason(season)}
                          activeOpacity={0.8}
                      >
                        <Text
                            style={[
                              styles.pillText,
                              selectedSeason === season &&
                              styles.activePillText,
                            ]}
                        >
                          Saison {season}
                        </Text>
                      </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
          )}

          {/* Serveurs */}
          {episodeSources.length > 0 && (
              <View style={styles.controlSection}>
                <View style={styles.sectionHeader}>
                  <Server color="#a1a1aa" size={16} />
                  <Text style={styles.sectionTitle}>
                    Changer de serveur
                  </Text>
                </View>

                <View style={styles.pillsRow}>
                  {episodeSources.map((source, index) => {
                    const isActive = activeUrl === source.url;

                    return (
                        <TouchableOpacity
                            key={`${source.host}-${index}`}
                            style={[
                              styles.serverPill,
                              isActive && styles.activeServerPill,
                            ]}
                            onPress={() => handleSelectHost(source)}
                            activeOpacity={0.8}
                        >
                          {isActive && (
                              <Check color="#ffffff" size={14} />
                          )}

                          <Text
                              style={[
                                styles.serverPillText,
                                isActive &&
                                styles.activeServerPillText,
                              ]}
                          >
                            {source.label || source.host}
                          </Text>
                        </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
          )}

          {/* Épisodes */}
          {isSeries && episodes.length > 0 && (
              <View style={styles.controlSection}>
                <Text style={styles.sectionTitle}>
                  Épisodes — Saison {selectedSeason ?? '—'}
                </Text>

                <View style={styles.episodesVerticalList}>
                  {episodes.map((episode) => {
                    const epSource = episodeSources.find(
                        (s) => s.episode === episode && s.season === selectedSeason
                    );
                    const epTitle = epSource?.label || '';
                    const isActive = selectedEpisode === episode;

                    return (
                        <TouchableOpacity
                            key={episode}
                            style={[
                              styles.episodeRow,
                              isActive && styles.activeEpisodeRow,
                            ]}
                            onPress={() => handleSelectEpisode(episode)}
                            activeOpacity={0.7}
                        >
                          <View style={styles.episodeNumberContainer}>
                            <Text
                                style={[
                                  styles.episodeNumber,
                                  isActive && styles.activeEpisodeNumber,
                                ]}
                            >
                              {episode}
                            </Text>
                          </View>
                          <View style={styles.episodeInfo}>
                            <Text
                                style={[
                                  styles.episodeTitle,
                                  isActive && styles.activeEpisodeTitle,
                                ]}
                            >
                              {epTitle || `Épisode ${episode}`}
                            </Text>
                          </View>
                        </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
          )}

          <View style={styles.bottomSpacer} />
        </ScrollView>
        )}
      </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090b',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 12,
    backgroundColor: '#09090b',
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#18181b',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  headerSub: {
    color: '#a1a1aa',
    fontSize: 12,
    marginTop: 2,
  },
  videoSurface: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000000',
    overflow: 'hidden',
  },
  fallbackSurface: {
    flex: 1,
    width: '100%',
    backgroundColor: '#000000',
    overflow: 'hidden',
  },
  videoPlayer: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#000000',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    color: '#a1a1aa',
    marginTop: 10,
    fontSize: 13,
  },
  errorText: {
    color: '#ef4444',
    fontSize: 14,
    marginBottom: 12,
    textAlign: 'center',
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#e50914',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 6,
  },
  retryText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 13,
  },
  controlsScroll: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
  },
  controlSection: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  sectionTitle: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  synopsisText: {
    color: '#a1a1aa',
    fontSize: 14,
    lineHeight: 20,
  },
  pillsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  pill: {
    backgroundColor: '#18181b',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#27272a',
  },
  activePill: {
    backgroundColor: '#e50914',
    borderColor: '#e50914',
  },
  pillText: {
    color: '#d4d4d8',
    fontSize: 13,
    fontWeight: '600',
  },
  activePillText: {
    color: '#ffffff',
  },
  serverPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#18181b',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#27272a',
  },
  activeServerPill: {
    backgroundColor: '#e50914',
    borderColor: '#e50914',
  },
  serverPillText: {
    color: '#e4e4e7',
    fontSize: 13,
    fontWeight: '600',
  },
  activeServerPillText: {
    color: '#ffffff',
  },
  seasonsScroll: {
    flexDirection: 'row',
    paddingVertical: 4,
    gap: 10,
  },
  episodesVerticalList: {
    gap: 6,
  },
  episodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#18181b',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#27272a',
    gap: 12,
  },
  activeEpisodeRow: {
    backgroundColor: '#e50914',
    borderColor: '#e50914',
  },
  episodeNumberContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#27272a',
    justifyContent: 'center',
    alignItems: 'center',
  },
  episodeNumber: {
    color: '#a1a1aa',
    fontSize: 14,
    fontWeight: '700',
  },
  activeEpisodeNumber: {
    color: '#ffffff',
  },
  episodeInfo: {
    flex: 1,
  },
  episodeTitle: {
    color: '#d4d4d8',
    fontSize: 14,
    fontWeight: '500',
  },
  activeEpisodeTitle: {
    color: '#ffffff',
    fontWeight: '600',
  },
  bottomSpacer: {
    height: 40,
  },
});