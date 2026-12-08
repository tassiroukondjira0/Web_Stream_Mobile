import { useEffect } from 'react';
import { Platform } from 'react-native';
import { usePathname } from 'expo-router';
import { usePrivacyConsent } from '@/context/PrivacyConsentContext';
import { Api } from '@/services/api';

export default function AppPageViewTracker() {
  const pathname = usePathname();
  const { analyticsEnabled, isConsentLoaded } = usePrivacyConsent();

  useEffect(() => {
    if (Platform.OS === 'web' || !isConsentLoaded || !analyticsEnabled || !pathname) return;
    void Api.trackPageView(pathname).catch(() => {});
  }, [analyticsEnabled, isConsentLoaded, pathname]);

  return null;
}