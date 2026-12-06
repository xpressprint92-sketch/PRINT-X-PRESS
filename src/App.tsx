/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { PrintStoreProvider, usePrintStore, OrderItem } from './context/PrintStore';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ServicesCatalog } from './components/ServicesCatalog';
import { PortfolioGallery } from './components/PortfolioGallery';
import { ThreeDPrintStudioSection, ThreeDPrintStudioModal } from './components/ThreeDPrintStudio';
import { MaterialGuide } from './components/MaterialGuide';
import { TestimonialsAndReviews } from './components/TestimonialsAndReviews';
import { FAQSection } from './components/FAQSection';
import { ContactAndMap } from './components/ContactAndMap';
import { Footer } from './components/Footer';
import { FloatingWhatsAppBar } from './components/FloatingWhatsAppBar';
import { DesignPreviewModal } from './components/DesignPreviewModal';
import { LiveVoiceTranslator } from './components/LiveVoiceTranslator';
import { PatnaMapExplorer } from './components/PatnaMapExplorer';
import { QuoteSection } from './components/QuoteSection';
import { PrintTipsSection } from './components/PrintTipsSection';
import { PrintingKnowledgeHub } from './components/PrintingKnowledgeHub';
import { AppPreloader } from './components/AppPreloader';

// Advanced Modals
import { LiveTrackerModal } from './components/advanced/LiveTrackerModal';
import { DesignProofModal } from './components/advanced/DesignProofModal';
import { QrCodeGeneratorModal } from './components/advanced/QrCodeGeneratorModal';
import { CustomerDashboardModal } from './components/advanced/CustomerDashboardModal';
import { OnlineDesignStudioModal } from './components/advanced/OnlineDesignStudioModal';
import { BusinessPortalModal } from './components/advanced/BusinessPortalModal';

// Feature Modals
import { LiveMockupModal } from './components/advanced/LiveMockupModal';
import { MaterialComparisonModal } from './components/advanced/MaterialComparisonModal';
import { DigitalVisitingCardModal } from './components/advanced/DigitalVisitingCardModal';
import { PincodeCheckModal } from './components/advanced/PincodeCheckModal';
import { CustomerLoyaltyModal } from './components/advanced/CustomerLoyaltyModal';
import { AbstractMotionBackground } from './components/advanced/AbstractMotionBackground';
import { GlobalSearchModal } from './components/advanced/GlobalSearchModal';

