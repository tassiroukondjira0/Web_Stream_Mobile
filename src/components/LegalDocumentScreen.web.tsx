import React from 'react';
import { Linking, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { InfoPageLayout } from '@/components/InfoPageLayout';
import { colors } from '@/theme/theme';

const SITE_URL = 'https://www.cinemax-stream.site';

export function LegalDocumentScreen({ title, path }: { title: string; path: string }) {
  return (
    <InfoPageLayout title={title}>
      <Text style={styles.message}>Le document juridique complet est disponible sur le site CinéMax.</Text>
      <TouchableOpacity style={styles.button} onPress={() => Linking.openURL(`${SITE_URL}${path}`)} activeOpacity={0.8}>
        <Text style={styles.buttonText}>Ouvrir le document</Text>
      </TouchableOpacity>
    </InfoPageLayout>
  );
}

const styles = StyleSheet.create({
  message: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
  },
  button: {
    marginTop: 16,
    paddingVertical: 13,
    borderRadius: 9,
    alignItems: 'center',
    backgroundColor: colors.primary,
  },
  buttonText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '700',
  },
});