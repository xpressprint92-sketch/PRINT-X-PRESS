import React, { useEffect, useState } from 'react';
import {
  Menu,
  X,
  Globe,
  Layers,
  CreditCard,
  Award,
  Eye,
  Clock,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  lang: 'en' | 'hi';
  onToggleLang: () => void;
  onRequestQuote: () => void;
  onOpenMockup: () => void;
  onOpenMaterialComp: () => void;
  onOpenVisitingCard: () => void;
  onOpenLoyalty: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  lang,
  onToggleLang,
  onRequestQuote,
  onOpenMockup,
  onOpenMaterialComp,
  onOpenVisitingCard,
  onOpenLoyalty,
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
    { href: '#design-studio', label: lang === 'en' ? 'Design' : 'डिज़ाइन' },
    { href: '#instant-quote', label: lang === 'en' ? 'Quote' : 'कोटेशन' },
    { href: '#inspect-files', label: lang === 'en' ? 'Inspect' : 'निरीक्षण' },
    { href: '#design-approval', label: lang === 'en' ? 'Approve' : 'अप्रूवल' },
    { href: '#ar-preview', label: lang === 'en' ? 'AR Preview' : 'AR प्रिव्यू' },
    { href: '#contact', label: lang === 'en' ? 'Contact' : 'संपर्क' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[#101D38]/96 backdrop-blur-xl border-b border-[#C4CCD8]/20 shadow-[0_12px_36px_rgba(10,18,36,0.45)]'
          : 'bg-[#101D38]/90 backdrop-blur-md border-b border-[#C4CCD8]/20 shadow-[0_8px_24px_rgba(16,29,56,0.12)]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 h-16 sm:h-20 flex items-center justify-between gap-3 sm:gap-6">
        {/* Zone 1: Corporate Navy & Silver Brand Logo */}
        <a
          href="#"
          className="hover:opacity-90 transition-opacity shrink-0"
          aria-label="PRINT X PRESS Home"
        >
          <BrandLogo size="md" variant="dark" />
        </a>

        {/* Zone 2: Minimal Centered Glass Navigation */}
        <nav className="hidden lg:flex items-center gap-5 xl:gap-6 text-[13px] font-medium text-[#C4CCD8]">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 relative py-1 after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-[1.5px] after:bg-gradient-to-r after:from-[#4388E8] after:to-[#C4CCD8] hover:after:w-full after:transition-all after:duration-200"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Glassmorphic CTA + Mobile Trigger */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onRequestQuote}
            className="inline-flex items-center px-3.5 sm:px-5 py-2 sm:py-2.5 text-[11px] sm:text-xs font-bold text-white bg-gradient-to-r from-[#4388E8] to-[#243C63] border border-[#C4CCD8]/40 hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0 rounded-xl shadow-[0_8px_24px_rgba(67,136,232,0.35)] transition-[transform,filter,box-shadow] duration-200 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {lang === 'en' ? 'Get a Free Quote' : 'मुफ्त कोटेशन लें'}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl bg-[#243C63]/70 text-white border border-[#C4CCD8]/25 hover:bg-[#243C63] transition-colors cursor-pointer"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Navy Blue & Silver Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#101D38]/96 backdrop-blur-xl border-b border-[#C4CCD8]/20 px-4 pt-3 pb-6 space-y-4 shadow-2xl max-h-[calc(100svh-4rem)] overflow-y-auto text-white">
          <div className="grid grid-cols-3 gap-2 pb-3 border-b border-[#C4CCD8]/15">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenMockup();
              }}
              className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-[#243C63]/60 border border-[#C4CCD8]/20 text-xs font-medium text-white hover:bg-[#243C63]"
            >
              <Eye className="w-3.5 h-3.5 text-[#4388E8]" />
              <span>Live Mockup</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenMaterialComp();
              }}
              className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-[#243C63]/60 border border-[#C4CCD8]/20 text-xs font-medium text-white hover:bg-[#243C63]"
            >
              <Layers className="w-3.5 h-3.5 text-[#C4CCD8]" />
              <span>Materials</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenVisitingCard();
              }}
              className="flex items-center justify-center gap-1.5 py-2 px-2.5 rounded-xl bg-[#243C63]/60 border border-[#C4CCD8]/20 text-xs font-medium text-white hover:bg-[#243C63]"
            >
              <CreditCard className="w-3.5 h-3.5 text-[#4388E8]" />
              <span>Digital Card</span>
            </button>
          </div>

          <div className="flex flex-col space-y-1">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-[#C4CCD8] hover:text-white hover:bg-[#243C63]/60 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[#C4CCD8]/15">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenLoyalty();
              }}
              className="flex items-center gap-1.5 text-xs font-semibold text-[#C4CCD8] hover:text-white"
            >
              <Award className="w-3.5 h-3.5 text-[#4388E8]" />
              <span>Loyalty Points</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onToggleLang();
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-1.5 text-xs font-semibold text-[#4388E8]"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'Switch to हिंदी' : 'Switch to English'}</span>
            </button>

            <p className="text-[11px] text-[#C4CCD8] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#4388E8]" />
              <span>{lang === 'en' ? '9 AM – 9 PM Daily' : 'सुबह 9 – रात 9 बजे'}</span>
            </p>
          </div>
        </div>
      )}
    </header>
  );
};
