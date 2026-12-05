import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, MessageCircle, CheckCircle2 } from 'lucide-react';
import { BUSINESS_INFO } from '../data/printingData';

interface ContactAndMapProps {
  lang: 'en' | 'hi';
}

export const ContactAndMap: React.FC<ContactAndMapProps> = ({ lang }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState('Flex Printing');
  const [message, setMessage] = useState('');
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;

    const text = `*New Website Inquiry*\nName: ${name}\nPhone: ${phone}\nService Needed: ${service}\nDetails: ${message || 'N/A'}`;
    const url = `https://wa.me/917481068602?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');

    setIsSent(true);
    setTimeout(() => {
      setIsSent(false);
      setName('');
      setPhone('');
      setMessage('');
    }, 2000);
  };

  return (
    <section id="contact" className="py-16 sm:py-24 bg-white border-b border-[#0B0F19]/8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center space-y-2.5 mb-12">
          <div className="text-xs font-mono font-bold uppercase tracking-widest text-[#7C3AED]">
            {lang === 'en' ? '11 · Visit Our Patna Press' : '11 · हमारे पटना स्टोर पर पधारें'}
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B0F19] tracking-tight text-balance">
            {lang === 'en' ? 'Get In Touch & Visit Us' : 'संपर्क करें एवं विजिट करें'}
          </h2>
          <p className="text-sm sm:text-base text-[#474D66]">
            {lang === 'en'
              ? 'Conveniently located in Kazipur Gali, Bhikhana Pahari (near Naya Tola & Ashok Rajpath), Patna. Walk in for physical print samples.'
              : 'काजीपुर गली, भिखाना पहाड़ी (नया टोला एवं अशोक राजपथ के पास), पटना में स्थित। प्रत्यक्ष आकर सैंपल देखें।'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Direct Contact Info & Store Details */}
          <div className="lg:col-span-6 space-y-5">
            <div className="p-6 rounded-2xl bg-[#F3F4FA] border border-[#0B0F19]/8 hover:border-[#7C3AED]/40 transition-colors group">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-white border border-[#0B0F19]/8 text-[#7C3AED] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <div className="text-xs font-bold text-[#4F46E5] uppercase tracking-wider">
                    {lang === 'en' ? 'Physical Store Address' : 'प्रेस का पता'}
                  </div>
                  <h3 className="text-base font-bold text-[#0B0F19] leading-snug">
                    {lang === 'en' ? BUSINESS_INFO.address : BUSINESS_INFO.addressHi}
                  </h3>
                  <p className="text-xs text-neutral-600">
                    {lang === 'en'
                      ? 'Serving Bhikhana Pahari, Kazipur, Kankerbagh, Boring Road, Patna & all Bihar districts.'
                      : 'भिखाना पहाड़ी, काजीपुर, कंकड़बाग, बोरिंग रोड, पटना एवं पूरे बिहार में सेवा उपलब्ध।'}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 pt-1.5">
                    <a
                      href="#patna-map"
                      className="inline-block text-xs font-semibold text-emerald-700 hover:underline"
                    >
                      {lang === 'en' ? 'View Live Route Map ↑' : 'लाइव रूट मैप देखें ↑'}
                    </a>
                    <a
                      href="https://www.google.com/maps/dir/?api=1&destination=Kazipur+Gali,+Bhikhana+Pahari,+Patna,+Bihar"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-xs font-semibold text-rose-600 hover:underline"
                    >
                      {lang === 'en' ? 'Open in Google Maps →' : 'गूगल मैप्स में रास्ता देखें →'}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <a
                href={`tel:${BUSINESS_INFO.phonePrimary}`}
                className="p-5 rounded-2xl bg-[#FAFAF9] border border-neutral-200 hover:border-neutral-400 transition-colors flex items-center gap-3.5 group"
              >
                <div className="w-10 h-10 rounded-xl bg-white border border-neutral-200 text-emerald-600 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] text-neutral-500 font-medium">Primary Order Hotline</div>
                  <div className="font-mono text-sm font-bold text-neutral-950 group-hover:text-emerald-700 transition-colors tabular-nums">
                    {BUSINESS_INFO.phoneDisplay}
                  </div>
                </div>
              </a>

              <a
                href={`tel:${BUSINESS_INFO.phoneSecondary}`}
                className="p-5 rounded-2xl bg-[#FAFAF9] border border-neutral-200 hover:border-neutral-400 transition-colors flex items-center gap-3.5 group"
              >
                <div className="w-10 h-10 rounded-xl bg-white border border-neutral-200 text-blue-700 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] text-neutral-500 font-medium">Alternate Contact</div>
                  <div className="font-mono text-sm font-bold text-neutral-950 group-hover:text-blue-700 transition-colors tabular-nums">
                    {BUSINESS_INFO.phoneSecondaryDisplay}
                  </div>
                </div>
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-[#FAFAF9] border border-neutral-200 flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-white border border-neutral-200 text-rose-600 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[11px] text-neutral-500 font-medium">Operational Hours</div>
                  <div className="text-xs font-bold text-neutral-950">9:00 AM - 9:00 PM (Daily)</div>
                  <div className="text-[10px] font-semibold text-emerald-700">Open 7 Days a Week</div>
                </div>
              </div>

              <a
                href={`mailto:${BUSINESS_INFO.email}`}
                className="p-5 rounded-2xl bg-[#FAFAF9] border border-neutral-200 hover:border-neutral-400 transition-colors flex items-center gap-3.5 group"
              >
                <div className="w-10 h-10 rounded-xl bg-white border border-neutral-200 text-neutral-900 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="truncate">
                  <div className="text-[11px] text-neutral-500 font-medium">Official Email</div>
                  <div className="text-xs font-bold text-neutral-950 group-hover:text-rose-600 transition-colors truncate">
                    {BUSINESS_INFO.email}
                  </div>
                </div>
              </a>
            </div>

            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-emerald-900">Direct WhatsApp Chat</div>
                <p className="text-[11px] text-emerald-800">Share your banner CDR file or design photo instantly</p>
              </div>
              <a
                href="https://wa.me/917481068602"
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shrink-0 flex items-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat Now</span>
              </a>
            </div>
          </div>

          {/* Right Column: Send Inquiry Form */}
          <div className="lg:col-span-6 bg-[#F3F4FA] border border-[#0B0F19]/8 rounded-2xl p-6 sm:p-8 space-y-5">
            <div>
              <h3 className="text-lg font-bold text-[#0B0F19] tracking-tight">
                {lang === 'en' ? 'Quick Callback & Inquiry' : 'त्वरित कॉलबैक एवं रिक्वायरमेंट'}
              </h3>
              <p className="text-xs text-[#474D66]">
                {lang === 'en'
                  ? 'We reply within 15 minutes with quotation and turnaround time.'
                  : '15 मिनट के अंदर आपको कोटेशन और डिलीवरी का समय बता दिया जाएगा।'}
              </p>
            </div>

            {isSent ? (
              <div className="py-12 text-center space-y-3">
                <div className="w-14 h-14 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h4 className="text-lg font-bold text-[#0B0F19]">Opening WhatsApp...</h4>
                <p className="text-xs text-[#474D66]">
                  Your inquiry has been prepared and forwarded to PRINT X PRESS.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-semibold text-[#0B0F19] mb-1">
                      {lang === 'en' ? 'Your Name *' : 'आपका नाम *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Rakesh Kumar"
                      className="w-full bg-white border border-[#0B0F19]/10 rounded-xl px-4 py-2.5 text-[#0B0F19] focus:outline-none focus:border-[#7C3AED]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-[#0B0F19] mb-1">
                      {lang === 'en' ? 'Mobile / WhatsApp Number *' : 'मोबाइल / व्हाट्सएप नंबर *'}
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full bg-white border border-[#0B0F19]/10 rounded-xl px-4 py-2.5 font-mono text-[#0B0F19] focus:outline-none focus:border-[#7C3AED] tabular-nums"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[#0B0F19] mb-1">
                    {lang === 'en' ? 'Printing Service Required' : 'जरूरी सर्विस चुनें'}
                  </label>
                  <select
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className="w-full bg-white border border-[#0B0F19]/10 rounded-xl px-4 py-2.5 text-[#0B0F19] focus:outline-none focus:border-[#7C3AED]"
                  >
                    <option value="Normal Flex Banner">Normal Flex Banner (280 GSM)</option>
                    <option value="Star Flex Banner">Star Flex Banner (340 GSM)</option>
                    <option value="3D LED Glow Sign Board">3D Acrylic / LED Glow Sign Board</option>
                    <option value="Vinyl + Sunboard Sheet">Vinyl + 3mm/5mm Sunboard Sheet</option>
                    <option value="Roll-up Standee">Roll-up Exhibition Standee</option>
                    <option value="Visiting Cards">Business / Visiting Cards</option>
                    <option value="Custom T-Shirt / Mug">Custom T-Shirt or Photo Mug</option>
                    <option value="School / Office ID Cards">PVC ID Cards & Lanyards</option>
                    <option value="Iron Frame Fabrication">Iron Frame Fabrication & Installation</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#0B0F19] mb-1">
                    {lang === 'en' ? 'Dimensions or Details (Optional)' : 'साइज या अन्य विवरण (वैकल्पिक)'}
                  </label>
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="e.g. Need 10x4 ft flex banner for shop opening this Friday with iron frame."
                    className="w-full bg-white border border-[#0B0F19]/10 rounded-xl px-4 py-2.5 text-[#0B0F19] focus:outline-none focus:border-[#7C3AED]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl font-bold text-xs text-white bg-[#0B0F19] hover:bg-[#6D28D9] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {lang === 'en' ? 'Submit Inquiry via WhatsApp' : 'व्हाट्सएप पर इनक्वायरी भेजें'}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
