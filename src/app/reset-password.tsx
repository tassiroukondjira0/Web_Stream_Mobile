import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Lock, RefreshCw } from 'lucide-react-native';
import { Api } from '@/services/api';
import { savePasswordResetSession } from '@/services/auth.utils';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { email: emailParam } = useLocalSearchParams<{ email?: string }>();
  const email = Array.isArray(emailParam) ? emailParam[0] : emailParam;
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const attemptedCodeRef = useRef<string | null>(null);

  useEffect(() => {
    if (!email) router.replace('/forgot-password');
  }, [email, router]);

  const verifyCode = async (completeCode: string) => {
    if (!email || !/^\d{6}$/.test(completeCode)) return;
    setLoading(true);
    setError('');
    setNotice('');
    try {
      await Api.verifyPasswordResetCode(email, completeCode);
      await savePasswordResetSession(email, completeCode);
      router.replace('/new-password');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Code invalide ou expiré. Vérifiez le code reçu.');
    } finally {
      setLoading(false);
    }
  };

  const handleCodeChange = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 6);
    setCode(digits);
    setError('');
    setNotice('');
    if (digits.length < 6) {
      attemptedCodeRef.current = null;
      return;
    }
    if (attemptedCodeRef.current !== digits) {
      attemptedCodeRef.current = digits;
      void verifyCode(digits);
    }
  };

  const handleResend = async () => {
    if (!email || loading) return;
    setLoading(true);
    setError('');
    try {
      const response = await Api.forgotPassword(email);
      setCode('');
      attemptedCodeRef.current = null;
      setNotice(response.message || 'Un nouveau code a été envoyé.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Impossible de renvoyer le code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ArrowLeft size={24} color="#e4e4e7" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Réinitialisation</Text>
          <View style={styles.backBtnSpacer} />
        </View>

        <View style={styles.content}>
          <Lock size={72} color="#7c3aed" style={styles.icon} />
          <Text style={styles.title}>Vérifiez votre code</Text>
          <Text style={styles.subtitle}>
            Saisissez les six chiffres envoyés à{'\n'}
            <Text style={styles.emailText}>{email ? maskEmailAddress(email) : ''}</Text>
          </Text>

          <TextInput
            style={styles.codeInput}
            placeholder="000000"
            placeholderTextColor="#71717a"
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete="sms-otp"
            maxLength={6}
            value={code}
            onChangeText={handleCodeChange}
            textAlign="center"
            editable={!loading}
            autoFocus
            accessibilityLabel="Code de vérification à six chiffres"
          />

          {loading ? <ActivityIndicator color="#a78bfa" style={styles.feedback} /> : null}
          {error ? <Text style={styles.errorText} accessibilityRole="alert">{error}</Text> : null}
          {notice ? <Text style={styles.noticeText}>{notice}</Text> : null}

          <TouchableOpacity
            style={styles.resendButton}
            onPress={handleResend}
            disabled={loading}
            activeOpacity={0.75}
            accessibilityRole="button"
          >
            <RefreshCw size={15} color="#a78bfa" />
            <Text style={styles.resendText}>Renvoyer le code</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function maskEmailAddress(address: string) {
  const [localPart, domain] = address.split('@');
  if (!localPart || !domain) return address;
  return `${localPart[0]}${'•'.repeat(Math.min(Math.max(localPart.length - 1, 3), 6))}@${domain}`;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#09090b',
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fafafa',
  },
  backBtn: {
    padding: 8,
  },
  backBtnSpacer: {
    width: 40,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  icon: {
    marginBottom: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fafafa',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    color: '#a1a1aa',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  emailText: {
    color: '#fafafa',
    fontWeight: '600',
  },
  feedback: {
    marginTop: 16,
  },
  errorText: {
    color: '#f87171',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 14,
    textAlign: 'center',
  },
  noticeText: {
    color: '#a78bfa',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 14,
    textAlign: 'center',
  },
  resendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginTop: 22,
    padding: 10,
  },
  resendText: {
    color: '#a78bfa',
    fontSize: 13,
    fontWeight: '600',
  },
  codeInput: {
    width: '100%',
    height: 56,
    backgroundColor: '#18181b',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#27272a',
    color: '#fafafa',
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: 8,
    marginBottom: 16,
  },
});
