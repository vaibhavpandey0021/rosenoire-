import type { User } from 'firebase/auth';
import { ChevronDown, Globe, Menu, ShoppingBag, User as UserIcon, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { LANGUAGE_OPTIONS } from '../lib/i18n.ts';
import type { LanguageCode, StorefrontCopy } from '../lib/i18n.ts';
import type { TrackerMode } from './OrderTrackerModal.tsx';

interface NavbarProps {
  bagCount: number;
  lang: LanguageCode;
  copy: StorefrontCopy;
  user: User | null;
  onChangeLang: (lang: LanguageCode) => void;
  onOpenBag: () => void;
  onOpenTracker: (mode: TrackerMode) => void;
  onOpenAccount: () => void;
}

export function Navbar({
  bagCount,
  lang,
  copy,
  user,
  onChangeLang,
  onOpenBag,
  onOpenTracker,
  onOpenAccount,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onPointerDown);
    return () => window.removeEventListener('mousedown', onPointerDown);
  }, []);

  const currentLangOption =
    LANGUAGE_OPTIONS.find((opt) => opt.code === lang) ?? LANGUAGE_OPTIONS[0];

  const navLinks = [
    { href: '#collection', label: copy.nav.collection },
    { href: '#atelier', label: copy.nav.maison },
    { href: '#made-to-measure', label: copy.nav.surMesure },
  ];

  const shortUserName = user?.displayName
    ? user.displayName.trim().split(/\s+/)[0]
    : copy.nav.account;

  return (
    <header className="sticky top-0 z-40 bg-[#F6F2EA]/92 backdrop-blur-md border-b border-[#D6CBBA] shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_8px_24px_-16px_rgba(11,11,12,0.22)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-[74px] flex items-center justify-between gap-4 lg:gap-6">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          className="font-display text-2xl sm:text-[1.72rem] font-normal tracking-[0.28em] text-[#141110] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141110]"
        >
          ROSENOIRE
        </a>

        {/* Zone 2: Clean single-line uppercase navigation & service links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 text-[11px] font-medium uppercase tracking-[0.16em] text-[#5C5449]"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="py-1.5 border-b border-transparent hover:text-[#141110] hover:border-[#9E7E4B] transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141110]"
            >
              {link.label}
            </a>
          ))}

          <button
            type="button"
            onClick={() => onOpenTracker('track')}
            className="py-1.5 border-b border-transparent hover:text-[#141110] hover:border-[#9E7E4B] transition-colors duration-200 whitespace-nowrap shrink-0 uppercase tracking-[0.16em] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141110]"
          >
            {copy.nav.trackOrder}
          </button>

          <button
            type="button"
            onClick={() => onOpenTracker('refund')}
            className="py-1.5 border-b border-transparent hover:text-[#6E2B38] hover:border-[#6E2B38] transition-colors duration-200 whitespace-nowrap shrink-0 uppercase tracking-[0.16em] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#141110]"
          >
            {copy.nav.refundRequest}
          </button>
        </nav>

        {/* Zone 3: Language selector + User Login + Bag button */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <div ref={langMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              aria-expanded={langMenuOpen}
              aria-haspopup="listbox"
              aria-label={copy.nav.languageLabel}
              className="rn-btn-ivory-3d inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-[11px] font-medium uppercase tracking-[0.14em] border border-[#D6CBBA] text-[#141110] rounded-none hover:border-[#9E7E4B] transition-all min-h-[42px] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Globe className="w-3.5 h-3.5 text-[#9E7E4B]" aria-hidden="true" />
              <span>{currentLangOption.shortLabel}</span>
              <ChevronDown
                className={`w-3 h-3 text-[#5C5449] transition-transform duration-150 ${
                  langMenuOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {langMenuOpen && (
              <div
                role="listbox"
                aria-label={copy.nav.languageLabel}
                className="rn-panel-3d absolute right-0 mt-1.5 w-44 border border-[#D6CBBA] z-50 py-1"
              >
                {LANGUAGE_OPTIONS.map((option) => (
                  <button
                    key={option.code}
                    type="button"
                    role="option"
                    aria-selected={lang === option.code}
                    onClick={() => {
                      onChangeLang(option.code);
                      setLangMenuOpen(false);
                    }}
                    className={`w-full px-3.5 py-2.5 text-left text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      lang === option.code
                        ? 'bg-[#0B0B0C] text-[#F6F2EA]'
                        : 'text-[#141110] hover:bg-[#ECE4D5]'
                    }`}
                  >
                    <span>{option.nativeName}</span>
                    <span
                      className={`text-[10px] tracking-[0.14em] ${
                        lang === option.code ? 'text-[#C9A96E]' : 'text-[#5C5449]'
                      }`}
                    >
                      {option.shortLabel}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenAccount}
            aria-label={user ? copy.nav.account : copy.nav.signIn}
            className="rn-btn-ivory-3d inline-flex items-center gap-2 px-3 sm:px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.14em] border border-[#D6CBBA] text-[#141110] rounded-none hover:border-[#6E2B38]/60 transition-all min-h-[42px] cursor-pointer whitespace-nowrap shrink-0"
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'Account'}
                referrerPolicy="no-referrer"
                className="w-4 h-4 object-cover border border-[#9E7E4B]/50"
              />
            ) : (
              <UserIcon
                className={`w-3.5 h-3.5 ${user ? 'text-[#6E2B38]' : 'text-[#9E7E4B]'}`}
                aria-hidden="true"
              />
            )}
            <span className="hidden sm:inline">
              {user ? shortUserName : copy.nav.signIn}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`${copy.nav.bag} (${bagCount})`}
            className="rn-btn-noir-3d inline-flex items-center gap-2 px-3.5 sm:px-5 py-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[#F6F2EA] border border-[#9E7E4B]/40 rounded-none whitespace-nowrap shrink-0 min-h-[42px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B0B0C] cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#C9A96E]" aria-hidden="true" />
            <span className="hidden sm:inline">{copy.nav.bag}</span>
            <span className="tabular-nums text-[#C9A96E]">({bagCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="rn-btn-ivory-3d lg:hidden inline-flex items-center justify-center w-10 h-10 text-[#141110] border border-[#D6CBBA] rounded-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#141110] cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="lg:hidden border-t border-[#D6CBBA] bg-[#F6F2EA] px-4 py-3 flex flex-col gap-1"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="py-3 px-2 text-xs uppercase tracking-[0.16em] text-[#141110] hover:bg-[#ECE4D5] transition-colors"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenTracker('track');
            }}
            className="py-3 px-2 text-left text-xs uppercase tracking-[0.16em] text-[#141110] hover:bg-[#ECE4D5] transition-colors cursor-pointer"
          >
            {copy.nav.trackOrder}
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenTracker('refund');
            }}
            className="py-3 px-2 text-left text-xs uppercase tracking-[0.16em] text-[#6E2B38] hover:bg-[#ECE4D5] transition-colors cursor-pointer"
          >
            {copy.nav.refundRequest}
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenAccount();
            }}
            className="py-3 px-2 text-left text-xs uppercase tracking-[0.16em] text-[#141110] hover:bg-[#ECE4D5] transition-colors cursor-pointer"
          >
            {user ? `${copy.nav.account} (${shortUserName})` : copy.nav.signIn}
          </button>
        </nav>
      )}
    </header>
  );
}
