import React, { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '@/context/AuthContext';
import { NotificationProvider } from '@/context/NotificationContext';
import { PrivacyConsentProvider } from '@/context/PrivacyConsentContext';
import { Api } from '@/services/api';
import AdMobAppOpen from '@/components/AdMobAppOpen';
import AppPageViewTracker from '@/components/AppPageViewTracker';
import StartupLogoAnimation from '@/components/StartupLogoAnimation';

const LAST_BUILD_DATE_KEY = '@cinemax_last_build_date';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [isWakingServer, setIsWakingServer] = useState(true);
  const [isStartupAnimationVisible, setIsStartupAnimationVisible] = useState(true);
  const finishStartupAnimation = useCallback(() => setIsStartupAnimationVisible(false), []);

  // Réveiller le serveur Render au démarrage
  useEffect(() => {
    let cancelled = false;
    let woke = false;
    SplashScreen.hideAsync().catch(() => {});

    const wakeUp = async () => {
      try {
        woke = await Api.wakeServer(1);
        if (!cancelled) {
          setIsWakingServer(false);
        }
      } catch (e) {
        if (!cancelled) {
          setIsWakingServer(false);
        }
        if (!woke) {
          console.warn('Le serveur Render n\'a pas répondu après plusieurs tentatives.');
        }
        console.warn('Erreur lors du réveil du serveur:', e);
      }
    };

    wakeUp();
    return () => {
      cancelled = true;
    };
  }, []);

  // Ping périodique pour maintenir le serveur éveillé (toutes les 10 minutes)
  useEffect(() => {
    if (isWakingServer) return;

    const interval = setInterval(async () => {
      try {
        await Api.wakeServer(1);
      } catch {
        // Ignorer les erreurs de keep-alive
      }
    }, 10 * 60 * 1000);

    return () => clearInterval(interval);
  }, [isWakingServer]);

  // Vérifier s'il y a un nouveau build disponible au démarrage
  useEffect(() => {
    let cancelled = false;
    const checkForNewBuild = async () => {
      try {
        const lastKnownDate = await AsyncStorage.getItem(LAST_BUILD_DATE_KEY);
        const result = await Api.checkLatestBuild();

        if (cancelled) return;

        if (!result.latestBuild) return;

        // Si c'est la première fois ou si la date a changé → nouveau build
        if (lastKnownDate !== result.latestBuild.buildDate) {
          Alert.alert(
            'Mise à jour disponible',
            'Une nouvelle mise à jour est disponible.',
            [
              {
                text: 'Plus tard',
                style: 'cancel',
              },
              {
                text: 'Télécharger',
                onPress: () => {
                  AsyncStorage.setItem(LAST_BUILD_DATE_KEY, result.latestBuild!.buildDate);
                  router.push('/download');
                },
              },
            ]
          );
        }

        // Si c'est la première ouverture et qu'aucun build n'est connu, stocker la date
        if (!lastKnownDate) {
          await AsyncStorage.setItem(LAST_BUILD_DATE_KEY, result.latestBuild.buildDate);
        }
      } catch (e) {
        console.warn('Erreur vérification nouveau build:', e);
      }
    };

    // Délai de 2 secondes pour ne pas bloquer le démarrage
    const timeout = setTimeout(checkForNewBuild, 2000);
    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, []);

  return (
    <AuthProvider>
      <NotificationProvider>
        <ThemeProvider value={DarkTheme}>
          <SafeAreaProvider>
            <StatusBar style="light" />
            <PrivacyConsentProvider canShowPrompt={!isStartupAnimationVisible}>
              <AppPageViewTracker />
              <Stack
                screenOptions={{
                  headerShown: false,
                  contentStyle: { backgroundColor: '#09090b' },
                  animation: 'slide_from_right',
                }}
              >
                {/* Tabs group — bottom tab navigation */}
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

                {/* Non-tab screens */}
                <Stack.Screen name="assistant" />
                <Stack.Screen name="aide" />
                <Stack.Screen name="contact" />
                <Stack.Screen name="nouveautes" />
                <Stack.Screen name="conditions" />
                <Stack.Screen name="confidentialite" />
                <Stack.Screen name="mentions-legales" />
                <Stack.Screen name="explore" />
                <Stack.Screen name="media/[id]" />
                <Stack.Screen name="player" options={{ presentation: 'fullScreenModal' }} />
                <Stack.Screen name="login" options={{ presentation: 'modal' }} />
                <Stack.Screen name="forgot-password" />
                <Stack.Screen name="reset-password" />
                <Stack.Screen name="new-password" />
                <Stack.Screen name="notifications" options={{ presentation: 'modal' }} />
                <Stack.Screen name="favorites" options={{ presentation: 'modal' }} />
                <Stack.Screen name="wishlist" options={{ presentation: 'modal' }} />
                <Stack.Screen name="change-password" options={{ presentation: 'modal' }} />
                <Stack.Screen name="download" />
              </Stack>
              <AdMobAppOpen isWakingServer={isWakingServer || isStartupAnimationVisible} />
              {isStartupAnimationVisible && (
                <StartupLogoAnimation
                  isWakingServer={isWakingServer}
                  onFinished={finishStartupAnimation}
                />
              )}
            </PrivacyConsentProvider>
          </SafeAreaProvider>
        </ThemeProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}
