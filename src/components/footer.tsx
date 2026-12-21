'use client';
import Link from 'next/link';
import {useEffect, useMemo, useRef, useState} from 'react';
import {CatalogOriginTracker} from './back-to-results';
import {useLocale} from './locale-provider';
import {COUNTRIES, DEFAULT_COUNTRY, LOCALES, countryFlag} from '@/lib/i18n';
import {SOCIAL_NETWORKS, normalizeSocialLinks, type SocialLinks, type SocialNetworkKey} from '@/lib/social-links';

// Ícones sociais desenhados em SVG simples (sem biblioteca externa).
function SocialIcon({network}: {network: SocialNetworkKey}) {
  const common = {
    width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none',
    stroke: 'currentColor', strokeWidth: 1.9, strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const, 'aria-hidden': true,
  };
  switch (network) {
    case 'instagram':
      return <svg {...common}><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="0.6" fill="currentColor"/></svg>;
    case 'facebook':
      return <svg {...common}><path d="M15 4h-2.5A3.5 3.5 0 0 0 9 7.5V10H6.5v3.5H9V21h3.8v-7.5h2.7l.6-3.5h-3.3V7.8c0-.5.4-.8.9-.8H15z"/></svg>;
    case 'x':
      return <svg {...common}><path d="M4 4l16 16M20 4L4 20"/></svg>;
    case 'youtube':
      return <svg {...common}><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10.5 9.5v5l4.5-2.5z" fill="currentColor" stroke="none"/></svg>;
    case 'tiktok':
      return <svg {...common}><path d="M14 4v10.5a3.75 3.75 0 1 1-3.75-3.75c.4 0 .8.07 1.15.2"/><path d="M14 4c.3 2.3 1.9 4 4.2 4.4"/></svg>;
    case 'discord':
      return <svg {...common}><path d="M5 5.5C8 4 16 4 19 5.5c1.2 3.4 1.5 7.6 1 11-1.5 1.2-3.2 2-4.8 2.4l-.9-1.6c-1.5.4-3.1.4-4.6 0l-.9 1.6C7.2 18.5 5.5 17.7 4 16.5c-.5-3.4-.2-7.6 1-11z"/><circle cx="9" cy="12.5" r="0.7" fill="currentColor"/><circle cx="15" cy="12.5" r="0.7" fill="currentColor"/></svg>;
    case 'twitch':
      return <svg {...common}><path d="M5 3h15v10l-4 4h-4l-2.5 2.5H7V16H4z"/><path d="M10 8v4M15 8v4"/></svg>;
    case 'linkedin':
      return <svg {...common}><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10.5V17M8 7.2v.1M11.5 17v-3.4a2.3 2.3 0 0 1 4.6 0V17"/></svg>;
  }
}

function Chevron({open}: {open: boolean}) {
  return (
    <svg className={`footer-select-chevron${open ? ' open' : ''}`} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg>
  );
}

