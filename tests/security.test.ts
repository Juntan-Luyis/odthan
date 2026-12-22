import { describe, expect, it } from 'vitest';
import { detectThreat, EdgeGuard, isCrossOriginMutation, rateRuleFor, clientIp } from '@/lib/security/edge';
import { formatPhone } from '@/lib/contact-info';
import { homeFr, homeHt } from '@/i18n/home';

describe('pare-feu applicatif (edge)', () => {
  it('détecte les attaques courantes et épargne les recherches légitimes', () => {
    const T = (p: string, q = '') => detectThreat(p, q);
    expect(T('/', '?q=1 UNION SELECT password FROM users')?.kind).toBe('sqli');
    expect(T('/', "?q=' OR 1=1")?.kind).toBe('sqli');
    expect(T('/', '?q=%3Cscript%3Ealert(1)%3C/script%3E')?.kind).toBe('xss');
    expect(T('/', '?q=%253Cscript%253E')?.kind).toBe('xss');
    expect(T('/..%2f..%2fetc/passwd')?.kind).toBe('path_traversal');
    expect(T('/wp-login.php')?.kind).toBe('scanner_probe');
    expect(T('/.env')?.kind).toBe('scanner_probe');
    for (const q of ['?q=select', '?q=construction+et+génie+civil', '?q=immobilier', '?cat=commerce-e-commerce', "?q=o'brien", '?q=union']) expect(T('/', q)).toBeNull();
    for (const p of ['/', '/contact', '/actualites', '/admin/security', '/.well-known/assetlinks.json']) expect(T(p)).toBeNull();
  });
  it('CSRF : Origin étranger refusé sur les écritures uniquement', () => {
    expect(isCrossOriginMutation('POST', 'https://evil.com', 'odthan.com')).toBe(true);
    expect(isCrossOriginMutation('POST', 'https://odthan.com', 'odthan.com')).toBe(false);
    expect(isCrossOriginMutation('POST', null, 'odthan.com')).toBe(false);
    expect(isCrossOriginMutation('GET', 'https://evil.com', 'odthan.com')).toBe(false);
  });
  it('IP du client', () => expect(clientIp(new Headers({ 'x-forwarded-for': '1.2.3.4, 5.6.7.8' }))).toBe('1.2.3.4'));
  it('limite, isole les clients, expire, bannit puis double la durée', () => {
    const g = new EdgeGuard({ strikeLimit: 3, banMs: 1000 }); const rule = { name: 't', limit: 3, windowMs: 1000 }; let now = 1_000_000;
    for (let i = 0; i < 3; i++) expect(g.check('ip', rule, now).action).toBe('allow');
    expect(g.check('ip', rule, now).action).toBe('limit');
    expect(g.check('other', rule, now).action).toBe('allow');
    now += 1001; expect(g.check('ip', rule, now).action).toBe('allow');
    g.strike('bad', now); g.strike('bad', now); expect(g.strike('bad', now)).toBe(true);
    expect(g.check('bad', rule, now).action).toBe('block');
    now += 1500; expect(g.check('bad', rule, now).action).toBe('allow');
    g.strike('bad', now); g.strike('bad', now); g.strike('bad', now);
    expect(g.isBanned('bad', now)).toBeGreaterThan(1);
  });
  it('mémoire bornée sous rotation d’IP', () => {
    const small = new EdgeGuard({ maxKeys: 50 });
    for (let i = 0; i < 1000; i++) small.check('ip' + i, { name: 't', limit: 3, windowMs: 1000 }, 1);
    expect((small as any).win.size).toBeLessThanOrEqual(50);
  });
  it('règles de débit par route', () => { expect(rateRuleFor('POST', '/login').name).toBe('auth'); expect(rateRuleFor('GET', '/').name).toBe('page'); expect(rateRuleFor('POST', '/contact').limit).toBeLessThan(10); });
});

describe('vitrine', () => {
  it('formatage du téléphone', () => {
    expect(formatPhone('50940894038')).toEqual({ display: '+509 4089 4038', tel: '+50940894038' });
    expect(formatPhone('abc')).toBeNull();
  });
  it('FR et Kreyòl ont la même structure (5 activités, 4 valeurs)', () => {
    for (const d of [homeFr, homeHt]) { expect(d.activities.items).toHaveLength(5); expect(d.values.items).toHaveLength(4); expect(d.nav.invest.length).toBeGreaterThan(3); }
    expect(Object.keys(homeFr.nav)).toEqual(Object.keys(homeHt.nav));
  });
});

import { getContactInfo } from '@/lib/contact-info';
import { LEGAL_NAME } from '@/lib/company';
describe('identité et coordonnées', () => {
  it('WhatsApp : profil « odthan » par défaut, ignore un ancien lien numérique', () => {
    expect(getContactInfo({}).whatsappUrl).toBe('https://wa.me/odthan');
    expect(getContactInfo({ contact: { whatsapp_url: 'https://wa.me/50940894038' } }).whatsappUrl).toBe('https://wa.me/odthan');
    expect(getContactInfo({ contact: { whatsapp_username: 'autre.profil' } }).whatsappUrl).toBe('https://wa.me/autre.profil');
    expect(getContactInfo({ contact: { whatsapp_username: '../x' } }).whatsappUrl).toBe('https://wa.me/odthan');
  });
  it('réseaux : Facebook et YouTube par défaut, LinkedIn masqué tant que vide, adresse non-https refusée', () => {
    expect(getContactInfo({}).social.map((n) => n.key)).toEqual(['facebook', 'youtube']);
    expect(getContactInfo({ social: { linkedin: 'https://linkedin.com/company/odthan' } }).social.map((n) => n.key)).toContain('linkedin');
    expect(getContactInfo({ social: { facebook: 'javascript:alert(1)' } }).social.map((n) => n.key)).not.toContain('facebook');
  });
  it('raison sociale unique pour tout le site', () => {
    expect(LEGAL_NAME).toBe('ODTHAN InfGlo');
    expect(LEGAL_NAME).not.toMatch(/SARL|\bSA\b/);
  });
});
