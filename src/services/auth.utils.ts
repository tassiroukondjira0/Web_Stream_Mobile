import * as SecureStore from 'expo-secure-store';

/**
 * Clé utilisée pour stocker temporairement le mot de passe lors de la
 * redirection vers la vérification email. Ce stockage est éphémère
 * et doit être supprimé après utilisation.
 */
const TEMP_PASSWORD_KEY = 'cinemax_temp_password';
const PASSWORD_RESET_SESSION_KEY = 'cinemax_password_reset_session';

export interface PasswordResetSession {
  email: string;
  code: string;
}

export async function savePasswordResetSession(email: string, code: string): Promise<void> {
  await SecureStore.setItemAsync(PASSWORD_RESET_SESSION_KEY, JSON.stringify({ email, code }));
}

export async function getPasswordResetSession(): Promise<PasswordResetSession | null> {
  try {
    const raw = await SecureStore.getItemAsync(PASSWORD_RESET_SESSION_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !('email' in parsed) ||
      typeof parsed.email !== 'string' ||
      !('code' in parsed) ||
      typeof parsed.code !== 'string' ||
      !/^\d{6}$/.test(parsed.code)
    ) {
      return null;
    }
    return { email: parsed.email, code: parsed.code };
  } catch {
    return null;
  }
}

export async function clearPasswordResetSession(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(PASSWORD_RESET_SESSION_KEY);
  } catch {
    // Ignorer si la session n'existe pas.
  }
}

/**
 * Stocke le mot de passe temporairement dans SecureStore pour éviter
 * de le passer en paramètre URL lors de la navigation.
 */
export async function saveTempPassword(password: string): Promise<void> {
  try {
    await SecureStore.setItemAsync(TEMP_PASSWORD_KEY, password);
  } catch (e) {
    console.error('Erreur sauvegarde mot de passe temporaire:', e);
  }
}

/**
 * Récupère le mot de passe temporaire depuis SecureStore et le supprime
 * immédiatement après lecture pour éviter qu'il ne reste en mémoire.
 */
export async function consumeTempPassword(): Promise<string | null> {
  try {
    const password = await SecureStore.getItemAsync(TEMP_PASSWORD_KEY);
    // Supprimer immédiatement après lecture
    await SecureStore.deleteItemAsync(TEMP_PASSWORD_KEY);
    return password;
  } catch {
    return null;
  }
}

/**
 * Supprime le mot de passe temporaire s'il existe.
 */
export async function clearTempPassword(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(TEMP_PASSWORD_KEY);
  } catch {
    // Ignorer si la clé n'existe pas
  }
}
