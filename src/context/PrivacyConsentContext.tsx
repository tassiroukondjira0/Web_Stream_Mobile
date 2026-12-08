import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { colors } from '@/theme/theme';

const PRIVACY_CONSENT_KEY = '@cinemax_privacy_consent_v1';
const PRIVACY_CONSENT_MAX_AGE_MS = 180 * 24 * 60 * 60 * 1000;

interface PrivacyConsentContextValue {
  analyticsEnabled: boolean;
  isConsentLoaded: boolean;
  hasResolvedConsent: boolean;
  openPreferences: () => void;
}

const PrivacyConsentContext = createContext<PrivacyConsentContextValue | null>(null);

export function PrivacyConsentProvider({
  children,
  canShowPrompt,
}: {
  children: React.ReactNode;
  canShowPrompt: boolean;
}) {
  const insets = useSafeAreaInsets();
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const [isConsentLoaded, setIsConsentLoaded] = useState(false);
  const [hasSavedConsent, setHasSavedConsent] = useState(false);
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [draftAnalytics, setDraftAnalytics] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [promptDismissedTemporarily, setPromptDismissedTemporarily] = useState(false);

  useEffect(() => {
    let active = true;

    AsyncStorage.getItem(PRIVACY_CONSENT_KEY)
      .then((raw) => {
        if (!active) return;
        if (raw) {
          const parsed: unknown = JSON.parse(raw);
          if (
            parsed &&
            typeof parsed === 'object' &&
            'version' in parsed &&
            parsed.version === 1 &&
            'analytics' in parsed &&
            typeof parsed.analytics === 'boolean' &&
            'savedAt' in parsed &&
            typeof parsed.savedAt === 'number' &&
            Date.now() - parsed.savedAt >= 0 &&
            Date.now() - parsed.savedAt < PRIVACY_CONSENT_MAX_AGE_MS
          ) {
            setAnalyticsEnabled(parsed.analytics);
            setHasSavedConsent(true);
          }
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsConsentLoaded(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const openPreferences = useCallback(() => {
    setDraftAnalytics(analyticsEnabled);
    setShowDetails(true);
    setSaveError(false);
    setPromptDismissedTemporarily(false);
    setIsPreferencesOpen(true);
  }, [analyticsEnabled]);

  const savePreferences = useCallback(async (enabled: boolean) => {
    try {
      await AsyncStorage.setItem(
        PRIVACY_CONSENT_KEY,
        JSON.stringify({ version: 1, analytics: enabled, savedAt: Date.now() }),
      );
      setAnalyticsEnabled(enabled);
      setHasSavedConsent(true);
      setIsPreferencesOpen(false);
      setShowDetails(false);
      setSaveError(false);
      setPromptDismissedTemporarily(false);
    } catch {
      setSaveError(true);
    }
  }, []);

  const isVisible =
    isConsentLoaded &&
    canShowPrompt &&
    !promptDismissedTemporarily &&
    (!hasSavedConsent || isPreferencesOpen);
  const hasResolvedConsent = isConsentLoaded && hasSavedConsent;

  return (
    <PrivacyConsentContext.Provider value={{ analyticsEnabled, isConsentLoaded, hasResolvedConsent, openPreferences }}>
      <View style={styles.root}>
        {children}
        {isVisible ? (
          <View style={styles.overlay}>
            <View style={styles.backdrop} />
            <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16) + 16 }]}>
              <Text style={styles.title}>Vos préférences de confidentialité</Text>
              <Text style={styles.description}>
                Avec votre accord, CinéMax mesure les pages consultées pour améliorer le service. Les publicités mobiles
                utilisent le formulaire de consentement Google AdMob, géré séparément.
              </Text>

              {showDetails ? (
                <>
                  <TouchableOpacity
                    style={styles.preferenceRow}
                    onPress={() => setDraftAnalytics((enabled) => !enabled)}
                    activeOpacity={0.75}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: draftAnalytics }}
                  >
                    <View style={[styles.checkbox, draftAnalytics && styles.checkboxActive]}>
                      {draftAnalytics ? <Text style={styles.checkmark}>✓</Text> : null}
                    </View>
                    <View style={styles.preferenceCopy}>
                      <Text style={styles.preferenceTitle}>Statistiques d’audience</Text>
                      <Text style={styles.preferenceDescription}>
                        Enregistre le chemin des pages consultées, sans transmettre le contenu de vos formulaires.
                      </Text>
                    </View>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.primaryButton}
                    onPress={() => void savePreferences(draftAnalytics)}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                  >
                    <Text style={styles.primaryButtonText}>Enregistrer mes choix</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <View style={styles.actions}>
                  <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={() => void savePreferences(false)}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                  >
                    <Text style={styles.secondaryButtonText}>Refuser</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.primaryButton}
                    onPress={() => void savePreferences(true)}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                  >
                    <Text style={styles.primaryButtonText}>Autoriser</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.customizeButton}
                    onPress={() => setShowDetails(true)}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                  >
                    <Text style={styles.customizeButtonText}>Personnaliser</Text>
                  </TouchableOpacity>
                </View>
              )}

              {saveError ? <Text style={styles.saveError}>Impossible d’enregistrer votre choix. Réessayez.</Text> : null}
              <TouchableOpacity
                style={styles.privacyLink}
                onPress={() => {
                  setIsPreferencesOpen(false);
                  setPromptDismissedTemporarily(true);
                  router.push('/confidentialite');
                }}
                activeOpacity={0.75}
                accessibilityRole="link"
              >
                <Text style={styles.privacyLinkText}>Lire la politique de confidentialité</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}
      </View>
    </PrivacyConsentContext.Provider>
  );
}

export function usePrivacyConsent() {
  const context = useContext(PrivacyConsentContext);
  if (!context) throw new Error('usePrivacyConsent doit être utilisé dans PrivacyConsentProvider.');
  return context;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'flex-end',
    zIndex: 1000,
    elevation: 1000,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
  },
  sheet: {
    maxHeight: '85%',
    paddingHorizontal: 20,
    paddingTop: 22,
    backgroundColor: colors.card,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '700',
  },
  description: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 8,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 18,
  },
  primaryButton: {
    minHeight: 44,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderRadius: 10,
    backgroundColor: colors.primary,
  },
  primaryButtonText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  secondaryButton: {
    minHeight: 44,
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  secondaryButtonText: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  customizeButton: {
    minHeight: 40,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  customizeButtonText: {
    color: colors.primaryLight,
    fontSize: 13,
    fontWeight: '600',
  },
  preferenceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginTop: 18,
    padding: 14,
    borderRadius: 12,
    backgroundColor: colors.accent,
  },
  checkbox: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  checkboxActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  checkmark: {
    color: colors.primaryForeground,
    fontSize: 15,
    fontWeight: '700',
  },
  preferenceCopy: {
    flex: 1,
  },
  preferenceTitle: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  preferenceDescription: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 4,
  },
  saveError: {
    color: colors.errorLight,
    fontSize: 12,
    marginTop: 10,
  },
  privacyLink: {
    alignItems: 'center',
    paddingTop: 14,
  },
  privacyLinkText: {
    color: colors.textTertiary,
    fontSize: 12,
    textDecorationLine: 'underline',
  },
});