import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { Sparkles, X } from 'lucide-react-native';
import { colors } from '@/theme/theme';
import { PREMIUM_PROMOTION_END_AT, PREMIUM_PROMOTION_START_AT } from '@/services/premium-promotion';

const START_AT = Date.parse(PREMIUM_PROMOTION_START_AT);
const END_AT = Date.parse(PREMIUM_PROMOTION_END_AT);
const DISMISSAL_KEY = 'premium-promotion-dismissed-2026-12';

export function PromotionCountdown() {
  const router = useRouter();
  const [now, setNow] = useState<number | null>(null);
  const [visible, setVisible] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;

    void AsyncStorage.getItem(DISMISSAL_KEY)
      .then((value) => {
        if (active) setVisible(value !== '1');
      })
      .catch(() => {
        if (active) setVisible(true);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (visible !== true) return;

    const timer = setInterval(() => {
      const timestamp = Date.now();
      setNow(timestamp);
      if (timestamp >= END_AT) clearInterval(timer);
    }, 1000);
    return () => clearInterval(timer);
  }, [visible]);

  if (visible !== true || now === null || now >= END_AT) return null;

  const promotionActive = now >= START_AT;
  const remainingSeconds = Math.max(0, Math.floor(((promotionActive ? END_AT : START_AT) - now) / 1000));
  const countdown = [
    { value: Math.floor(remainingSeconds / 86400), label: 'j' },
    { value: Math.floor((remainingSeconds % 86400) / 3600), label: 'h' },
    { value: Math.floor((remainingSeconds % 3600) / 60), label: 'min' },
    { value: remainingSeconds % 60, label: 's' },
  ];

  const dismiss = () => {
    setVisible(false);
    void AsyncStorage.setItem(DISMISSAL_KEY, '1').catch(() => undefined);
  };

  return (
    <View style={styles.container}>
      <View style={styles.heading}>
        <Sparkles color={colors.warning} size={19} />
        <Text style={styles.title}>
          {promotionActive ? 'Les offres Premium se terminent dans' : 'La promotion Premium commence dans'}
        </Text>
        <TouchableOpacity
          onPress={dismiss}
          activeOpacity={0.7}
          style={styles.closeButton}
          accessibilityRole="button"
          accessibilityLabel="Fermer la promotion"
        >
          <X color={colors.textSecondary} size={18} />
        </TouchableOpacity>
      </View>

      <View style={styles.countdown}>
        {countdown.map(({ value, label }) => (
          <View key={label} style={styles.timeUnit}>
            <Text style={styles.timeValue}>{String(value).padStart(2, '0')}</Text>
            <Text style={styles.timeLabel}>{label}</Text>
          </View>
        ))}
      </View>

      <TouchableOpacity
        onPress={() => router.push('/premium')}
        activeOpacity={0.8}
        style={styles.offerButton}
        accessibilityRole="button"
      >
        <Text style={styles.offerButtonText}>Découvrir les offres 1, 3, 6, 9 et 12 mois</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginTop: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: `${colors.warning}55`,
    backgroundColor: '#1C1710',
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  closeButton: {
    padding: 4,
  },
  countdown: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  timeUnit: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#00000055',
  },
  timeValue: {
    color: colors.warning,
    fontSize: 16,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  timeLabel: {
    color: colors.textSecondary,
    fontSize: 10,
  },
  offerButton: {
    alignItems: 'center',
    marginTop: 12,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: colors.warning,
  },
  offerButtonText: {
    color: colors.background,
    fontSize: 13,
    fontWeight: '800',
  },
});