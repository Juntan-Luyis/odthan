/** Coordonnées publiques affichées dans l'en-tête, le pied de page et les pages de contact (Administration → Paramètres). */
import { DEFAULT_SOCIAL, DEFAULT_WHATSAPP_USERNAME, SOCIAL_NETWORKS, WHATSAPP_USERNAME_RE, whatsappUrl } from '@/lib/company';

export type SocialItem = { key: string; label: string; path: string; url: string };
export type ContactInfo = { email: string | null; phoneDisplay: string | null; phoneTel: string | null; whatsappUrl: string; social: SocialItem[] };

export function formatPhone(raw: string | undefined | null): { display: string; tel: string } | null {
  const d = String(raw ?? '').replace(/\D/g, '');
  if (d.length < 8 || d.length > 15) return null;
  const display = d.startsWith('509') && d.length === 11 ? `+509 ${d.slice(3, 7)} ${d.slice(7)}` : `+${d}`;
  return { display, tel: `+${d}` };
}

export function getContactInfo(settings: Record<string, any>): ContactInfo {
  const c = (settings.contact ?? {}) as Record<string, string | undefined>;
  const saved = (settings.social ?? {}) as Record<string, string | undefined>;
  const phone = formatPhone(c.whatsapp_number ?? '50940894038');
  const email = c.support_email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.support_email) ? c.support_email : null;
  const user = c.whatsapp_username && WHATSAPP_USERNAME_RE.test(c.whatsapp_username) ? c.whatsapp_username : DEFAULT_WHATSAPP_USERNAME;
  const social = SOCIAL_NETWORKS
    .map((n) => ({ ...n, url: String(n.key in saved ? saved[n.key] ?? '' : DEFAULT_SOCIAL[n.key]).trim() }))
    .filter((n) => /^https?:\/\//i.test(n.url));
  return { email, phoneDisplay: phone?.display ?? null, phoneTel: phone?.tel ?? null, whatsappUrl: whatsappUrl(user), social };
}
