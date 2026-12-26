"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { PriceUnit } from "@/lib/types";

export interface InquiryCartItem {
  refType: "menu" | "package";
  refId: string;
  name: string;
  slug: string;
  imagePath: string;
  unitPrice: number | null;
  priceUnit: PriceUnit;
  minQty: number;
  qty: number;
}

interface InquiryContextValue {
  items: InquiryCartItem[];
  totalLineCount: number;
  hydrated: boolean;
  toastMessage: string | null;
  addItem: (item: Omit<InquiryCartItem, "qty">, qty?: number, options?: { replaceQty?: boolean }) => void;
  updateQty: (refType: "menu" | "package", refId: string, qty: number) => void;
  removeItem: (refType: "menu" | "package", refId: string) => void;
  clearItems: () => void;
  showToast: (msg: string) => void;
}

const STORAGE_KEY = "aku_catering_inquiry_cart_v1";

const InquiryContext = createContext<InquiryContextValue | null>(null);

export function InquiryProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<InquiryCartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as InquiryCartItem[];
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // Ignore corrupt storage
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore quota errors
    }
  }, [items, hydrated]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const addItem = useCallback(
    (
      item: Omit<InquiryCartItem, "qty">,
      qty?: number,
      options?: { replaceQty?: boolean }
    ) => {
      const targetQty = Math.max(1, qty ?? item.minQty);
      setItems((prev) => {
        const idx = prev.findIndex(
          (p) => p.refType === item.refType && p.refId === item.refId
        );
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            qty: options?.replaceQty
              ? targetQty
              : Math.max(item.minQty, updated[idx].qty + Math.max(item.minQty, targetQty)),
            unitPrice: item.unitPrice,
            name: item.name,
            minQty: item.minQty,
          };
          return updated;
        }
        return [...prev, { ...item, qty: options?.replaceQty ? targetQty : Math.max(item.minQty, targetQty) }];
      });
      if (!options?.replaceQty) {
        showToast(`"${item.name}" ditambahkan ke Inquiry Builder.`);
      }
    },
    [showToast]
  );

  const updateQty = useCallback(
    (refType: "menu" | "package", refId: string, qty: number) => {
      setItems((prev) =>
        prev.map((item) => {
          if (item.refType === refType && item.refId === refId) {
            return { ...item, qty: Math.max(1, Math.floor(qty)) };
          }
          return item;
        })
      );
    },
    []
  );

  const removeItem = useCallback((refType: "menu" | "package", refId: string) => {
    setItems((prev) =>
      prev.filter((item) => !(item.refType === refType && item.refId === refId))
    );
  }, []);

  const clearItems = useCallback(() => {
    setItems([]);
  }, []);

  const value = useMemo<InquiryContextValue>(
    () => ({
      items,
      totalLineCount: items.length,
      hydrated,
      toastMessage,
      addItem,
      updateQty,
      removeItem,
      clearItems,
      showToast,
    }),
    [items, hydrated, toastMessage, addItem, updateQty, removeItem, clearItems, showToast]
  );

  return (
    <InquiryContext.Provider value={value}>
      {children}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 right-5 z-50 max-w-sm border border-[#C4A477] bg-[#242321] px-5 py-3.5 text-sm text-[#F6F1E9] shadow-xl"
        >
          {toastMessage}
        </div>
      )}
    </InquiryContext.Provider>
  );
}

export function useInquiryCart(): InquiryContextValue {
  const ctx = useContext(InquiryContext);
  if (!ctx) {
    throw new Error("useInquiryCart must be used within InquiryProvider");
  }
  return ctx;
}
