/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, lazy, useEffect, useState } from 'react';
import { PrintStoreProvider, usePrintStore } from './context/PrintStore';
import { SERVICES_DATA } from './data/printingData';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ThreeDPrintStudioSection } from './components/ThreeDPrintStudio';
import { ServicesCatalog } from './components/ServicesCatalog';
import { ShopPhotoStudio } from './components/ShopPhotoStudio';
import { MaterialGuide } from './components/MaterialGuide';
import { TestimonialsAndReviews } from './components/TestimonialsAndReviews';
import { FAQSection } from './components/FAQSection';
import { ContactAndMap } from './components/ContactAndMap';
import { Footer } from './components/Footer';
import { FloatingWhatsAppBar } from './components/FloatingWhatsAppBar';
import { QuoteSection } from './components/QuoteSection';
import { PrintTipsSection } from './components/PrintTipsSection';
import { PrintingKnowledgeHub } from './components/PrintingKnowledgeHub';
import { AppPreloader } from './components/AppPreloader';
import { AbstractMotionBackground } from './components/advanced/AbstractMotionBackground';
import { ScrollReveal } from './components/common/ScrollReveal';
import { CustomCursor } from './components/common/CustomCursor';
import { DesignStudioSection } from './components/sections/DesignStudioSection';
import { InstantQuoteSection } from './components/sections/InstantQuoteSection';
import { PrintInspectSection } from './components/sections/PrintInspectSection';
import { DesignApprovalSection } from './components/sections/DesignApprovalSection';
import { SignagePreviewSection } from './components/sections/SignagePreviewSection';

// Lazy-loaded heavy modals & map explorer for fast initial bundle & Lighthouse score
const PatnaMapExplorer = lazy(() =>
  import('./components/PatnaMapExplorer').then((m) => ({ default: m.PatnaMapExplorer }))
);
const ThreeDPrintStudioModal = lazy(() =>
  import('./components/ThreeDPrintStudio').then((m) => ({ default: m.ThreeDPrintStudioModal }))
);
const DesignPreviewModal = lazy(() =>
  import('./components/DesignPreviewModal').then((m) => ({ default: m.DesignPreviewModal }))
);
const LiveTrackerModal = lazy(() =>
  import('./components/advanced/LiveTrackerModal').then((m) => ({ default: m.LiveTrackerModal }))
);
const DesignProofModal = lazy(() =>
  import('./components/advanced/DesignProofModal').then((m) => ({ default: m.DesignProofModal }))
);
const QrCodeGeneratorModal = lazy(() =>
  import('./components/advanced/QrCodeGeneratorModal').then((m) => ({ default: m.QrCodeGeneratorModal }))
);
const OnlineDesignStudioModal = lazy(() =>
  import('./components/advanced/OnlineDesignStudioModal').then((m) => ({ default: m.OnlineDesignStudioModal }))
);
const BusinessPortalModal = lazy(() =>
  import('./components/advanced/BusinessPortalModal').then((m) => ({ default: m.BusinessPortalModal }))
);
const LiveMockupModal = lazy(() =>
  import('./components/advanced/LiveMockupModal').then((m) => ({ default: m.LiveMockupModal }))
);
const MaterialComparisonModal = lazy(() =>
  import('./components/advanced/MaterialComparisonModal').then((m) => ({ default: m.MaterialComparisonModal }))
);
const DigitalVisitingCardModal = lazy(() =>
  import('./components/advanced/DigitalVisitingCardModal').then((m) => ({ default: m.DigitalVisitingCardModal }))
);
const PincodeCheckModal = lazy(() =>
  import('./components/advanced/PincodeCheckModal').then((m) => ({ default: m.PincodeCheckModal }))
);
const CustomerLoyaltyModal = lazy(() =>
  import('./components/advanced/CustomerLoyaltyModal').then((m) => ({ default: m.CustomerLoyaltyModal }))
);

