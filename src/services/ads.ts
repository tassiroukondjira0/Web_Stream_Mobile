import mobileAds, {
  AdsConsent,
  AdsConsentPrivacyOptionsRequirementStatus,
} from 'react-native-google-mobile-ads';

let initializationPromise: Promise<boolean> | null = null;
let adsSdkInitialized = false;

async function initializeAdsSdk(): Promise<boolean> {
  if (adsSdkInitialized) return true;
  try {
    await mobileAds().initialize();
    adsSdkInitialized = true;
    return true;
  } catch (error) {
    console.warn('Impossible d’initialiser AdMob :', error);
    return false;
  }
}

export function initializeAdMob(): Promise<boolean> {
  if (!initializationPromise) {
    initializationPromise = (async () => {
      try {
        const consentInfo = await AdsConsent.gatherConsent();
        if (!consentInfo.canRequestAds) return false;
        return initializeAdsSdk();
      } catch (error) {
        console.warn('Impossible d’initialiser AdMob :', error);
        return false;
      }
    })();
  }

  return initializationPromise;
}

export async function showAdPrivacyOptions(): Promise<boolean> {
  try {
    if (initializationPromise) await initializationPromise;
    let consentInfo = await AdsConsent.getConsentInfo();
    if (consentInfo.privacyOptionsRequirementStatus === AdsConsentPrivacyOptionsRequirementStatus.UNKNOWN) {
      consentInfo = await AdsConsent.gatherConsent();
      initializationPromise = consentInfo.canRequestAds ? initializeAdsSdk() : Promise.resolve(false);
      return true;
    }
    if (consentInfo.privacyOptionsRequirementStatus !== AdsConsentPrivacyOptionsRequirementStatus.REQUIRED) {
      return false;
    }

    consentInfo = await AdsConsent.showPrivacyOptionsForm();
    initializationPromise = consentInfo.canRequestAds ? initializeAdsSdk() : Promise.resolve(false);
    return true;
  } catch (error) {
    console.warn('Impossible d’ouvrir les options de confidentialité AdMob :', error);
    return false;
  }
}