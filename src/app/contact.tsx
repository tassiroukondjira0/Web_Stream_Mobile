import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Linking,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { InfoPageLayout } from '@/components/InfoPageLayout';
import { Api } from '@/services/api';
import { colors } from '@/theme/theme';

const SUBJECTS = [
  { value: 'general', label: 'Question générale' },
  { value: 'account', label: 'Problème de compte' },
  { value: 'payment', label: 'Problème de paiement' },
  { value: 'player', label: 'Problème de lecture' },
  { value: 'premium', label: 'Abonnement Premium' },
  { value: 'suggestion', label: 'Suggestion' },
  { value: 'other', label: 'Autre' },
];

export default function ContactScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('general');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ success: boolean; message: string } | null>(null);

  const submit = async () => {
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();
    if (!cleanName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || !cleanMessage) {
      setFeedback({ success: false, message: 'Vérifiez votre nom, votre adresse e-mail et votre message.' });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      await Api.submitContactMessage({ name: cleanName, email: cleanEmail, subject, message: cleanMessage });
      setName('');
      setEmail('');
      setSubject('general');
      setMessage('');
      setFeedback({ success: true, message: 'Votre message a bien été enregistré. Notre équipe vous répondra dès que possible.' });
    } catch (error) {
      setFeedback({
        success: false,
        message: error instanceof Error ? error.message : 'Impossible d’envoyer votre message. Vérifiez votre connexion et réessayez.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <InfoPageLayout title="Nous contacter">
        <Text style={styles.intro}>Une question, une suggestion ou un problème ? Notre équipe vous répond généralement sous 24 à 48 heures.</Text>
        <View style={styles.form}>
          <Text style={styles.label}>Nom complet</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="Votre nom"
            placeholderTextColor={colors.textTertiary}
            autoComplete="name"
            maxLength={100}
            returnKeyType="next"
          />

          <Text style={styles.label}>Adresse e-mail</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="votre@email.com"
            placeholderTextColor={colors.textTertiary}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            maxLength={254}
            returnKeyType="next"
          />

          <Text style={styles.label}>Sujet</Text>
          <View style={styles.pickerWrap}>
            <Picker
              selectedValue={subject}
              onValueChange={(value) => setSubject(String(value))}
              dropdownIconColor={colors.textSecondary}
              style={styles.picker}
            >
              {SUBJECTS.map((item) => <Picker.Item key={item.value} label={item.label} value={item.value} color={colors.textPrimary} />)}
            </Picker>
          </View>

          <Text style={styles.label}>Message</Text>
          <TextInput
            style={[styles.input, styles.messageInput]}
            value={message}
            onChangeText={setMessage}
            placeholder="Décrivez votre demande en détail…"
            placeholderTextColor={colors.textTertiary}
            multiline
            textAlignVertical="top"
            maxLength={5000}
          />
          <Text style={styles.counter}>{message.length}/5000</Text>

          <TouchableOpacity
            style={[styles.submitButton, submitting && styles.disabledButton]}
            onPress={submit}
            disabled={submitting}
            activeOpacity={0.8}
            accessibilityRole="button"
          >
            {submitting ? <ActivityIndicator color={colors.primaryForeground} /> : <Text style={styles.submitText}>Envoyer le message</Text>}
          </TouchableOpacity>
          {feedback && <Text accessibilityRole={feedback.success ? 'text' : 'alert'} style={[styles.feedback, feedback.success ? styles.success : styles.error]}>{feedback.message}</Text>}
        </View>
        <Text style={styles.support}>Vous pouvez aussi écrire au support :</Text>
        <TouchableOpacity
          onPress={() => Linking.openURL('mailto:cinemax.app221@gmail.com').catch(() => {})}
          activeOpacity={0.7}
          accessibilityRole="link"
          accessibilityLabel="Écrire au support par e-mail"
        >
          <Text style={styles.supportLink}>cinemax.app221@gmail.com</Text>
        </TouchableOpacity>
      </InfoPageLayout>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  intro: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 18,
  },
  form: {
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.card,
  },
  label: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    minHeight: 46,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.borderLight,
    borderRadius: 8,
    backgroundColor: colors.background,
    color: colors.textPrimary,
    fontSize: 14,
  },
  pickerWrap: {
    borderWidth: 1,
    borderColor: colors.borderLight,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: colors.background,
  },
  picker: {
    color: colors.textPrimary,
    backgroundColor: colors.background,
  },
  messageInput: {
    minHeight: 140,
    paddingTop: 12,
  },
  counter: {
    color: colors.textTertiary,
    fontSize: 11,
    textAlign: 'right',
    marginTop: 5,
  },
  submitButton: {
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
    borderRadius: 9,
    backgroundColor: colors.primary,
  },
  disabledButton: {
    opacity: 0.65,
  },
  submitText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '700',
  },
  feedback: {
    marginTop: 14,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  success: {
    color: colors.successLight,
  },
  error: {
    color: colors.errorLight,
  },
  support: {
    color: colors.textTertiary,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 18,
  },
  supportLink: {
    color: colors.primaryLight,
    fontSize: 12,
    textAlign: 'center',
    textDecorationLine: 'underline',
    marginTop: 3,
  },
});