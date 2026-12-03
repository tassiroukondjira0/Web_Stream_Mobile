import React, { useState } from 'react';
import { Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronDown, ChevronUp, MessageCircle, Mail } from 'lucide-react-native';
import { InfoPageLayout } from '@/components/InfoPageLayout';
import { colors } from '@/theme/theme';

const FAQS = [
  {
    question: 'Comment créer un compte ?',
    answer: 'Depuis votre profil, choisissez Inscription puis renseignez votre nom, votre adresse e-mail et un mot de passe. Vous pourrez ensuite retrouver vos favoris et votre liste de souhaits.',
  },
  {
    question: 'J’ai oublié mon mot de passe, que faire ?',
    answer: 'Sur l’écran de connexion, touchez « Mot de passe oublié » et suivez les instructions reçues par e-mail pour réinitialiser votre mot de passe.',
  },
  {
    question: 'Comment accéder au Pass Premium ?',
    answer: 'Ouvrez la rubrique Premium depuis votre profil pour consulter les formules disponibles et les moyens de paiement.',
  },
  {
    question: 'Où retrouver mes favoris et ma liste de souhaits ?',
    answer: 'Après connexion, ouvrez votre profil puis sélectionnez « Mes favoris » ou « Ma liste de souhaits ». Vous pouvez aussi ajouter un titre depuis sa fiche.',
  },
  {
    question: 'Comment reprendre une vidéo ?',
    answer: 'Lorsque vous êtes connecté, votre progression est enregistrée automatiquement. Retrouvez les contenus commencés dans votre espace personnel.',
  },
  {
    question: 'Comment demander de l’aide ?',
    answer: 'Envoyez un message à l’équipe depuis la page Nous contacter ou échangez avec l’assistant d’aide CinéMax.',
  },
];

export default function HelpScreen() {
  const router = useRouter();
  const [expandedQuestion, setExpandedQuestion] = useState<number | null>(0);

  return (
    <InfoPageLayout title="Aide & FAQ">
      <Text style={styles.intro}>Des réponses rapides aux questions les plus fréquentes.</Text>
      {FAQS.map((item, index) => {
        const expanded = expandedQuestion === index;
        return (
          <View key={item.question} style={styles.faqCard}>
            <TouchableOpacity
              style={styles.questionButton}
              onPress={() => setExpandedQuestion(expanded ? null : index)}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityState={{ expanded }}
            >
              <Text style={styles.question}>{item.question}</Text>
              {expanded ? <ChevronUp color={colors.textSecondary} size={20} /> : <ChevronDown color={colors.textSecondary} size={20} />}
            </TouchableOpacity>
            {expanded && <Text style={styles.answer}>{item.answer}</Text>}
          </View>
        );
      })}

      <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/assistant')} activeOpacity={0.8}>
        <MessageCircle color={colors.primaryForeground} size={18} />
        <Text style={styles.actionText}>Discuter avec l’assistant</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.secondaryButton} onPress={() => router.push('/contact')} activeOpacity={0.8}>
        <Mail color={colors.textPrimary} size={18} />
        <Text style={styles.secondaryText}>Contacter le support</Text>
      </TouchableOpacity>
    </InfoPageLayout>
  );
}

const styles = StyleSheet.create({
  intro: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 18,
  },
  faqCard: {
    marginBottom: 10,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  questionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  question: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 21,
  },
  answer: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 12,
  },
  actionButton: {
    minHeight: 48,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 14,
    borderRadius: 10,
    backgroundColor: colors.primary,
  },
  actionText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryButton: {
    minHeight: 48,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    borderWidth: 1,
    borderColor: colors.borderLight,
    borderRadius: 10,
  },
  secondaryText: {
    color: colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
});