function AppContent() {
  const [lang, setLang] = useState<'en' | 'hi'>('en');
  const [isDesignPreviewOpen, setIsDesignPreviewOpen] = useState(false);

  const {
    isDashboardOpen,
    setIsDashboardOpen,
    isTrackerOpen,
    setIsTrackerOpen,
    isDesignStudioOpen,
    setIsDesignStudioOpen,
    isBusinessPortalOpen,
    setIsBusinessPortalOpen,
    isQrModalOpen,
    setIsQrModalOpen,
  } = usePrintStore();

  const [isProofModalOpen, setIsProofModalOpen] = useState(false);
  const [isMockupOpen, setIsMockupOpen] = useState(false);
  const [isMaterialCompOpen, setIsMaterialCompOpen] = useState(false);
  const [isVisitingCardOpen, setIsVisitingCardOpen] = useState(false);
  const [isPincodeCheckOpen, setIsPincodeCheckOpen] = useState(false);
  const [isLoyaltyOpen, setIsLoyaltyOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [is3dStudioOpen, setIs3dStudioOpen] = useState(false);
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const handler = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  const toggleLanguage = () => {
    setLang((prev) => (prev === 'en' ? 'hi' : 'en'));
  };

  const scrollToQuote = () => {
    const el = document.getElementById('quote-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToServices = () => {
    const el = document.getElementById('services');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectServiceForQuote = (_slug: string) => {
    scrollToQuote();
  };

  const handleReorderFromDashboard = (_order: OrderItem) => {
    setIsDashboardOpen(false);
    scrollToQuote();
  };

  const [isLoading, setIsLoading] = useState(true);

  return (
    <div className="min-h-screen bg-[#F3F4FA] text-[#0B0F19] flex flex-col font-sans selection:bg-[#7C3AED] selection:text-white pb-20 md:pb-0 relative overflow-x-hidden">
      {isLoading && <AppPreloader onComplete={() => setIsLoading(false)} />}

      {/* Pearl Porcelain & Subtle Prism Architectural Canvas */}
      <AbstractMotionBackground />

      {/* Google Maps Demo Key Quota Warning Banner (only shown when triggered) */}
      {quotaExceeded && (
        <div className="sticky top-0 z-50 bg-amber-50 border-b border-amber-200 px-4 py-2 text-center text-sm text-amber-900">
          Google Maps Platform features are temporarily limited due to usage quota. Try again later or{' '}
          <a
            href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
            target="_blank"
            rel="noopener noreferrer"
            className="underline font-medium"
          >
            configure your own Google Cloud project
          </a>
          .
        </div>
      )}

      {/* Foreground Content */}
      <div className="relative z-10 flex flex-col flex-1">
        {/* Top Navigation */}
        <Navbar
          lang={lang}
          onToggleLang={toggleLanguage}
          onRequestQuote={scrollToQuote}
          onOpenDashboard={() => setIsDashboardOpen(true)}
          onOpenMockup={() => setIsMockupOpen(true)}
          onOpenMaterialComp={() => setIsMaterialCompOpen(true)}
          onOpenVisitingCard={() => setIsVisitingCardOpen(true)}
          onOpenLoyalty={() => setIsLoyaltyOpen(true)}
          onOpenSearch={() => setIsSearchOpen(true)}
        />

        {/* Main Content Sections */}
        <main className="flex-1">
          {/* Sculptural Light Porcelain Hero */}
          <Hero
            lang={lang}
            onToggleLang={toggleLanguage}
            onRequestQuote={scrollToQuote}
            onExploreServices={scrollToServices}
            onOpenSearch={() => setIsSearchOpen(true)}
            onOpenDashboard={() => setIsDashboardOpen(true)}
            onOpenMockup={() => setIsMockupOpen(true)}
            onOpenMaterialComp={() => setIsMaterialCompOpen(true)}
            onOpenVisitingCard={() => setIsVisitingCardOpen(true)}
          />

          {/* Services & Catalog */}
          <ServicesCatalog
            lang={lang}
            onSelectForQuote={handleSelectServiceForQuote}
          />

          {/* Portfolio & Real Projects */}
          <PortfolioGallery lang={lang} />

          {/* Interactive 3D Product Studio Section */}
          <ThreeDPrintStudioSection
            lang={lang}
            onOpenModalStudio={() => setIs3dStudioOpen(true)}
          />

          {/* Materials & GSM Technical Guide */}
          <MaterialGuide lang={lang} />

          {/* Print Preparation Tips */}
          <PrintTipsSection lang={lang} />

          {/* Printing Knowledge Hub */}
          <PrintingKnowledgeHub lang={lang} />

          {/* Interactive Google Maps Patna Route Explorer */}
          <PatnaMapExplorer lang={lang} />

          {/* Testimonials & Reviews */}
          <TestimonialsAndReviews lang={lang} />

          {/* Frequently Asked Questions */}
          <FAQSection lang={lang} />

          {/* File Upload / Custom Quote Section */}
          <QuoteSection lang={lang} />

          {/* Store Location, Map, and Contact */}
          <ContactAndMap lang={lang} />
        </main>

        {/* Quiet Footer */}
        <Footer lang={lang} />

        {/* Bottom Sticky Action Bar on Mobile & Floating WhatsApp on Desktop */}
        <FloatingWhatsAppBar
          lang={lang}
          onRequestQuote={scrollToQuote}
          onOpenDashboard={() => setIsDashboardOpen(true)}
        />

        {/* Standalone Live Voice Translator Widget */}
        <LiveVoiceTranslator lang={lang} />

        {/* Interactive Design & Mockup Preview Modal */}
        <DesignPreviewModal
          isOpen={isDesignPreviewOpen}
          onClose={() => setIsDesignPreviewOpen(false)}
          lang={lang}
          onOpen3dStudio={() => {
            setIsDesignPreviewOpen(false);
            setIs3dStudioOpen(true);
          }}
        />

        {/* Interactive 3D Studio Modal */}
        <ThreeDPrintStudioModal
          isOpen={is3dStudioOpen}
          onClose={() => setIs3dStudioOpen(false)}
          lang={lang}
        />

        {/* Advanced Modals */}
        <LiveTrackerModal
          isOpen={isTrackerOpen}
          onClose={() => setIsTrackerOpen(false)}
          lang={lang}
        />

        <DesignProofModal
          isOpen={isProofModalOpen}
          onClose={() => setIsProofModalOpen(false)}
          lang={lang}
        />

        <QrCodeGeneratorModal
          isOpen={isQrModalOpen}
          onClose={() => setIsQrModalOpen(false)}
          lang={lang}
        />

        <CustomerDashboardModal
          isOpen={isDashboardOpen}
          onClose={() => setIsDashboardOpen(false)}
          lang={lang}
          onOpenTracker={() => {
            setIsDashboardOpen(false);
            setIsTrackerOpen(true);
          }}
          onOpenProofs={() => {
            setIsDashboardOpen(false);
            setIsProofModalOpen(true);
          }}
          onOpenReorder={handleReorderFromDashboard}
        />

        <OnlineDesignStudioModal
          isOpen={isDesignStudioOpen}
          onClose={() => setIsDesignStudioOpen(false)}
          lang={lang}
        />

        <BusinessPortalModal
          isOpen={isBusinessPortalOpen}
          onClose={() => setIsBusinessPortalOpen(false)}
          lang={lang}
        />

        <LiveMockupModal
          isOpen={isMockupOpen}
          onClose={() => setIsMockupOpen(false)}
          lang={lang}
          onRequestQuote={scrollToQuote}
        />

        <MaterialComparisonModal
          isOpen={isMaterialCompOpen}
          onClose={() => setIsMaterialCompOpen(false)}
          lang={lang}
          onRequestQuote={scrollToQuote}
        />

        <DigitalVisitingCardModal
          isOpen={isVisitingCardOpen}
          onClose={() => setIsVisitingCardOpen(false)}
          lang={lang}
        />

        <PincodeCheckModal
          isOpen={isPincodeCheckOpen}
          onClose={() => setIsPincodeCheckOpen(false)}
          lang={lang}
        />

        <CustomerLoyaltyModal
          isOpen={isLoyaltyOpen}
          onClose={() => setIsLoyaltyOpen(false)}
          lang={lang}
        />

        <GlobalSearchModal
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)}
          lang={lang}
        />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <PrintStoreProvider>
      <AppContent />
    </PrintStoreProvider>
  );
}
