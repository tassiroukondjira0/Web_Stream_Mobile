import React, { useEffect, useRef } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

const MINIMUM_DISPLAY_DURATION = 1900;
const EXIT_DURATION = 350;

type StartupLogoAnimationProps = {
  isWakingServer: boolean;
  onFinished: () => void;
};

export default function StartupLogoAnimation({
  isWakingServer,
  onFinished,
}: StartupLogoAnimationProps) {
  const startedAt = useRef(0);
  const logoProgress = useSharedValue(0);
  const haloProgress = useSharedValue(0.28);
  const titleProgress = useSharedValue(0);
  const overlayOpacity = useSharedValue(1);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoProgress.value,
    transform: [
      { scale: 0.78 + logoProgress.value * 0.22 },
      { translateY: 12 * (1 - logoProgress.value) },
    ],
  }));
  const haloStyle = useAnimatedStyle(() => ({
    opacity: haloProgress.value,
    transform: [{ scale: 0.9 + haloProgress.value * 0.2 }],
  }));
  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleProgress.value,
    transform: [{ translateY: 10 * (1 - titleProgress.value) }],
  }));
  const overlayStyle = useAnimatedStyle(() => ({ opacity: overlayOpacity.value }));

  useEffect(() => {
    startedAt.current = Date.now();
    logoProgress.set(withTiming(1, {
      duration: 700,
      easing: Easing.out(Easing.cubic),
    }));
    haloProgress.set(withRepeat(
      withTiming(0.55, { duration: 900, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    ));
    titleProgress.set(withDelay(
      250,
      withTiming(1, { duration: 500, easing: Easing.out(Easing.cubic) })
    ));
  }, [haloProgress, logoProgress, titleProgress]);

  useEffect(() => {
    if (isWakingServer) return;

    const remainingDuration = Math.max(
      0,
      MINIMUM_DISPLAY_DURATION - (Date.now() - startedAt.current)
    );
    let finishTimer: ReturnType<typeof setTimeout> | undefined;
    const exitTimer = setTimeout(() => {
      overlayOpacity.set(withTiming(0, {
        duration: EXIT_DURATION,
        easing: Easing.in(Easing.cubic),
      }));
      finishTimer = setTimeout(onFinished, EXIT_DURATION);
    }, remainingDuration);

    return () => {
      clearTimeout(exitTimer);
      if (finishTimer) clearTimeout(finishTimer);
    };
  }, [isWakingServer, onFinished, overlayOpacity]);

  return (
    <Animated.View style={[styles.backdrop, overlayStyle]}>
      <View style={styles.brand}>
        <View style={styles.logoStage}>
          <Animated.View style={[styles.halo, haloStyle]} />
          <Animated.View style={[styles.logo, logoStyle]}>
            <Image
              source={require('../../assets/images/icon.png')}
              style={styles.logoImage}
              accessibilityLabel="Logo CinéMax"
            />
          </Animated.View>
        </View>
        <Animated.View style={[styles.brandText, titleStyle]}>
          <Text style={styles.title}>CINÉMAX</Text>
          <Text style={styles.subtitle}>FILMS · SÉRIES · ANIMÉS</Text>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 10,
    elevation: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#09090b',
  },
  brand: {
    alignItems: 'center',
  },
  logoStage: {
    width: 210,
    height: 210,
    alignItems: 'center',
    justifyContent: 'center',
  },
  halo: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: '#6d28d9',
    shadowColor: '#8b5cf6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.55,
    shadowRadius: 38,
    elevation: 18,
  },
  logo: {
    width: 120,
    height: 120,
  },
  logoImage: {
    width: '100%',
    height: '100%',
    borderRadius: 28,
  },
  brandText: {
    alignItems: 'center',
    marginTop: 2,
  },
  title: {
    color: '#ffffff',
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 4,
  },
  subtitle: {
    marginTop: 8,
    color: '#a1a1aa',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 2,
  },
});