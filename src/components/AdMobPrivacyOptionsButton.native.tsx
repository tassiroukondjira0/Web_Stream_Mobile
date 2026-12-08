import React, { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ChevronRight, Megaphone } from 'lucide-react-native';
import { showAdPrivacyOptions } from '@/services/ads';
import { colors } from '@/theme/theme';

export default function AdMobPrivacyOptionsButton() {
  const [loading, setLoading] = useState(false);

  const openOptions = async () => {
    if (loading) return;
    setLoading(true);
    const shown = await showAdPrivacyOptions();
    setLoading(false);
    if (!shown) {
      Alert.alert(
        'Préférences publicitaires',
        'Aucune option de confidentialité publicitaire supplémentaire n’est requise pour votre région.',
      );
    }
  };

  return (
    <TouchableOpacity
      style={styles.row}
      onPress={() => void openOptions()}
      activeOpacity={0.75}
      accessibilityRole="button"
    >
      <Megaphone color={colors.primary} size={20} />
      <View style={styles.copy}>
        <Text style={styles.title}>Préférences publicitaires</Text>
        <Text style={styles.description}>Gérer le consentement Google AdMob</Text>
      </View>
      {loading ? <ActivityIndicator color={colors.primary} size="small" /> : <ChevronRight color={colors.textTertiary} size={16} />}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 16,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.card,
  },
  copy: {
    flex: 1,
  },
  title: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  description: {
    color: colors.textTertiary,
    fontSize: 10,
    marginTop: 3,
  },
});