function AppContent() {
  const [lang, setLang] = useState<'en' | 'hi'>('en');
  const [isDesignPreviewOpen, setIsDesignPreviewOpen] = useState(false);

  const {
    isTrackerOpen,
    setIsTrackerOpen,
    isDesignStudioOpen,
    setIsDesignStudioOpen,
    isBusinessPortalOpen,
    setIsBusinessPortalOpen,
    isQrModalOpen,
    setIsQrModalOpen,
    setQuoteDraft,
  } = usePrintStore();

  const [isProofModalOpen, setIsProofModalOpen] = useState(false);
  const [isMockupOpen, setIsMockupOpen] = useState(false);
  const [isMaterialCompOpen, setIsMaterialCompOpen] = useState(false);
  const [isVisitingCardOpen, setIsVisitingCardOpen] = useState(false);
  const [isPincodeCheckOpen, setIsPincodeCheckOpen] = useState(false);
  const [isLoyaltyOpen, setIsLoyaltyOpen] = useState(false);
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

  const handleSelectServiceForQuote = (slug: string) => {
    const matched = SERVICES_DATA.find((s) => s.slug === slug);
    if (matched) {
      setQuoteDraft({
        service: matched.title,
        nonce: Date.now(),
      });
    }
    scrollToQuote();
  };

  const [isLoading, setIsLoading] = useState(true);

  return (
    <div className="min-h-screen bg-[#F3F6FA] text-[#101D38] flex flex-col font-sans selection:bg-[#4388E8] selection:text-white pb-20 md:pb-0 relative overflow-x-hidden">
      <CustomCursor />
      {isLoading && <AppPreloader onComplete={() => setIsLoading(false)} />}

      {/* Pearl Porcelain & Subtle Prism Architectural Canvas */}
      <AbstractMotionBackground />

      {/* Google Maps Demo Key Quota Warning Banner (only shown when triggered) */}
      {quotaExceeded && (
        <div className="sticky top-0 z-50 bg-[#101D38] border-b border-[#C4CCD8]/30 px-4 py-2 text-center text-sm text-[#FFFFFF]">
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
          onOpenMockup={() => setIsMockupOpen(true)}
          onOpenMaterialComp={() => setIsMaterialCompOpen(true)}
          onOpenVisitingCard={() => setIsVisitingCardOpen(true)}
          onOpenLoyalty={() => setIsLoyaltyOpen(true)}
        />

        {/* Main Content Sections */}
        <main className="flex-1">
          {/* Ultra-Premium Cinematic Hero */}
          <Hero
            lang={lang}
            onToggleLang={toggleLanguage}
            onRequestQuote={scrollToQuote}
            onExploreServices={scrollToServices}
            onOpenMockup={() => setIsMockupOpen(true)}
            onOpenMaterialComp={() => setIsMaterialCompOpen(true)}
            onOpenVisitingCard={() => setIsVisitingCardOpen(true)}
          />

          {/* Interactive 3D Product Configurator placed immediately after Hero */}
          <ScrollReveal>
            <ThreeDPrintStudioSection
              lang={lang}
              onOpenModalStudio={() => setIs3dStudioOpen(true)}
            />
          </ScrollReveal>

          {/* Services & Catalog */}
          <ScrollReveal>
            <ServicesCatalog
              lang={lang}
              onSelectForQuote={handleSelectServiceForQuote}
            />
          </ScrollReveal>

          {/* 01. DESIGN — Independent Online Design Studio */}
          <DesignStudioSection lang={lang} onToggleLang={toggleLanguage} />

          {/* 02. QUOTE — Independent Instant Quotation Generator */}
          <InstantQuoteSection
            lang={lang}
            onOpenMaterialComp={() => setIsMaterialCompOpen(true)}
          />

          {/* 03. INSPECT — Independent Print File Inspection */}
          <PrintInspectSection lang={lang} />

          {/* 04. APPROVE — Independent Design Approval */}
          <DesignApprovalSection
            lang={lang}
            onOpenProofModal={() => setIsProofModalOpen(true)}
          />

          {/* 05. AR / 3D PREVIEW — Independent Storefront Signage Preview */}
          <SignagePreviewSection
            lang={lang}
            onOpen3dStudio={() => setIs3dStudioOpen(true)}
          />

          {/* Interactive Customer Shop Photo Upload & Signage Studio */}
          <ScrollReveal>
            <ShopPhotoStudio lang={lang} />
          </ScrollReveal>

          {/* Materials & GSM Technical Guide */}
          <ScrollReveal>
            <MaterialGuide lang={lang} />
          </ScrollReveal>

          {/* Print Preparation Tips */}
          <ScrollReveal>
            <PrintTipsSection lang={lang} />
          </ScrollReveal>

          {/* Printing Knowledge Hub */}
          <ScrollReveal>
            <PrintingKnowledgeHub lang={lang} />
          </ScrollReveal>

          {/* Interactive Google Maps Patna Route Explorer */}
          <ScrollReveal>
            <Suspense fallback={<div className="py-24 bg-white border-b border-[#C4CCD8]/50" />}>
              <PatnaMapExplorer lang={lang} />
            </Suspense>
          </ScrollReveal>

          {/* Testimonials & Reviews */}
          <ScrollReveal>
            <TestimonialsAndReviews lang={lang} />
          </ScrollReveal>

          {/* Frequently Asked Questions */}
          <ScrollReveal>
            <FAQSection lang={lang} />
          </ScrollReveal>

          {/* File Upload / Custom Quote Section */}
          <ScrollReveal>
            <QuoteSection lang={lang} />
          </ScrollReveal>

          {/* Store Location, Map, and Contact */}
          <ScrollReveal>
            <ContactAndMap lang={lang} />
          </ScrollReveal>
        </main>

        {/* Quiet Footer */}
        <Footer lang={lang} />

        {/* Bottom Sticky Action Bar on Mobile */}
        <FloatingWhatsAppBar
          lang={lang}
          onRequestQuote={scrollToQuote}
        />

        {/* Lazy-Loaded Modals */}
        <Suspense fallback={null}>
          {isDesignPreviewOpen && (
            <DesignPreviewModal
              isOpen={isDesignPreviewOpen}
              onClose={() => setIsDesignPreviewOpen(false)}
              lang={lang}
              onOpen3dStudio={() => {
                setIsDesignPreviewOpen(false);
                setIs3dStudioOpen(true);
              }}
            />
          )}

          {is3dStudioOpen && (
            <ThreeDPrintStudioModal
              isOpen={is3dStudioOpen}
              onClose={() => setIs3dStudioOpen(false)}
              lang={lang}
            />
          )}

          {isTrackerOpen && (
            <LiveTrackerModal
              isOpen={isTrackerOpen}
              onClose={() => setIsTrackerOpen(false)}
              lang={lang}
            />
          )}

          {isProofModalOpen && (
            <DesignProofModal
              isOpen={isProofModalOpen}
              onClose={() => setIsProofModalOpen(false)}
              lang={lang}
            />
          )}

          {isQrModalOpen && (
            <QrCodeGeneratorModal
              isOpen={isQrModalOpen}
              onClose={() => setIsQrModalOpen(false)}
              lang={lang}
            />
          )}

          {isDesignStudioOpen && (
            <OnlineDesignStudioModal
              isOpen={isDesignStudioOpen}
              onClose={() => setIsDesignStudioOpen(false)}
              lang={lang}
            />
          )}

          {isBusinessPortalOpen && (
            <BusinessPortalModal
              isOpen={isBusinessPortalOpen}
              onClose={() => setIsBusinessPortalOpen(false)}
              lang={lang}
            />
          )}

          {isMockupOpen && (
            <LiveMockupModal
              isOpen={isMockupOpen}
              onClose={() => setIsMockupOpen(false)}
              lang={lang}
              onRequestQuote={scrollToQuote}
            />
          )}

          {isMaterialCompOpen && (
            <MaterialComparisonModal
              isOpen={isMaterialCompOpen}
              onClose={() => setIsMaterialCompOpen(false)}
              lang={lang}
              onRequestQuote={scrollToQuote}
            />
          )}

          {isVisitingCardOpen && (
            <DigitalVisitingCardModal
              isOpen={isVisitingCardOpen}
              onClose={() => setIsVisitingCardOpen(false)}
              lang={lang}
            />
          )}

          {isPincodeCheckOpen && (
            <PincodeCheckModal
              isOpen={isPincodeCheckOpen}
              onClose={() => setIsPincodeCheckOpen(false)}
              lang={lang}
            />
          )}

          {isLoyaltyOpen && (
            <CustomerLoyaltyModal
              isOpen={isLoyaltyOpen}
              onClose={() => setIsLoyaltyOpen(false)}
              lang={lang}
            />
          )}
        </Suspense>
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
