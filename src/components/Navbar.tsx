import React, { useEffect, useState } from 'react';
import {
  Menu,
  X,
  Globe,
  MapPin,
  User,
  Layers,
  CreditCard,
  Award,
  Search,
  Eye,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  lang: 'en' | 'hi';
  onToggleLang: () => void;
  onRequestQuote: () => void;
  onOpenDashboard: () => void;
  onOpenMockup: () => void;
  onOpenMaterialComp: () => void;
  onOpenVisitingCard: () => void;
  onOpenLoyalty: () => void;
  onOpenSearch: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  lang,
  onToggleLang,
  onRequestQuote,
  onOpenDashboard,
  onOpenMockup,
  onOpenMaterialComp,
  onOpenVisitingCard,
  onOpenLoyalty,
  onOpenSearch,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { href: '#services', label: lang === 'en' ? 'Services' : 'सेवाएं' },
    { href: '#studio-3d', label: lang === 'en' ? '3D Studio' : '3D स्टूडियो' },
    { href: '#portfolio', label: lang === 'en' ? 'Showcase' : 'प्रोजेक्ट्स' },
    { href: '#patna-map', label: lang === 'en' ? 'Directions' : 'रास्ता' },
    { href: '#contact', label: lang === 'en' ? 'Contact' : 'संपर्क' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#F3F4FA]/92 backdrop-blur-md border-b border-[#0B0F19]/8 shadow-[0_4px_24px_rgba(11,15,25,0.05)]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 h-16 sm:h-20 flex items-center justify-between gap-3 sm:gap-6">
        {/* Zone 1: Authentic PRINT X PRESS Brand Logo */}
        <a
          href="#"
          className="hover:opacity-90 transition-opacity shrink-0"
          aria-label="PRINT X PRESS Home"
        >
          <BrandLogo size="md" />
        </a>

        {/* Zone 2: Minimal Centered Navigation */}
        <nav className="hidden lg:flex items-center gap-7 xl:gap-8 text-[13px] font-medium text-[#1E2235]">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-[#6D28D9] transition-colors whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Pure-White Elevated CTA + Mobile Trigger */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onRequestQuote}
            className="inline-flex items-center px-3.5 sm:px-5 py-2 sm:py-2.5 text-[11px] sm:text-xs font-bold text-[#0B0F19] bg-white hover:bg-[#0B0F19] hover:text-white rounded-xl shadow-[0_6px_22px_rgba(11,15,25,0.08)] border border-black/5 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            {lang === 'en' ? 'Get a quote' : 'कोटेशन लें'}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl bg-white/95 text-[#0B0F19] shadow-sm border border-black/5 hover:bg-white transition-colors cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white/98 backdrop-blur-md border-b border-[#0B0F19]/10 px-4 pt-3 pb-6 space-y-4 shadow-xl max-h-[calc(100svh-4rem)] overflow-y-auto">
          <div className="grid grid-cols-2 gap-2 pb-3 border-b border-[#0B0F19]/10">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenSearch();
              }}
              className="col-span-2 flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-[#F3F4FA] border border-[#0B0F19]/8 text-xs font-semibold text-[#0B0F19]"
            >
              <Search className="w-4 h-4 text-[#7C3AED]" />
              <span>Search Services, Materials &amp; FAQs</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenMockup();
              }}
              className="flex items-center gap-2 py-2 px-3 rounded-xl bg-[#F3F4FA] border border-[#0B0F19]/8 text-xs font-medium text-[#1E2235]"
            >
              <Eye className="w-4 h-4 text-[#7C3AED]" />
              <span>Live Mockup</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenMaterialComp();
              }}
              className="flex items-center gap-2 py-2 px-3 rounded-xl bg-[#F3F4FA] border border-[#0B0F19]/8 text-xs font-medium text-[#1E2235]"
            >
              <Layers className="w-4 h-4 text-[#4F46E5]" />
              <span>Materials</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenVisitingCard();
              }}
              className="flex items-center gap-2 py-2 px-3 rounded-xl bg-[#F3F4FA] border border-[#0B0F19]/8 text-xs font-medium text-[#1E2235]"
            >
              <CreditCard className="w-4 h-4 text-emerald-700" />
              <span>Visiting Card</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenDashboard();
              }}
              className="flex items-center gap-2 py-2 px-3 rounded-xl bg-[#F3F4FA] border border-[#0B0F19]/8 text-xs font-medium text-[#1E2235]"
            >
              <User className="w-4 h-4 text-[#0B0F19]" />
              <span>Portal</span>
            </button>
          </div>

          <div className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#1E2235] hover:text-[#0B0F19] hover:bg-[#F3F4FA]"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#0B0F19]/10">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenLoyalty();
              }}
              className="flex items-center gap-1.5 text-xs font-semibold text-[#7C3AED]"
            >
              <Award className="w-3.5 h-3.5" />
              <span>Loyalty Points</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onToggleLang();
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-1.5 text-xs font-semibold text-[#4F46E5]"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'Switch to हिंदी' : 'Switch to English'}</span>
            </button>

            <p className="text-[11px] text-[#474D66] flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>Patna</span>
            </p>
          </div>
        </div>
      )}
    </header>
  );
};
