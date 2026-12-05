import React from 'react';
import { Phone, Mail, MapPin } from 'lucide-react';
import { BUSINESS_INFO } from '../data/printingData';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  lang: 'en' | 'hi';
}

export const Footer: React.FC<FooterProps> = ({ lang }) => {
  return (
    <footer className="bg-[#ECEEF6] text-[#474D66] text-xs border-t border-[#0B0F19]/8 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-[#0B0F19]/8">
          {/* Brand Info */}
          <div className="space-y-4">
            <BrandLogo size="sm" showSubtitle />
            <p className="text-[#474D66] leading-relaxed">
              {lang === 'en'
                ? 'Your trusted partner for large format flex printing, LED glow sign boards, vinyl sunboard, and corporate merchandise in Patna, Bihar.'
                : 'पटना, बिहार में फ्लेक्स प्रिंटिंग, 3D LED ग्लो साइन बोर्ड और विनाइल प्रिंटिंग का सबसे भरोसेमंद संस्थान।'}
            </p>
            <div className="text-[#474D66] space-y-1">
              <p className="flex items-center gap-1.5 text-[#0B0F19] font-medium">
                <MapPin className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
                <span>Kazipur Gali, Bhikhana Pahari, Patna</span>
              </p>
            </div>
          </div>

          {/* Core Services */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-[#0B0F19] uppercase tracking-wider">
              {lang === 'en' ? 'Core Services' : 'प्रमुख सेवाएं'}
            </h4>
            <ul className="space-y-2">
              <li>
                <a href="#services" className="hover:text-[#7C3AED] transition-colors">
                  Normal &amp; Star Flex Printing (₹12/sq.ft)
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-[#7C3AED] transition-colors">
                  3D Acrylic &amp; LED Glow Sign Boards (₹180/sq.ft)
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-[#7C3AED] transition-colors">
                  Eco-Solvent Vinyl &amp; Sunboard (₹35/sq.ft)
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-[#7C3AED] transition-colors">
                  Roll-Up Aluminum Standees (₹850/pc)
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-[#7C3AED] transition-colors">
                  Premium Visiting Cards (₹250/100pcs)
                </a>
              </li>
            </ul>
          </div>

          {/* Quick Navigation */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-[#0B0F19] uppercase tracking-wider">
              {lang === 'en' ? 'Quick Links' : 'त्वरित लिंक'}
            </h4>
            <ul className="space-y-2">
              <li>
                <a href="#quote-section" className="hover:text-[#7C3AED] transition-colors">
                  {lang === 'en' ? 'Request Custom Quote' : 'कस्टम कोटेशन भेजें'}
                </a>
              </li>
              <li>
                <a href="#studio-3d" className="hover:text-[#7C3AED] transition-colors">
                  {lang === 'en' ? '3D Product Studio' : '3D प्रोडक्ट स्टूडियो'}
                </a>
              </li>
              <li>
                <a href="#portfolio" className="hover:text-[#7C3AED] transition-colors">
                  {lang === 'en' ? 'Completed Projects' : 'गैलरी व प्रोजेक्ट्स'}
                </a>
              </li>
              <li>
                <a href="#materials" className="hover:text-[#7C3AED] transition-colors">
                  {lang === 'en' ? 'Materials & GSM Guide' : 'मटेरियल गाइड'}
                </a>
              </li>
              <li>
                <a href="#reviews" className="hover:text-[#7C3AED] transition-colors">
                  {lang === 'en' ? 'Customer Testimonials' : 'ग्राहकों की राय'}
                </a>
              </li>
              <li>
                <a href="#patna-map" className="hover:text-[#7C3AED] transition-colors">
                  {lang === 'en' ? 'Patna Route Map' : 'पटना रूट मैप'}
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-[#0B0F19] uppercase tracking-wider">
              {lang === 'en' ? 'Direct Hotline' : 'सीधा संपर्क'}
            </h4>
            <div className="space-y-2">
              <a
                href={`tel:${BUSINESS_INFO.phonePrimary}`}
                className="flex items-center gap-2 hover:text-[#0B0F19] transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#7C3AED]" />
                <span className="font-mono tabular-nums font-medium text-[#0B0F19]">
                  {BUSINESS_INFO.phoneDisplay}
                </span>
              </a>
              <a
                href={`tel:${BUSINESS_INFO.phoneSecondary}`}
                className="flex items-center gap-2 hover:text-[#0B0F19] transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#4F46E5]" />
                <span className="font-mono tabular-nums font-medium text-[#0B0F19]">
                  {BUSINESS_INFO.phoneSecondaryDisplay}
                </span>
              </a>
              <a
                href={`mailto:${BUSINESS_INFO.email}`}
                className="flex items-center gap-2 hover:text-[#0B0F19] transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#7C3AED]" />
                <span className="truncate">{BUSINESS_INFO.email}</span>
              </a>
            </div>
            <div className="pt-2">
              <span className="inline-block text-[11px] font-semibold text-emerald-800 bg-white border border-emerald-200 px-2.5 py-1 rounded-md">
                Open 7 Days (9:00 AM - 9:00 PM)
              </span>
            </div>
          </div>
        </div>

        {/* Bottom copyright row */}
        <div className="pt-8 flex flex-col items-center justify-center gap-2 text-[11px] text-[#474D66] text-center">
          <div>
            © 2026 PRINT X PRESS. All rights reserved. Kazipur Gali, Bhikhana Pahari, Patna, Bihar 800016.
          </div>
          <div className="text-[#0B0F19] font-semibold">
            Made with 💕 by AYUSH
          </div>
        </div>
      </div>
    </footer>
  );
};
