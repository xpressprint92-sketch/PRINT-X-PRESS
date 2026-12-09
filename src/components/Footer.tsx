import React from 'react';
import { Phone, Mail, MapPin, Clock } from 'lucide-react';
import { BUSINESS_INFO } from '../data/printingData';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  lang: 'en' | 'hi';
}

export const Footer: React.FC<FooterProps> = ({ lang }) => {
  return (
    <footer className="bg-[#101D38] text-[#C4CCD8] text-xs border-t border-[#C4CCD8]/20 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-[#C4CCD8]/15">
          {/* Brand Info */}
          <div className="space-y-4">
            <BrandLogo size="sm" showSubtitle variant="dark" />
            <p className="text-[#C4CCD8] leading-relaxed">
              {lang === 'en'
                ? 'Your trusted partner for large format flex printing, LED glow sign boards, vinyl sunboard, and corporate merchandise in Patna, Bihar.'
                : 'पटना, बिहार में फ्लेक्स प्रिंटिंग, 3D LED ग्लो साइन बोर्ड और विनाइल प्रिंटिंग का सबसे भरोसेमंद संस्थान।'}
            </p>
            <div className="space-y-1">
              <p className="flex items-center gap-1.5 text-white font-medium">
                <MapPin className="w-3.5 h-3.5 text-[#4388E8] shrink-0" />
                <span>Near Shankar Press, Kazipur Naya Tola, Patna</span>
              </p>
            </div>
          </div>

          {/* Core Services */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              {lang === 'en' ? 'Core Services' : 'प्रमुख सेवाएं'}
            </h4>
            <ul className="space-y-2">
              <li>
                <a href="#services" className="hover:text-[#4388E8] transition-colors">
                  Normal &amp; Star Flex Printing (₹12/sq.ft)
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-[#4388E8] transition-colors">
                  3D Acrylic &amp; LED Glow Sign Boards (₹180/sq.ft)
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-[#4388E8] transition-colors">
                  Eco-Solvent Vinyl &amp; Sunboard (₹35/sq.ft)
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-[#4388E8] transition-colors">
                  Roll-Up Aluminum Standees (₹850/pc)
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-[#4388E8] transition-colors">
                  Premium Visiting Cards (₹250/100pcs)
                </a>
              </li>
            </ul>
          </div>

          {/* Quick Navigation */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              {lang === 'en' ? 'Quick Links' : 'त्वरित लिंक'}
            </h4>
            <ul className="space-y-2">
              <li>
                <a href="#design-studio" className="hover:text-[#4388E8] transition-colors">
                  {lang === 'en' ? 'Online Design Studio' : 'ऑनलाइन डिज़ाइन स्टूडियो'}
                </a>
              </li>
              <li>
                <a href="#instant-quote" className="hover:text-[#4388E8] transition-colors">
                  {lang === 'en' ? 'Instant Quotation Generator' : 'तुरंत कोटेशन जनरेटर'}
                </a>
              </li>
              <li>
                <a href="#inspect-files" className="hover:text-[#4388E8] transition-colors">
                  {lang === 'en' ? 'Print File Inspection' : 'प्रिंट फाइल जाँच'}
                </a>
              </li>
              <li>
                <a href="#design-approval" className="hover:text-[#4388E8] transition-colors">
                  {lang === 'en' ? 'Design Approval Center' : 'डिज़ाइन अप्रूवल'}
                </a>
              </li>
              <li>
                <a href="#ar-preview" className="hover:text-[#4388E8] transition-colors">
                  {lang === 'en' ? 'AR / 3D Storefront Preview' : 'AR / 3D साइन बोर्ड प्रिव्यू'}
                </a>
              </li>
              <li>
                <a href="#portfolio" className="hover:text-[#4388E8] transition-colors">
                  {lang === 'en' ? 'Completed Projects' : 'गैलरी व प्रोजेक्ट्स'}
                </a>
              </li>
              <li>
                <a href="#patna-map" className="hover:text-[#4388E8] transition-colors">
                  {lang === 'en' ? 'Patna Route Map' : 'पटना रूट मैप'}
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              {lang === 'en' ? 'Direct Hotline' : 'सीधा संपर्क'}
            </h4>
            <div className="space-y-2">
              <a
                href={`tel:${BUSINESS_INFO.phonePrimary}`}
                className="flex items-center gap-2 hover:text-white transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#4388E8]" />
                <span className="font-mono tabular-nums font-medium text-white">
                  {BUSINESS_INFO.phoneDisplay}
                </span>
              </a>
              <a
                href={`tel:${BUSINESS_INFO.phoneSecondary}`}
                className="flex items-center gap-2 hover:text-white transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#C4CCD8]" />
                <span className="font-mono tabular-nums font-medium text-white">
                  {BUSINESS_INFO.phoneSecondaryDisplay}
                </span>
              </a>
              <a
                href={`mailto:${BUSINESS_INFO.email}`}
                className="flex items-center gap-2 hover:text-white transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#4388E8]" />
                <span className="truncate">{BUSINESS_INFO.email}</span>
              </a>
            </div>
            <div className="pt-3 border-t border-[#C4CCD8]/15 space-y-1.5">
              <div className="flex items-center gap-2 text-white font-semibold">
                <Clock className="w-3.5 h-3.5 text-[#4388E8] shrink-0" />
                <span>
                  {lang === 'en' ? 'Press Hours · Open 7 Days' : 'दुकान समय · सप्ताह के 7 दिन'}
                </span>
              </div>
              <div className="pl-5 space-y-0.5 text-[11px] text-[#C4CCD8]">
                <div className="flex items-center justify-between gap-2">
                  <span>{lang === 'en' ? 'Mon – Sat' : 'सोम – शनि'}</span>
                  <span className="font-mono font-semibold text-white tabular-nums">
                    9:00 AM – 9:00 PM
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span>{lang === 'en' ? 'Sunday' : 'रविवार'}</span>
                  <span className="font-mono font-semibold text-white tabular-nums">
                    9:00 AM – 9:00 PM
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom copyright row */}
        <div className="pt-8 flex flex-col items-center justify-center gap-2 text-[11px] text-[#C4CCD8] text-center">
          <div>
            © 2026 PRINT X PRESS. All rights reserved. Near Shankar Press, Kazipur Naya Tola, Patna, Bihar 800004.
          </div>
        </div>
      </div>
    </footer>
  );
};
