import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

export interface OrderItem {
  id: string;
  orderId: string;
  product: string;
  size: string;
  quantity: string;
  material: string;
  finishing: string;
  amount: number;
  status:
    | 'Order Received'
    | 'Quote Confirmed'
    | 'Designing'
    | 'Proof Ready'
    | 'Design Approved'
    | 'Printing'
    | 'Finishing'
    | 'Ready'
    | 'Delivered';
  date: string;
  customerName: string;
  mobile: string;
  paymentStatus: 'Paid' | 'Pending' | 'COD';
  fileUrl?: string;
  readinessScore?: number;
}

export interface DesignProofItem {
  id: string;
  orderId: string;
  productName: string;
  version: number;
  date: string;
  updatedAt?: string;
  designerNote: string;
  dimensions?: string;
  material?: string;
  amount?: number;
  customerName?: string;
  previewDataUrl?: string;
  status: 'Pending Review' | 'Approved' | 'Revision Requested' | 'Pending' | 'Changes Requested';
  changesFeedback?: string;
}

export interface QuoteDraft {
  service?: string;
  size?: string;
  quantity?: string;
  requirement?: string;
  shopPhotoName?: string;
  shopPhotoDataUrl?: string;
  shopPhotoPreviewUrl?: string;
  nonce?: number;
}

export type DesignEditorProductType = 'Visiting Card' | 'Banner' | 'Poster' | 'Signage';

export interface DesignEditorDraft {
  productType: DesignEditorProductType;
  headline: string;
  subheadline: string;
  tagline: string;
  bgColor: string;
  textColor: string;
  accentColor: string;
  fontStyle?: string;
  nonce: number;
}

export type SmartToolId =
  | 'ai-generator'
  | 'design-editor'
  | 'quote-pdf'
  | 'day-night'
  | 'file-checker'
  | 'qr-studio'
  | 'approvals'
  | 'materials'
  | 'ar-preview';

interface PrintContextType {
  orders: OrderItem[];
  addOrder: (order: Omit<OrderItem, 'id' | 'date'>) => void;
  updateOrderStatus: (id: string, status: OrderItem['status']) => void;
  designProofs: DesignProofItem[];
  approvalsLoading: boolean;
  approvalsError: string | null;
  refreshApprovals: () => Promise<void>;
  updateProofStatus: (
    id: string,
    status: DesignProofItem['status'],
    feedback?: string
  ) => Promise<{ ok: boolean; error?: string }>;
  addDesignProof: (
    proof: Omit<DesignProofItem, 'id' | 'date'> & { date?: string }
  ) => Promise<{ ok: boolean; item?: DesignProofItem; error?: string }>;
  coupons: Record<string, number>;
  appliedCoupon: string | null;
  discountPercent: number;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  isDashboardOpen: boolean;
  setIsDashboardOpen: (open: boolean) => void;
  isTrackerOpen: boolean;
  setIsTrackerOpen: (open: boolean) => void;
  isDesignStudioOpen: boolean;
  setIsDesignStudioOpen: (open: boolean) => void;
  isBusinessPortalOpen: boolean;
  setIsBusinessPortalOpen: (open: boolean) => void;
  isQrModalOpen: boolean;
  setIsQrModalOpen: (open: boolean) => void;
  quoteDraft: QuoteDraft | null;
  setQuoteDraft: (draft: QuoteDraft | null) => void;
  editorDraft: DesignEditorDraft | null;
  setEditorDraft: (draft: DesignEditorDraft | null) => void;
  activeSmartTool: SmartToolId;
  setActiveSmartTool: (tool: SmartToolId) => void;
  openSmartTool: (tool: SmartToolId) => void;
}

const LOCAL_APPROVALS_KEY = 'pxp_approvals_backup_v1';