const normalizeSearch = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Rodapé estilo Nuuvem adaptado às cores da wow-ed (azul/roxo/dourado):
// seguir, institucional, ajuda e seletores de idioma/região.
export function Footer({socialLinks}: {socialLinks?: SocialLinks}) {
  const {locale, setLocale, country, setCountry, t} = useLocale();
  const links = normalizeSocialLinks(socialLinks || {});
  const configured = SOCIAL_NETWORKS.filter(n => links[n.key]);
  const [openPanel, setOpenPanel] = useState<'language' | 'region' | null>(null);
  const [countryQuery, setCountryQuery] = useState('');
  const prefsRef = useRef<HTMLDivElement>(null);
  const year = new Date().getFullYear();
  const currentCountry = COUNTRIES.find(c => c.code === country) || COUNTRIES[0];
  const currentLocale = LOCALES.find(l => l.code === locale) || LOCALES[0];

  useEffect(() => {
    if (!openPanel) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpenPanel(null); };
    const onClick = (e: MouseEvent) => {
      if (prefsRef.current && !prefsRef.current.contains(e.target as Node)) setOpenPanel(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [openPanel]);

  const visibleCountries = useMemo(() => {
    const q = normalizeSearch(countryQuery.trim());
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(c => normalizeSearch(c.name).includes(q) || c.code.toLowerCase() === q);
  }, [countryQuery]);

  return <>
    <CatalogOriginTracker/>
    <footer className="site-footer">
      <div className="site-footer-main">
        <div className="site-footer-col">
          <h2>{t.followUs}</h2>
          {configured.length > 0 ? (
            <ul className="site-footer-social">
              {configured.map(n => (
                <li key={n.key}>
                  <a href={links[n.key]} target="_blank" rel="noopener noreferrer" aria-label={n.label} title={n.label}>
                    <SocialIcon network={n.key}/>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="site-footer-note">{t.noSocialYet}</p>
          )}
          
        </div>

        <nav className="site-footer-col" aria-label={t.institutional}>
          <h2>{t.institutional}</h2>
          <ul>
            <li><Link href="/">{t.home}</Link></li>
            <li><Link href="/#catalogo">{t.catalog}</Link></li>
            <li><Link href="/duvidas">{t.faq}</Link></li>
            <li><Link href="/pedidos">{t.myOrders}</Link></li>
            <li><Link href="/perfil">{t.myAccount}</Link></li>
          </ul>
        </nav>

        <nav className="site-footer-col" aria-label={t.help}>
          <h2>{t.help}</h2>
          <ul>
            <li><Link href="/duvidas">{t.supportFaq}</Link></li>
            <li><Link href="/termos">{t.terms}</Link></li>
            <li><Link href="/privacidade">{t.privacy}</Link></li>
            <li><Link href="/reembolso">{t.refund}</Link></li>
          </ul>
        </nav>

      </div>

        <div className="site-footer-prefs" ref={prefsRef}>

          <div className="footer-select-wrap">
            <button type="button" className="footer-select-btn" aria-haspopup="listbox"
              aria-expanded={openPanel === 'language'} aria-label={t.language}
              onClick={() => setOpenPanel(p => p === 'language' ? null : 'language')}>
              <span aria-hidden="true">🌐</span><span>{currentLocale.label}</span><Chevron open={openPanel === 'language'}/>
            </button>
            {openPanel === 'language' && (
              <div className="footer-select-panel" role="listbox" aria-label={t.language}>
                {LOCALES.map(l => (
                  <button type="button" key={l.code} role="option" aria-selected={locale === l.code}
                    className={locale === l.code ? 'selected' : ''}
                    onClick={() => { setLocale(l.code); setOpenPanel(null); }}>
                    <span>{l.label}</span>{locale === l.code && <span aria-hidden="true">✓</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="footer-select-wrap">
            <button type="button" className="footer-select-btn footer-region-btn" aria-haspopup="listbox"
              aria-expanded={openPanel === 'region'} aria-label={t.region}
              onClick={() => setOpenPanel(p => p === 'region' ? null : 'region')}>
              <span><span aria-hidden="true">{countryFlag(currentCountry.code)}</span> {currentCountry.name}</span>
              <Chevron open={openPanel === 'region'}/>
            </button>
            {openPanel === 'region' && (
              <div className="footer-select-panel footer-region-panel" role="listbox" aria-label={t.region}>
                <input type="search" className="footer-region-search" placeholder={t.searchCountry}
                  aria-label={t.searchCountry} value={countryQuery}
                  onChange={e => setCountryQuery(e.target.value)}/>
                <div className="footer-region-grid">
                  {visibleCountries.map(c => (
                    <button type="button" key={c.code} role="option" aria-selected={country === c.code}
                      className={country === c.code ? 'selected' : ''}
                      onClick={() => { setCountry(c.code); setOpenPanel(null); setCountryQuery(''); }}>
                      <span aria-hidden="true">{countryFlag(c.code)}</span> {c.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {country !== DEFAULT_COUNTRY && (
            <p className="site-footer-note footer-region-notice" role="note">{t.regionNotice}</p>
          )}
        </div>
      <p className="site-footer-note site-footer-payment-note">{t.paymentSoon} {t.neverAskPassword}</p>
      <div className="site-footer-bottom">
        <Link className="logo site-footer-logo" href="/" aria-label={t.homeAria}>WOW<span>-ED</span></Link>
        <p>© {year} wow-ed</p><p className="site-footer-legal">{t.rightsReserved}</p>
      </div>
    </footer>
  </>;
}
