import React, { useState } from 'react';
import {
  Alert,
  Linking,
  Share,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { nativeApplicationVersion } from 'expo-application';
import { useRouter } from 'expo-router';
import {
  ArrowUpRight,
  Bell,
  Clock,
  Headphones,
  Heart,
  LogOut,
  LogIn,
  Mail,
  Share2,
  Sparkles,
  Users,
  UserPlus,
  User as UserIcon,
  Lock,
  Trash2,
  ChevronRight,
  Info,
  ShieldCheck,
} from 'lucide-react-native';
import { useAuth } from '@/context/AuthContext';
import { useNotifications } from '@/context/NotificationContext';
import { usePrivacyConsent } from '@/context/PrivacyConsentContext';
import AdMobPrivacyOptionsButton from '@/components/AdMobPrivacyOptionsButton';
import { Api } from '@/services/api';
import { colors } from '@/theme/theme';

const SITE_URL = 'https://cinemax-stream.site';

const FOOTER_LINK_GROUPS = [
  {
    title: 'Explorer',
    links: [
      { label: 'Films en streaming', path: '/films' },
      { label: 'Séries & Documentaires', path: '/series' },
      { label: 'Animes', path: '/animes' },
      { label: 'Dernières sorties', path: '/nouveautes' },
    ],
  },
  {
    title: 'Assistance',
    links: [
      { label: 'Offre Premium', path: '/premium' },
      { label: 'Questions fréquentes', path: '/aide' },
      { label: 'Nous contacter', path: '/contact' },
    ],
  },
  {
    title: 'Informations',
    links: [
      { label: 'Mentions légales', path: '/mentions-legales' },
      { label: 'Politique de confidentialité', path: '/confidentialite' },
      { label: "Conditions d'utilisation", path: '/conditions' },
      { label: 'Assistant IA', path: '/assistant' },
      { label: 'Support & Contact', path: '/contact' },
    ],
  },
];

const APP_FOOTER_ROUTES: Record<string, string> = {
  '/': '/',
  '/assistant': '/assistant',
  '/films': '/films',
  '/series': '/series',
  '/animes': '/animes',
  '/premium': '/premium',
  '/nouveautes': '/nouveautes',
  '/aide': '/aide',
  '/contact': '/contact',
  '/mentions-legales': '/mentions-legales',
  '/confidentialite': '/confidentialite',
  '/conditions': '/conditions',
};

const FOOTER_ACTIONS = [
  {
    title: 'Centre de support',
    description: 'Une difficulté ? Notre équipe est là.',
    path: '/aide',
    icon: Headphones,
  },
  {
    title: 'Nous contacter',
    description: 'Questions et propositions.',
    path: '/contact',
    icon: Mail,
  },
  {
    title: "Rejoindre l'aventure",
    description: "Découvrez l'offre Premium.",
    path: '/premium',
    icon: Users,
  },
];

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, isAuthenticated, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const { openPreferences, hasResolvedConsent } = usePrivacyConsent();
  const isAdmin = user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterConsent, setNewsletterConsent] = useState(false);
  const [newsletterLoading, setNewsletterLoading] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  const handleClearCache = () => {
    Alert.alert('Vider le cache', 'Supprimer les images et données temporaires ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Vider',
        style: 'destructive',
        onPress: async () => {
          try {
            Image.clearMemoryCache();
            Image.clearDiskCache();
            Alert.alert('Succès', 'Cache vidé avec succès.');
          } catch {
            Alert.alert('Erreur', 'Impossible de vider le cache.');
          }
        },
      },
    ]);
  };

  const handleNewsletterSubscribe = async () => {
    if (!newsletterEmail.trim()) {
      Alert.alert('Adresse e-mail requise', 'Saisissez votre adresse e-mail pour vous inscrire.');
      return;
    }
    if (!newsletterConsent) {
      Alert.alert('Consentement requis', 'Veuillez accepter de recevoir les actualités par e-mail.');
      return;
    }
    setNewsletterLoading(true);
    try {
      const result = await Api.subscribeNewsletter(newsletterEmail.trim(), true);
      Alert.alert('Inscription confirmée', result.message);
      setNewsletterEmail('');
      setNewsletterConsent(false);
    } catch (e: any) {
      Alert.alert('Erreur', e?.message || 'Impossible de vous inscrire à la newsletter.');
    } finally {
      setNewsletterLoading(false);
    }
  };

  const handleShareApplication = async () => {
    try {
      await Share.share({
        message: `Découvrez CinéMax — votre application de streaming de films, séries et animés ! Visitez-nous : ${SITE_URL}`,
      });
    } catch {
      Alert.alert('Erreur', 'Impossible de partager le lien.');
    }
  };

  const handleFooterNavigation = async (path: string) => {
    const appRoute = APP_FOOTER_ROUTES[path];
    if (appRoute) {
      router.push(appRoute as any);
      return;
    }

    try {
      await Linking.openURL(`${SITE_URL}${path}`);
    } catch {
      Alert.alert('Lien indisponible', 'Impossible d’ouvrir cette page pour le moment.');
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Text style={styles.headerTitle}>Mon Profil</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
        showsVerticalScrollIndicator={false}
      >
        {!isAuthenticated ? (
          /* Non connecté — proposer Connexion / Inscription */
          <View style={styles.authPrompt}>
            <View style={styles.avatarCircle}>
              <UserIcon color="#71717a" size={48} />
            </View>
            <Text style={styles.promptTitle}>Bienvenue sur CinéMax</Text>
            <Text style={styles.promptSub}>
              Connectez-vous pour sauvegarder vos favoris et votre liste de souhaits.
            </Text>

            <TouchableOpacity
              style={styles.authBtnPrimary}
              onPress={() => router.push('/login')}
              activeOpacity={0.85}>
              <LogIn color="#ffffff" size={18} />
              <Text style={styles.authBtnPrimaryText}>Connexion</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.authBtnSecondary}
              onPress={() => router.push({ pathname: '/login', params: { mode: 'register' } })}
              activeOpacity={0.85}>
              <UserPlus color="#ffffff" size={18} />
              <Text style={styles.authBtnSecondaryText}>Inscription</Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* Connecté — afficher profil + menu */
          <>
            {/* User info card */}
            <View style={styles.profileCard}>
              <View style={styles.avatarCircleSmall}>
                <UserIcon color={colors.primary} size={28} />
              </View>
              <View style={styles.profileInfo}>
                <Text style={styles.userName}>{user?.name || 'Utilisateur'}</Text>
                <Text style={styles.userEmail}>{user?.email || ''}</Text>
              </View>
              <TouchableOpacity
                style={styles.logoutBtn}
                onPress={handleLogout}
                activeOpacity={0.8}>
                <LogOut color="#ef4444" size={18} />
                <Text style={styles.logoutBtnText}>Déconnexion</Text>
              </TouchableOpacity>
            </View>

            {/* Menu items */}
            <View style={styles.menuSection}>
              <Text style={styles.menuSectionTitle}>Mon compte</Text>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => router.push('/profile/info' as any)}
                activeOpacity={0.7}>
                <Info color={colors.textSecondary} size={20} />
                <Text style={styles.menuItemText}>Mes informations</Text>
                <ChevronRight color={colors.textTertiary} size={16} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => router.push('/premium' as any)}
                activeOpacity={0.7}>
                <Sparkles color={colors.warning} size={20} />
                <Text style={styles.menuItemText}>Pass Premium</Text>
                <ChevronRight color={colors.textTertiary} size={16} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => router.push('/favorites' as any)}
                activeOpacity={0.7}>
                <Heart color={colors.primary} size={20} />
                <Text style={styles.menuItemText}>Favoris</Text>
                <ChevronRight color={colors.textTertiary} size={16} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => router.push('/wishlist' as any)}
                activeOpacity={0.7}>
                <Clock color={colors.primary} size={20} />
                <Text style={styles.menuItemText}>Souhaits</Text>
                <ChevronRight color={colors.textTertiary} size={16} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => router.push('/notifications' as any)}
                activeOpacity={0.7}>
                <View style={styles.menuIconWrapper}>
                  <Bell color={colors.primary} size={20} />
                  {unreadCount > 0 ? (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{unreadCount}</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.menuItemText}>Notifications</Text>
                <ChevronRight color={colors.textTertiary} size={16} />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => router.push('/change-password' as any)}
                activeOpacity={0.7}>
                <Lock color={colors.textSecondary} size={20} />
                <Text style={styles.menuItemText}>Modifier mon mot de passe</Text>
                <ChevronRight color={colors.textTertiary} size={16} />
              </TouchableOpacity>
            </View>

            {/* Super Admin section — visible only for SUPER_ADMIN / ADMIN */}
            {(user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN') && (
              <View style={styles.menuSection}>
                <Text style={styles.menuSectionTitle}>Administration</Text>

                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={() => router.push('/admin/dashboard' as any)}
                  activeOpacity={0.7}>
                  <ShieldCheck color={colors.warning} size={20} />
                  <Text style={styles.menuItemText}>
                    {user?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Administration'}
                  </Text>
                  <ChevronRight color={colors.textTertiary} size={16} />
                </TouchableOpacity>
              </View>
            )}

            {/* Settings section */}
            <View style={styles.menuSection}>
              <Text style={styles.menuSectionTitle}>Paramètres</Text>

              <TouchableOpacity
                style={styles.menuItem}
                onPress={handleClearCache}
                activeOpacity={0.7}>
                <Trash2 color={colors.textSecondary} size={20} />
                <Text style={styles.menuItemText}>Vider le cache</Text>
                <ChevronRight color={colors.textTertiary} size={16} />
              </TouchableOpacity>
            </View>

            {/* App version */}
            <View style={styles.versionSection}>
              <Text style={styles.versionText}>CinéMax v{nativeApplicationVersion ?? '1.0.0'}</Text>
            </View>
          </>
        )}

        <View style={styles.newsletterCard}>
          <View style={styles.newsletterTitleRow}>
            <Mail color={colors.primary} size={20} />
            <Text style={styles.newsletterTitle}>Newsletter</Text>
          </View>
          <Text style={styles.newsletterDescription}>
            Recevez les nouveautés du site et de l’application, les tendances et les dernières sorties de films, séries et animés.
          </Text>
          <TextInput
            style={styles.newsletterInput}
            value={newsletterEmail}
            onChangeText={setNewsletterEmail}
            placeholder={user?.email || 'votre-email@exemple.com'}
            placeholderTextColor={colors.textTertiary}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <TouchableOpacity
            style={styles.newsletterConsent}
            onPress={() => setNewsletterConsent((value) => !value)}
            activeOpacity={0.75}
          >
            <View style={[styles.consentCheckbox, newsletterConsent && styles.consentCheckboxActive]}>
              {newsletterConsent && <Text style={styles.consentCheck}>✓</Text>}
            </View>
            <Text style={styles.consentText}>J’accepte de recevoir les actualités et nouveautés par e-mail.</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.newsletterButton, newsletterLoading && styles.newsletterButtonDisabled]}
            onPress={handleNewsletterSubscribe}
            disabled={newsletterLoading}
            activeOpacity={0.8}
          >
            <Text style={styles.newsletterButtonText}>
              {newsletterLoading ? 'Inscription…' : 'M’inscrire'}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.menuItem, { marginHorizontal: 16 }]}
          onPress={openPreferences}
          activeOpacity={0.7}
          accessibilityRole="button"
        >
          <ShieldCheck color={colors.primary} size={20} />
          <Text style={styles.menuItemText}>Préférences de confidentialité</Text>
          <ChevronRight color={colors.textTertiary} size={16} />
        </TouchableOpacity>
        {hasResolvedConsent ? <AdMobPrivacyOptionsButton /> : null}

        {isAuthenticated && <View style={styles.siteFooter}>
          <View style={styles.footerHero}>
            <View style={styles.footerEyebrow}>
              <View style={styles.footerStatusDot} />
              <Text style={styles.footerEyebrowText}>Votre espace cinéma</Text>
            </View>
            <Text style={styles.footerHeroTitle}>
              Vos histoires.{'\n'}<Text style={styles.footerHeroAccent}>Votre univers.</Text>
            </Text>
            <Text style={styles.footerHeroDescription}>Des histoires qui méritent de veiller tard.</Text>
          </View>

          <TouchableOpacity
            style={styles.footerShareCard}
            onPress={handleShareApplication}
            activeOpacity={0.8}
            accessibilityRole="button"
          >
            <View style={styles.footerShareIcon}>
              <Share2 color={colors.textPrimary} size={22} />
            </View>
            <View style={styles.footerActionCopy}>
              <Text style={styles.footerActionTitle}>Partager l’application</Text>
              <Text style={styles.footerActionDescription}>Faites découvrir l’expérience CinéMax.</Text>
            </View>
            <ArrowUpRight color={colors.textTertiary} size={20} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.footerBrand}
            onPress={() => handleFooterNavigation('/')}
            activeOpacity={0.7}
            accessibilityRole="link"
          >
            <Text style={styles.footerBrandName}>CinéMax</Text>
            <Text style={styles.footerBrandDescription}>Un univers d’histoires à découvrir.</Text>
          </TouchableOpacity>

          <View style={styles.footerLinks}>
            {FOOTER_LINK_GROUPS.map((group) => (
              <View key={group.title} style={styles.footerLinkGroup}>
                <Text style={styles.footerLinkHeading}>{group.title}</Text>
                {group.links.map((link) => (
                  <TouchableOpacity
                    key={`${group.title}-${link.label}`}
                    style={styles.footerLink}
                    onPress={() => handleFooterNavigation(link.path)}
                    activeOpacity={0.7}
                    accessibilityRole="link"
                  >
                    <Text style={styles.footerLinkText}>{link.label}</Text>
                    <ChevronRight color={colors.textTertiary} size={15} />
                  </TouchableOpacity>
                ))}
              </View>
            ))}
          </View>

          <View style={styles.footerActions}>
            {FOOTER_ACTIONS.filter((action) => !isAdmin || action.title !== 'Centre de support').map((action) => {
              const ActionIcon = action.icon;
              return (
                <TouchableOpacity
                  key={action.title}
                  style={styles.footerActionCard}
                  onPress={() => handleFooterNavigation(action.path)}
                  activeOpacity={0.8}
                  accessibilityRole="link"
                >
                  <View style={styles.footerActionIcon}>
                    <ActionIcon color={colors.textSecondary} size={20} />
                  </View>
                  <View style={styles.footerActionCopy}>
                    <Text style={styles.footerActionTitle}>{action.title}</Text>
                    <Text style={styles.footerActionDescription}>{action.description}</Text>
                  </View>
                  <ArrowUpRight color={colors.textTertiary} size={17} />
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.footerCopyright}>
            <Text style={styles.footerCopyrightText}>© 2026 CinéMax</Text>
            <Text style={styles.footerCopyrightText}>Tous droits réservés.</Text>
          </View>
        </View>}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    color: colors.textPrimary,
    fontSize: 20,
    fontWeight: '700',
  },
  /* Auth prompt */
  authPrompt: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    minHeight: 400,
  },
  avatarCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.muted,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  promptTitle: {
    color: colors.textPrimary,
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
  },
  promptSub: {
    color: colors.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 20,
  },
  authBtnPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 10,
    gap: 10,
    marginBottom: 14,
    width: '100%',
    justifyContent: 'center',
  },
  authBtnPrimaryText: {
    color: colors.primaryForeground,
    fontSize: 16,
    fontWeight: '700',
  },
  authBtnSecondary: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.muted,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 10,
    gap: 10,
    width: '100%',
    justifyContent: 'center',
  },
  authBtnSecondaryText: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  /* Profile card */
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    margin: 16,
    borderRadius: 12,
    padding: 16,
    gap: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatarCircleSmall: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.muted,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInfo: {
    flex: 1,
  },
  userName: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  userEmail: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  logoutBtnText: {
    color: '#ef4444',
    fontSize: 13,
    fontWeight: '600',
  },
  /* Menu sections */
  menuSection: {
    marginTop: 8,
    paddingHorizontal: 16,
  },
  menuSectionTitle: {
    color: colors.textTertiary,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 14,
    gap: 12,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: colors.border,
  },
  menuItemText: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '600',
  },
  menuIconWrapper: {
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -8,
    backgroundColor: colors.primary,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: colors.primaryForeground,
    fontSize: 9,
    fontWeight: '700',
  },
  /* Version footer */
  versionSection: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  versionText: {
    color: colors.textTertiary,
    fontSize: 12,
  },
  newsletterCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 20,
  },
  newsletterTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  newsletterTitle: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '700',
  },
  newsletterDescription: {
    color: colors.textSecondary,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 8,
    marginBottom: 12,
  },
  newsletterInput: {
    color: colors.textPrimary,
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
  },
  newsletterConsent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 9,
    marginTop: 12,
  },
  consentCheckbox: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: colors.textTertiary,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  consentCheckboxActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  consentCheck: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 17,
  },
  consentText: {
    color: colors.textSecondary,
    fontSize: 12,
    lineHeight: 18,
    flex: 1,
  },
  newsletterButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 9,
    paddingVertical: 12,
    marginTop: 14,
  },
  newsletterButtonDisabled: {
    opacity: 0.6,
  },
  newsletterButtonText: {
    color: colors.primaryForeground,
    fontSize: 14,
    fontWeight: '700',
  },
  siteFooter: {
    marginTop: 32,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 16,
  },
  footerHero: {
    marginBottom: 18,
  },
  footerEyebrow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  footerStatusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.success,
  },
  footerEyebrowText: {
    color: colors.textTertiary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  footerHeroTitle: {
    color: colors.textPrimary,
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
    lineHeight: 32,
    marginTop: 10,
  },
  footerHeroAccent: {
    color: colors.primaryLight,
  },
  footerHeroDescription: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 6,
  },
  footerShareCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 24,
  },
  footerShareIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerBrand: {
    marginBottom: 20,
  },
  footerBrandName: {
    color: colors.textPrimary,
    fontSize: 18,
    fontWeight: '800',
  },
  footerBrandDescription: {
    color: colors.textTertiary,
    fontSize: 12,
    marginTop: 4,
  },
  footerLinks: {
    gap: 20,
  },
  footerLinkGroup: {
    gap: 2,
  },
  footerLinkHeading: {
    color: colors.textPrimary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  footerLink: {
    minHeight: 38,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  footerLinkText: {
    color: colors.textSecondary,
    flex: 1,
    fontSize: 13,
    paddingVertical: 8,
  },
  footerActions: {
    gap: 10,
    marginTop: 24,
  },
  footerActionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
  },
  footerActionIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerActionCopy: {
    flex: 1,
    gap: 3,
  },
  footerActionTitle: {
    color: colors.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  footerActionDescription: {
    color: colors.textTertiary,
    fontSize: 11,
    lineHeight: 16,
  },
  footerCopyright: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: 24,
    paddingTop: 16,
    paddingBottom: 8,
  },
  footerCopyrightText: {
    color: colors.textTertiary,
    fontSize: 10,
  },
});