const FALLBACK_PROOFS: DesignProofItem[] = [
  {
    id: 'prf-1',
    orderId: 'XP-8943',
    productName: '3D Acrylic Glow Sign Board',
    version: 1,
    date: '2026-10-05',
    dimensions: '8 x 3 ft',
    material: 'Cast Acrylic + Waterproof LED',
    amount: 4320,
    customerName: 'Amit Verma',
    designerNote: 'Check font kerning and gold border clearances for LED mounting.',
    status: 'Pending Review',
  },
  {
    id: 'prf-2',
    orderId: 'XP-8942',
    productName: 'Star Flex Banner (340 GSM)',
    version: 2,
    date: '2026-10-04',
    dimensions: '10 x 4 ft',
    material: 'Heavy Star Flex 340 GSM',
    amount: 720,
    customerName: 'Rahul Sharma',
    designerNote: 'Increased contact number font height by 18% per V1 feedback.',
    status: 'Approved',
  },
];

const PrintContext = createContext<PrintContextType | undefined>(undefined);

function normalizeProofStatus(
  status: DesignProofItem['status']
): 'Pending Review' | 'Approved' | 'Revision Requested' {
  if (status === 'Approved') return 'Approved';
  if (status === 'Changes Requested' || status === 'Revision Requested') {
    return 'Revision Requested';
  }
  return 'Pending Review';
}

