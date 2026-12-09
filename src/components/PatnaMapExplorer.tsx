import React from 'react';
import { MapPin, Clock, Phone, Navigation, ExternalLink } from 'lucide-react';
import { PatnaInteractiveMap } from './PatnaInteractiveMap';
import { BUSINESS_INFO } from '../data/printingData';
import { SwissParallaxWatermark, SwissParallaxAura, SwissParallaxElement } from './common/SwissParallax';

interface PatnaMapExplorerProps {
  lang: 'en' | 'hi';
}

export const PatnaMapExplorer: React.FC<PatnaMapExplorerProps> = ({ lang }) => {
  return (
    <section id="patna-map" className="py-16 sm:py-24 bg-white border-b border-[#C4CCD8]/60 relative overflow-hidden">
      {/* Swiss Editorial Parallax Watermark & Ambient Aura */}
      <SwissParallaxWatermark text="07" speed={0.17} align="right" />
      <SwissParallaxAura color="rgba(67, 136, 232, 0.05)" size={500} position="top-right" speed={0.09} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 relative z-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono font-bold text-[#4388E8] uppercase tracking-widest">
                {lang === 'en' ? '07 · Patna Press Location & Live Routes' : '07 · पटना प्रेस लोकेशन एवं लाइव रूट'}
              </span>
              <SwissParallaxElement speed={-0.06} className="hidden sm:inline-block">
                <span className="font-mono text-[10px] tracking-wider text-[#243C63]">
                  · 25.6139° N · 85.1554° E
                </span>
              </SwissParallaxElement>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#101D38] tracking-tight text-balance">
              {lang === 'en'
                ? 'Visit PRINT X PRESS in Kazipur Naya Tola'
                : 'PRINT X PRESS, काजीपुर नया टोला पहुँचें'}
            </h2>
            <p className="text-sm sm:text-base text-[#243C63]">
              {lang === 'en'
                ? 'Select your Patna starting point or use GPS to view live driving, two-wheeler, or walking directions directly to our shop.'
                : 'पटना में अपनी लोकेशन चुनें या GPS से हमारी दुकान तक का लाइव रास्ता देखें।'}
            </p>
          </div>
          <a
            href="https://www.google.com/maps/dir/?api=1&destination=Near+Shankar+Press,+Kazipur+Naya+Tola,+Patna,+Bihar+800004"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#101D38] hover:bg-[#4388E8] text-white font-bold text-xs whitespace-nowrap self-start md:self-auto transition-colors"
          >
            <Navigation className="w-4 h-4" />
            <span>{lang === 'en' ? 'Open Turn-by-Turn Maps' : 'गूगल मैप्स में खोलें'}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Google Map */}
          <div className="lg:col-span-8">
            <PatnaInteractiveMap lang={lang} />
          </div>

          {/* Direct Store Details & Nearby Patna Landmarks */}
          <div className="lg:col-span-4 rounded-2xl bg-[#F3F6FA] border border-[#C4CCD8] p-6 space-y-6">
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-[#4388E8]">
                {lang === 'en' ? 'Shop Address' : 'दुकान का पता'}
              </div>
              <h3 className="text-lg font-bold text-[#101D38] leading-snug">
                {lang === 'en' ? BUSINESS_INFO.address : BUSINESS_INFO.addressHi}
              </h3>
              <p className="text-xs text-[#243C63] leading-relaxed">
                {lang === 'en'
                  ? 'Situated near Shankar Press in Kazipur Naya Tola commercial printing hub, easily accessible from Bhikhana Pahari and Ashok Rajpath.'
                  : 'शंकर प्रेस के पास काजीपुर नया टोला प्रिंटिंग हब में स्थित, भिखाना पहाड़ी और अशोक राजपथ से आसानी से जुड़ा हुआ।'}
              </p>
            </div>

            <div className="pt-4 border-t border-[#C4CCD8]/80 space-y-3 text-xs">
              <div className="font-bold text-[#101D38] uppercase tracking-wider text-[11px]">
                {lang === 'en' ? 'Typical Travel Time in Patna' : 'प्रमुख स्थानों से दूरी'}
              </div>
              <div className="space-y-2 text-[#243C63]">
                <div className="flex items-center justify-between">
                  <span>Naya Tola / Saidpur</span>
                  <span className="font-mono font-semibold text-[#101D38] tabular-nums">3–5 min</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Rajendra Nagar Terminal</span>
                  <span className="font-mono font-semibold text-[#101D38] tabular-nums">6–8 min</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Gandhi Maidan / Ashok Rajpath</span>
                  <span className="font-mono font-semibold text-[#101D38] tabular-nums">10–12 min</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Patna Junction Railway Station</span>
                  <span className="font-mono font-semibold text-[#101D38] tabular-nums">12–15 min</span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#C4CCD8]/80 space-y-3 text-xs">
              <div className="flex items-start gap-2.5 text-[#243C63]">
                <Clock className="w-4 h-4 text-[#4388E8] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#101D38]">9:00 AM – 9:00 PM Daily</div>
                  <div className="text-[#243C63]/80">Open all 7 days · Urgent print pickup</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-[#243C63]">
                <Phone className="w-4 h-4 text-[#4388E8] shrink-0 mt-0.5" />
                <div>
                  <a
                    href={`tel:${BUSINESS_INFO.phonePrimary}`}
                    className="font-mono font-semibold text-[#101D38] hover:text-[#4388E8] tabular-nums"
                  >
                    {BUSINESS_INFO.phoneDisplay}
                  </a>
                  <div className="text-[#243C63]/80">Call for pickup confirmation</div>
                </div>
              </div>
              <div className="flex items-start gap-2.5 text-[#243C63]">
                <MapPin className="w-4 h-4 text-[#4388E8] shrink-0 mt-0.5" />
                <div className="text-[#243C63]">
                  Bike &amp; auto drop-off available right near Shankar Press, Kazipur Naya Tola.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
