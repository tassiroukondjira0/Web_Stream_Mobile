import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { PageHeader } from '@/components/InfoPageLayout';
import { colors } from '@/theme/theme';

const SITE_URL = 'https://www.cinemax-stream.site';

export function LegalDocumentScreen({ title, path }: { title: string; path: string }) {
  const url = `${SITE_URL}${path}`;

  return (
    <View style={styles.container}>
      <PageHeader title={title} />
      <WebView
        source={{ uri: url }}
        style={styles.webView}
        originWhitelist={['https://*']}
        startInLoadingState
        renderLoading={() => <View style={styles.loading}><ActivityIndicator color={colors.primary} size="large" /></View>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  webView: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});