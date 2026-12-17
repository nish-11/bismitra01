export interface LanguageInfo {
  code:
    | "en"
    | "hi"
    | "as"
    | "bn"
    | "brx"
    | "doi"
    | "gu"
    | "kn"
    | "ks"
    | "kok"
    | "mai"
    | "ml"
    | "mni"
    | "mr"
    | "ne"
    | "or"
    | "pa"
    | "sa"
    | "sat"
    | "sd"
    | "ta"
    | "te"
    | "ur";
  name: string;
  native: string;
  script: string;
  rtl: boolean;
  bcp47: string;
  isTopLanguage: boolean;
}

export const SUPPORTED_LANGUAGES: readonly LanguageInfo[] = [
  { code: "en", name: "English", native: "English", script: "Latn", rtl: false, bcp47: "en-IN", isTopLanguage: true },
  { code: "hi", name: "Hindi", native: "हिन्दी", script: "Deva", rtl: false, bcp47: "hi-IN", isTopLanguage: true },
  { code: "as", name: "Assamese", native: "অসমীয়া", script: "Beng", rtl: false, bcp47: "as-IN", isTopLanguage: true },
  { code: "bn", name: "Bengali", native: "বাংলা", script: "Beng", rtl: false, bcp47: "bn-IN", isTopLanguage: true },
  { code: "brx", name: "Bodo", native: "बड़ो", script: "Deva", rtl: false, bcp47: "brx-IN", isTopLanguage: false },
  { code: "doi", name: "Dogri", native: "डोगरी", script: "Deva", rtl: false, bcp47: "doi-IN", isTopLanguage: false },
  { code: "gu", name: "Gujarati", native: "ગુજરાતી", script: "Gujr", rtl: false, bcp47: "gu-IN", isTopLanguage: true },
  { code: "kn", name: "Kannada", native: "ಕನ್ನಡ", script: "Knda", rtl: false, bcp47: "kn-IN", isTopLanguage: true },
  { code: "ks", name: "Kashmiri", native: "کٲشُر", script: "Arab", rtl: false, bcp47: "ks-IN", isTopLanguage: false },
  { code: "kok", name: "Konkani", native: "कोंकणी", script: "Deva", rtl: false, bcp47: "kok-IN", isTopLanguage: false },
  { code: "mai", name: "Maithili", native: "मैथिली", script: "Deva", rtl: false, bcp47: "mai-IN", isTopLanguage: false },
  { code: "ml", name: "Malayalam", native: "മലയാളം", script: "Mlym", rtl: false, bcp47: "ml-IN", isTopLanguage: true },
  { code: "mni", name: "Manipuri", native: "মৈতৈলোন্", script: "Beng", rtl: false, bcp47: "mni-IN", isTopLanguage: false },
  { code: "mr", name: "Marathi", native: "मराठी", script: "Deva", rtl: false, bcp47: "mr-IN", isTopLanguage: true },
  { code: "ne", name: "Nepali", native: "नेपाली", script: "Deva", rtl: false, bcp47: "ne-IN", isTopLanguage: false },
  { code: "or", name: "Odia", native: "ଓଡ଼ିଆ", script: "Orya", rtl: false, bcp47: "or-IN", isTopLanguage: true },
  { code: "pa", name: "Punjabi", native: "ਪੰਜਾਬੀ", script: "Guru", rtl: false, bcp47: "pa-IN", isTopLanguage: true },
  { code: "sa", name: "Sanskrit", native: "संस्कृतम्", script: "Deva", rtl: false, bcp47: "sa-IN", isTopLanguage: false },
  { code: "sat", name: "Santali", native: "ᱥᱟᱱᱛᱟᱲᱤ", script: "Olck", rtl: false, bcp47: "sat-IN", isTopLanguage: false },
  { code: "sd", name: "Sindhi", native: "سنڌي", script: "Arab", rtl: false, bcp47: "sd-IN", isTopLanguage: false },
  { code: "ta", name: "Tamil", native: "தமிழ்", script: "Taml", rtl: false, bcp47: "ta-IN", isTopLanguage: true },
  { code: "te", name: "Telugu", native: "తెలుగు", script: "Telu", rtl: false, bcp47: "te-IN", isTopLanguage: true },
  { code: "ur", name: "Urdu", native: "اردو", script: "Arab", rtl: true, bcp47: "ur-IN", isTopLanguage: true },
] as const;

export type SupportedLanguageCode = LanguageInfo["code"];

export const SUPPORTED_LANGUAGE_CODES: SupportedLanguageCode[] = SUPPORTED_LANGUAGES.map(
  (l) => l.code
);

export function getLanguageInfo(code: string): LanguageInfo {
  return (
    SUPPORTED_LANGUAGES.find((l) => l.code === code) || SUPPORTED_LANGUAGES[0]
  );
}

export function isValidLanguageCode(code: string): code is SupportedLanguageCode {
  return SUPPORTED_LANGUAGES.some((l) => l.code === code);
}
