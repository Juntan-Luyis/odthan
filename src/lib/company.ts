/** Identité de la société — source unique pour tout le site (en-tête, pied de page, mentions légales, données structurées). */
export const BRAND = 'ODTHAN';

/** Forme juridique : usage interne uniquement, jamais affichée sur le site. */
type LegalForm = 'SARL' | 'SA';
export const LEGAL_FORM: LegalForm = 'SARL';
const FORM_LABEL: Record<LegalForm, { fr: string; ht: string }> = {
  SARL: { fr: 'société à responsabilité limitée', ht: 'sosyete ak responsablite limite' },
  SA: { fr: 'société anonyme', ht: 'sosyete anonim' },
};
/** Nom légal affiché publiquement (pied de page, mentions légales, données structurées). Alternative : « ODTHAN ». */
export const LEGAL_NAME = 'ODTHAN InfGlo';
export const legalFormLabel = (lang: 'fr' | 'ht') => FORM_LABEL[LEGAL_FORM as LegalForm][lang];

/** Informations d'immatriculation : renseignez-les quand elles sont disponibles ; une ligne vide n'est pas affichée. */
export const LEGAL_DETAILS = { capital: '', registre: '', nif: '', adresse: '', directeurPublication: '' };

/** Profil WhatsApp (nom d'utilisateur) : lien https://wa.me/odthan. Modifiable dans Administration → Paramètres. */
export const DEFAULT_WHATSAPP_USERNAME = 'odthan';
export const whatsappUrl = (username: string) => `https://wa.me/${username}`;
export const WHATSAPP_USERNAME_RE = /^(?=.*[a-z])[a-z0-9._]{3,35}$/i;

/** Réseaux affichés en haut et en bas du site. Modifiables dans Administration → Paramètres ; une adresse vide masque l'icône. */
export const DEFAULT_SOCIAL = { facebook: 'https://www.facebook.com/0dthan', youtube: 'https://www.youtube.com/@Odthan-InfGlo', linkedin: '' };
export const SOCIAL_NETWORKS = [
  { key: 'facebook', label: 'Facebook', path: 'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z' },
  { key: 'youtube', label: 'YouTube', path: 'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z' },
  { key: 'linkedin', label: 'LinkedIn', path: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z' },
] as const;
