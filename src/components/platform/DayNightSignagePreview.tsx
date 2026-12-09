import React, { useState } from 'react';
import { Sun, Moon, Sparkles, Box, MessageCircle } from 'lucide-react';
import { BUSINESS_INFO } from '../../data/printingData';

type SignageStyle = 'acrylic-led' | 'backlit-box' | 'acp-halo' | 'star-flex';

const LED_COLORS = [
  { id: 'gold', label: 'Warm Gold', hex: '#F6C445', glow: 'rgba(246, 196, 69, 0.85)' },
  { id: 'orange', label: 'Electric Orange', hex: '#FF6B00', glow: 'rgba(255, 107, 0, 0.85)' },
  { id: 'ice', label: 'Cool Ice White', hex: '#FFFFFF', glow: 'rgba(224, 242, 254, 0.9)' },
  { id: 'ruby', label: 'Crimson Red', hex: '#F43F5E', glow: 'rgba(244, 63, 94, 0.85)' },
];

export const DayNightSignagePreview: React.FC<{ lang: 'en' | 'hi' }> = ({ lang }) => {
  const [shopName, setShopName] = useState('SHREE LAXMI JEWELLERS');
  const [subTitle, setSubTitle] = useState('HALLMARK GOLD · DIAMOND · PATNA');
  const [signType, setSignType] = useState<SignageStyle>('acrylic-led');
  const [ledIdx, setLedIdx] = useState(0);
  // 0 = Bright Daytime Sunlight, 100 = Deep Nighttime Glow
  const [nightLevel, setNightLevel] = useState<number>(85);

  const led = LED_COLORS[ledIdx];
  const isNight = nightLevel >= 50;
  const glowRatio = nightLevel / 100;

  const styleLabels: Record<SignageStyle, { en: string; hi: string; rate: string }> = {
    'acrylic-led': {
      en: '3D Acrylic LED Letters',
      hi: '3D ऐक्रेलिक LED अक्षर',
      rate: '₹180 / sq.ft',
    },
    'backlit-box': {
      en: 'Backlit Glow Box',
      hi: 'बैकलाइट ग्लो बॉक्स',
      rate: '₹180 / sq.ft',
    },
    'acp-halo': {
      en: 'ACP + Steel Halo',
      hi: 'ACP + स्टील हेलो लाइट',
      rate: '₹260 / sq.ft',
    },
    'star-flex': {
      en: 'Frontlit Star Flex + Spotlights',
      hi: 'फ्रंटलिट स्टार फ्लेक्स',
      rate: '₹18 / sq.ft',
    },
  };

  const handleWhatsApp = () => {
    const msg =
      `*Day & Night Signage Quote - PRINT X PRESS*\n\n` +
      `Signage Type: ${styleLabels[signType].en} (${styleLabels[signType].rate})\n` +
      `Shop Title: "${shopName}"\n` +
      `LED Color: ${led.label}\n` +
      `Please share measurement visit & pricing details.`;
    window.open(
      `https://wa.me/${BUSINESS_INFO.phonePrimary.replace('+', '')}?text=${encodeURIComponent(msg)}`,
      '_blank',
      'noopener,noreferrer'
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Controls */}
      <div className="lg:col-span-4 bg-[#1C3057] border border-[#C4CCD8]/20 rounded-2xl p-6 space-y-5">
        <div className="space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C4CCD8] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#4388E8]" />
            <span>{lang === 'en' ? 'Lighting Environment Simulator' : 'दिन व रात रोशनी सिम्युलेटर'}</span>
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs font-semibold text-[#FFFFFF]/85">
            <span className="flex items-center gap-1">
              <Sun className="w-3.5 h-3.5 text-[#C4CCD8]" />
              {lang === 'en' ? 'Daylight' : 'दिन'}
            </span>
            <span className="tabular-nums text-[#4388E8]">{nightLevel}%</span>
            <span className="flex items-center gap-1">
              <Moon className="w-3.5 h-3.5 text-[#4388E8]" />
              {lang === 'en' ? 'Night' : 'रात'}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={nightLevel}
            onChange={(e) => setNightLevel(Number(e.target.value))}
            className="w-full accent-[#4388E8] cursor-pointer"
          />
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => setNightLevel(5)}
              className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border cursor-pointer transition-colors ${
                nightLevel < 35
                  ? 'bg-[#C4CCD8] text-[#101D38] border-[#C4CCD8]'
                  : 'bg-[#101D38] text-[#C4CCD8] border-[#C4CCD8]/20 hover:text-white'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'Day Mode' : 'दिन का दृश्य'}</span>
            </button>
            <button
              type="button"
              onClick={() => setNightLevel(95)}
              className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border cursor-pointer transition-colors ${
                nightLevel >= 65
                  ? 'bg-[#4388E8] text-white border-[#4388E8]'
                  : 'bg-[#101D38] text-[#C4CCD8] border-[#C4CCD8]/20 hover:text-white'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'Night Glow' : 'रात का दृश्य'}</span>
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-[#FFFFFF]/85 block">
            {lang === 'en' ? 'Signage Type' : 'साइन बोर्ड प्रकार'}
          </label>
          <div className="grid grid-cols-1 gap-1.5">
            {(Object.keys(styleLabels) as SignageStyle[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setSignType(key)}
                className={`px-3 py-2 rounded-xl text-left text-xs font-semibold border flex items-center justify-between cursor-pointer transition-colors ${
                  signType === key
                    ? 'bg-[#4388E8]/20 border-[#4388E8] text-white'
                    : 'bg-[#101D38] border-[#C4CCD8]/20 text-[#C4CCD8] hover:text-white'
                }`}
              >
                <span>{lang === 'en' ? styleLabels[key].en : styleLabels[key].hi}</span>
                <span className="text-[11px] text-[#C4CCD8] font-mono">{styleLabels[key].rate}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#FFFFFF]/85 block">
              {lang === 'en' ? 'Shop Title Text' : 'दुकान का नाम'}
            </label>
            <input
              type="text"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              maxLength={40}
              className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#4388E8]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#FFFFFF]/85 block">
              {lang === 'en' ? 'Subheading / Tagline' : 'टैगलाइन / पता'}
            </label>
            <input
              type="text"
              value={subTitle}
              onChange={(e) => setSubTitle(e.target.value)}
              maxLength={60}
              className="w-full bg-[#101D38] border border-[#C4CCD8]/25 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#4388E8]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-semibold text-[#FFFFFF]/85 block">
            {lang === 'en' ? 'LED Illumination Color' : 'LED लाइट का रंग'}
          </span>
          <div className="flex flex-wrap gap-2">
            {LED_COLORS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setLedIdx(idx)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border flex items-center gap-1.5 cursor-pointer ${
                  ledIdx === idx
                    ? 'border-[#4388E8] bg-[#4388E8]/20 text-white'
                    : 'border-[#C4CCD8]/20 bg-[#101D38] text-[#C4CCD8]'
                }`}
              >
                <span className="w-3 h-3 rounded-full border border-white/25" style={{ backgroundColor: item.hex }} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Storefront Day/Night Scene */}
      <div className="lg:col-span-8 bg-[#1C3057] border border-[#C4CCD8]/20 rounded-2xl p-5 sm:p-6 space-y-5">
        <div
          style={{
            background: isNight
              ? `linear-gradient(180deg, rgba(11,20,38,1) 0%, rgba(22,39,71,1) 62%, rgba(16,29,56,1) 100%)`
              : `linear-gradient(180deg, #93C5FD 0%, #E0F2FE 55%, #CBD5E1 100%)`,
          }}
          className="rounded-2xl overflow-hidden border border-[#C4CCD8]/25 relative aspect-[16/10] flex flex-col justify-between p-6 sm:p-10 transition-all duration-500"
        >
          {/* Sky/Sun/Moon badge */}
          <div className="flex items-center justify-between z-10">
            <span
              className={`px-3 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1.5 ${
                isNight
                  ? 'bg-[#101D38]/85 text-[#C4CCD8] border border-[#C4CCD8]/25'
                  : 'bg-white/90 text-[#101D38] border border-[#C4CCD8]'
              }`}
            >
              {isNight ? <Moon className="w-3.5 h-3.5 text-[#4388E8]" /> : <Sun className="w-3.5 h-3.5 text-[#4388E8]" />}
              <span>
                {isNight
                  ? lang === 'en'
                    ? 'NIGHT ILLUMINATION VIEW'
                    : 'रात्रि LED दृश्य'
                  : lang === 'en'
                  ? 'DAYLIGHT EXTERIOR VIEW'
                  : 'दिन की धूप दृश्य'}
              </span>
            </span>
            <span
              className={`px-2.5 py-1 rounded text-[10px] font-mono ${
                isNight ? 'bg-[#101D38]/70 text-[#C4CCD8]' : 'bg-white/85 text-[#101D38]'
              }`}
            >
              {styleLabels[signType].en}
            </span>
          </div>

          {/* Architectural Fascia Board */}
          <div className="my-auto relative z-10">
            {/* Frontlit top gooseneck lamps shown cleanly for star-flex mode */}
            {signType === 'star-flex' && (
              <div className="flex justify-around px-10 -mb-2">
                {[0, 1, 2].map((lamp) => (
                  <div key={lamp} className="flex flex-col items-center">
                    <div className="w-6 h-2 rounded-t bg-[#243C63] border border-[#C4CCD8]/50" />
                    <div
                      style={{ opacity: glowRatio * 0.7 }}
                      className="w-24 h-12 bg-gradient-to-b from-sky-100/60 to-transparent blur-md -mt-1 pointer-events-none"
                    />
                  </div>
                ))}
              </div>
            )}

            <div
              style={{
                backgroundColor:
                  signType === 'backlit-box'
                    ? isNight
                      ? '#152445'
                      : '#F8FAFC'
                    : '#101D38',
                boxShadow:
                  signType === 'backlit-box'
                    ? `0 0 ${Math.round(40 * glowRatio)}px ${led.glow}, inset 0 0 ${Math.round(
                        32 * glowRatio
                      )}px ${led.glow}`
                    : `0 22px 45px rgba(8,15,32,0.55)`,
                borderColor: signType === 'acp-halo' ? '#C4CCD8' : '#243C63',
              }}
              className="rounded-xl border-2 p-6 sm:p-10 text-center relative overflow-hidden transition-all duration-500"
            >
              {/* ACP seam lines */}
              {signType === 'acp-halo' && (
                <div className="absolute inset-0 opacity-20 pointer-events-none grid grid-cols-4">
                  <div className="border-r border-white/40" />
                  <div className="border-r border-white/40" />
                  <div className="border-r border-white/40" />
                </div>
              )}

              <h3
                style={{
                  color:
                    signType === 'acp-halo'
                      ? '#E2E8F0'
                      : signType === 'star-flex'
                      ? '#FFFFFF'
                      : signType === 'backlit-box' && !isNight
                      ? '#101D38'
                      : led.hex,
                  textShadow:
                    signType === 'acrylic-led'
                      ? `0 0 ${Math.round(18 * glowRatio)}px ${led.glow}, 0 0 ${Math.round(
                          42 * glowRatio
                        )}px ${led.glow}, 0 3px 0 rgba(0,0,0,0.65)`
                      : signType === 'acp-halo'
                      ? `0 0 ${Math.round(28 * glowRatio)}px ${led.glow}, 0 4px 8px rgba(0,0,0,0.85)`
                      : signType === 'backlit-box'
                      ? `0 0 ${Math.round(16 * glowRatio)}px ${led.glow}`
                      : `0 2px 4px rgba(0,0,0,0.65)`,
                }}
                className="text-2xl sm:text-4xl font-black tracking-wide uppercase transition-all duration-300"
              >
                {shopName || 'YOUR SHOP NAME'}
              </h3>

              <p
                style={{
                  color:
                    signType === 'backlit-box' && !isNight
                      ? '#243C63'
                      : isNight
                      ? '#F8FAFC'
                      : '#CBD5E1',
                }}
                className="text-xs sm:text-sm font-bold tracking-[0.2em] mt-2 uppercase opacity-90"
              >
                {subTitle || 'PATNA · BIHAR'}
              </p>
            </div>
          </div>

          {/* Storefront glass ground glow reflection */}
          <div className="h-8 rounded-b-xl border-t border-[#C4CCD8]/20 bg-[#101D38]/70 backdrop-blur-sm flex items-center justify-between px-4 text-[11px] text-[#C4CCD8]">
            <span className="flex items-center gap-1.5">
              <Box className="w-3.5 h-3.5 text-[#4388E8]" />
              <span>{lang === 'en' ? 'Shop Entrance Glass Level' : 'दुकान प्रवेश स्तर'}</span>
            </span>
            <span className="font-mono text-[10px]">
              {isNight ? 'LED Modules Active' : 'Natural Ambient Light'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[#C4CCD8]">
            {lang === 'en'
              ? 'Illustrative lighting preview. Actual brightness depends on module density and facade depth.'
              : 'यह एक सांकेतिक रोशनी प्रिव्यू है। वास्तविक चमक LED मॉड्यूल और स्थान के अनुसार होती है।'}
          </p>
          <button
            type="button"
            onClick={handleWhatsApp}
            className="py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{lang === 'en' ? 'Request Site Survey' : 'साइट विजिट बुक करें'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