export const PrintStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [orders, setOrders] = useState<OrderItem[]>([
    {
      id: 'ord-101',
      orderId: 'XP-8942',
      product: 'Star Flex Banner (340 GSM)',
      size: '10x4 ft',
      quantity: '2 Pcs',
      material: 'Star Flex 340 GSM',
      finishing: 'Metal Eyelets & Heat Hemming',
      amount: 720,
      status: 'Printing',
      date: '2026-10-04',
      customerName: 'Rahul Sharma',
      mobile: '9876543210',
      paymentStatus: 'Paid',
      readinessScore: 92,
    },
    {
      id: 'ord-102',
      orderId: 'XP-8943',
      product: '3D Acrylic Glow Sign Board',
      size: '8x3 ft',
      quantity: '1 Pcs',
      material: 'Acrylic + LED Waterproof',
      finishing: 'Aluminum Channel Framing',
      amount: 4320,
      status: 'Proof Ready',
      date: '2026-10-05',
      customerName: 'Amit Verma',
      mobile: '9123456780',
      paymentStatus: 'Pending',
      readinessScore: 95,
    },
  ]);

  const [designProofs, setDesignProofs] = useState<DesignProofItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_APPROVALS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore localStorage read errors
    }
    return FALLBACK_PROOFS;
  });

  const [approvalsLoading, setApprovalsLoading] = useState(false);
  const [approvalsError, setApprovalsError] = useState<string | null>(null);

  const [coupons] = useState<Record<string, number>>({
    WELCOME10: 10,
    PRINT5: 5,
    BULK10: 15,
  });

  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [discountPercent, setDiscountPercent] = useState<number>(0);

  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [isDesignStudioOpen, setIsDesignStudioOpen] = useState(false);
  const [isBusinessPortalOpen, setIsBusinessPortalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [quoteDraft, setQuoteDraft] = useState<QuoteDraft | null>(null);
  const [editorDraft, setEditorDraft] = useState<DesignEditorDraft | null>(null);
  const [activeSmartTool, setActiveSmartTool] = useState<SmartToolId>('ai-generator');

  const persistLocalMirror = (items: DesignProofItem[]) => {
    try {
      // Keep localStorage light by omitting oversized base64 images if quota is tight
      const compact = items.map((p) => ({
        ...p,
        previewDataUrl:
          p.previewDataUrl && p.previewDataUrl.length < 180000 ? p.previewDataUrl : undefined,
      }));
      localStorage.setItem(LOCAL_APPROVALS_KEY, JSON.stringify(compact));
    } catch {
      // ignore quota error
    }
  };

  const refreshApprovals = useCallback(async () => {
    setApprovalsLoading(true);
    setApprovalsError(null);
    try {
      const res = await fetch('/api/approvals');
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      if (Array.isArray(data.items)) {
        setDesignProofs(data.items);
        persistLocalMirror(data.items);
      }
    } catch {
      setApprovalsError('Using cached approval list; backend sync temporarily unavailable.');
    } finally {
      setApprovalsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshApprovals();
  }, [refreshApprovals]);

  const addOrder = (newOrder: Omit<OrderItem, 'id' | 'date'>) => {
    const item: OrderItem = {
      ...newOrder,
      id: `ord-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
    };
    setOrders((prev) => [item, ...prev]);
  };

  const updateOrderStatus = (id: string, status: OrderItem['status']) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
  };

  const updateProofStatus = async (
    id: string,
    status: DesignProofItem['status'],
    feedback?: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const normalized = normalizeProofStatus(status);
    try {
      const res = await fetch(`/api/approvals/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: normalized,
          revisionNote: feedback?.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data?.error || 'Unable to update approval status.' };
      }
      if (data.item) {
        setDesignProofs((prev) => {
          const next = prev.map((p) => (p.id === id ? data.item : p));
          persistLocalMirror(next);
          return next;
        });
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while saving approval status.' };
    }
  };

  const addDesignProof = async (
    proof: Omit<DesignProofItem, 'id' | 'date'> & { date?: string }
  ): Promise<{ ok: boolean; item?: DesignProofItem; error?: string }> => {
    const normalized = normalizeProofStatus(proof.status);
    try {
      const res = await fetch('/api/approvals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: proof.orderId,
          productName: proof.productName,
          version: proof.version,
          designerNote: proof.designerNote,
          dimensions: proof.dimensions,
          material: proof.material,
          amount: proof.amount,
          customerName: proof.customerName,
          previewDataUrl: proof.previewDataUrl,
          status: normalized,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data?.error || 'Unable to create approval record.' };
      }
      if (data.item) {
        setDesignProofs((prev) => {
          const next = [data.item, ...prev];
          persistLocalMirror(next);
          return next;
        });
      }
      return { ok: true, item: data.item };
    } catch {
      return { ok: false, error: 'Network error while creating approval record.' };
    }
  };

  const openSmartTool = (tool: SmartToolId) => {
    setActiveSmartTool(tool);
    if (tool === 'qr-studio') {
      setIsQrModalOpen(true);
      return;
    }

    const sectionMap: Record<SmartToolId, string> = {
      'ai-generator': 'design-studio',
      'design-editor': 'design-studio',
      'quote-pdf': 'instant-quote',
      'file-checker': 'inspect-files',
      approvals: 'design-approval',
      'ar-preview': 'ar-preview',
      'day-night': 'ar-preview',
      materials: 'materials',
      'qr-studio': 'design-studio',
    };

    if (tool === 'day-night' || tool === 'ar-preview') {
      window.dispatchEvent(new CustomEvent('pxp-switch-preview-mode', { detail: tool }));
    }

    const targetId = sectionMap[tool] || 'design-studio';
    setTimeout(() => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 40);
  };

  const applyCoupon = (code: string) => {
    const upper = code.toUpperCase().trim();
    if (coupons[upper] !== undefined) {
      setAppliedCoupon(upper);
      setDiscountPercent(coupons[upper]);
      return true;
    }
    return false;
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setDiscountPercent(0);
  };

  return (
    <PrintContext.Provider
      value={{
        orders,
        addOrder,
        updateOrderStatus,
        designProofs,
        approvalsLoading,
        approvalsError,
        refreshApprovals,
        updateProofStatus,
        addDesignProof,
        coupons,
        appliedCoupon,
        discountPercent,
        applyCoupon,
        removeCoupon,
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
        quoteDraft,
        setQuoteDraft,
        editorDraft,
        setEditorDraft,
        activeSmartTool,
        setActiveSmartTool,
        openSmartTool,
      }}
    >
      {children}
    </PrintContext.Provider>
  );
};

export const usePrintStore = () => {
  const context = useContext(PrintContext);
  if (!context) {
    throw new Error('usePrintStore must be used within a PrintStoreProvider');
  }
  return context;
};
