import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Eye, EyeOff, Lock, RefreshCw } from 'lucide-react-native';
import { Api } from '@/services/api';
import { clearPasswordResetSession, getPasswordResetSession, PasswordResetSession } from '@/services/auth.utils';

export default function NewPasswordScreen() {
  const router = useRouter();
  const [session, setSession] = useState<PasswordResetSession | null>(null);
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const redirectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let active = true;
    getPasswordResetSession().then((value) => {
      if (!active) return;
      setSession(value);
      setSessionLoaded(true);
      if (!value) router.replace('/forgot-password');
    });
    return () => {
      active = false;
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, [router]);

  const handleSubmit = async () => {
    if (!session || loading) return;
    setError('');
    if (password.length < 8 || password.length > 128) {
      setError('Le mot de passe doit contenir entre 8 et 128 caractères.');
      return;
    }
    let characterTypes = 0;
    if (/[a-z]/.test(password)) characterTypes++;
    if (/[A-Z]/.test(password)) characterTypes++;
    if (/[0-9]/.test(password)) characterTypes++;
    if (/[^a-zA-Z0-9]/.test(password)) characterTypes++;
    if (characterTypes < 3) {
      setError('Utilisez au moins trois types de caractères : minuscules, majuscules, chiffres ou symboles.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    setLoading(true);
    try {
      await Api.resetPassword(session.email, session.code, password);
      await clearPasswordResetSession();
      setPassword('');
      setConfirmPassword('');
      setSuccess(true);
      redirectTimerRef.current = setTimeout(() => router.replace('/login'), 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de réinitialiser le mot de passe.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.flex}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton} activeOpacity={0.7}>
            <ArrowLeft size={22} color="#e4e4e7" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Nouveau mot de passe</Text>
          <View style={styles.backButtonSpacer} />
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {!sessionLoaded ? (
            <ActivityIndicator color="#a78bfa" size="large" />
          ) : success ? (
            <View style={styles.successCard}>
              <Lock color="#34d399" size={38} />
              <Text style={styles.title}>Mot de passe mis à jour</Text>
              <Text style={styles.description}>Redirection vers la page de connexion…</Text>
            </View>
          ) : session ? (
            <View style={styles.formCard}>
              <View style={styles.iconWrap}><Lock color="#a78bfa" size={28} /></View>
              <Text style={styles.title}>Choisissez un nouveau mot de passe</Text>
              <Text style={styles.description}>Votre code a été validé. Définissez un mot de passe différent de l’actuel et des cinq précédents.</Text>

              {error ? <Text style={styles.error} accessibilityRole="alert">{error}</Text> : null}

              <Text style={styles.label}>Nouveau mot de passe</Text>
              <View style={styles.inputWrapper}>
                <Lock color="#71717a" size={18} />
                <TextInput
                  style={styles.input}
                  placeholder="8 caractères minimum"
                  placeholderTextColor="#71717a"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoComplete="new-password"
                  textContentType="newPassword"
                  maxLength={128}
                  editable={!loading}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword((visible) => !visible)}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                >
                  {showPassword ? <EyeOff color="#71717a" size={18} /> : <Eye color="#71717a" size={18} />}
                </TouchableOpacity>
              </View>

              <Text style={styles.label}>Confirmer le mot de passe</Text>
              <View style={styles.inputWrapper}>
                <Lock color="#71717a" size={18} />
                <TextInput
                  style={styles.input}
                  placeholder="Confirmer le mot de passe"
                  placeholderTextColor="#71717a"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  autoCapitalize="none"
                  autoComplete="new-password"
                  textContentType="newPassword"
                  maxLength={128}
                  editable={!loading}
                />
                <TouchableOpacity
                  onPress={() => setShowConfirmPassword((visible) => !visible)}
                  activeOpacity={0.7}
                  accessibilityRole="button"
                  accessibilityLabel={showConfirmPassword ? 'Masquer la confirmation' : 'Afficher la confirmation'}
                >
                  {showConfirmPassword ? <EyeOff color="#71717a" size={18} /> : <Eye color="#71717a" size={18} />}
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[styles.submitButton, loading && styles.submitButtonDisabled]}
                onPress={handleSubmit}
                disabled={loading}
                activeOpacity={0.85}
                accessibilityRole="button"
              >
                {loading ? <RefreshCw color="#fff" size={17} /> : <Lock color="#fff" size={17} />}
                <Text style={styles.submitButtonText}>{loading ? 'Mise à jour…' : 'Réinitialiser le mot de passe'}</Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090b',
  },
  flex: {
    flex: 1,
  },
  header: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#27272a',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  backButtonSpacer: {
    width: 40,
  },
  headerTitle: {
    flex: 1,
    color: '#fafafa',
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  formCard: {
    padding: 20,
    borderWidth: 1,
    borderColor: '#27272a',
    borderRadius: 18,
    backgroundColor: '#121217',
  },
  successCard: {
    alignItems: 'center',
    padding: 24,
    borderWidth: 1,
    borderColor: '#27272a',
    borderRadius: 18,
    backgroundColor: '#121217',
  },
  iconWrap: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    borderRadius: 17,
    backgroundColor: 'rgba(124, 58, 237, 0.16)',
  },
  title: {
    color: '#fafafa',
    fontSize: 20,
    lineHeight: 27,
    fontWeight: '700',
    textAlign: 'center',
  },
  description: {
    color: '#a1a1aa',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 18,
  },
  label: {
    color: '#d4d4d8',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
    marginTop: 12,
  },
  inputWrapper: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#3f3f46',
    borderRadius: 11,
    backgroundColor: '#09090b',
  },
  input: {
    flex: 1,
    color: '#fafafa',
    fontSize: 14,
  },
  error: {
    color: '#f87171',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 14,
  },
  submitButton: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 20,
    paddingHorizontal: 12,
    borderRadius: 11,
    backgroundColor: '#7c3aed',
  },
  submitButtonDisabled: {
    opacity: 0.65,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
});