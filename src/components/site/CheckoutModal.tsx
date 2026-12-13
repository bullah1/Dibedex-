import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import { CheckoutSection } from "@/components/site/Checkout";
import type { SiteSettings } from "@/lib/site";
import { closeCheckout, openCheckout, useCheckoutOpen } from "@/lib/checkout-modal";
import { setIncludeDibedex } from "@/lib/cart";

/**
 * Popup checkout. Any link to #order (or [data-checkout-open]) opens this
 * dialog instead of scrolling / navigating away.
 */
export function CheckoutModal({ settings }: { settings: SiteSettings }) {
  const open = useCheckoutOpen();

  // Intercept every "order" CTA on the page.
  useEffect(() => {
    const onClick = (ev: MouseEvent) => {
      if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey) return;
      const target = ev.target as HTMLElement | null;
      const el = target?.closest<HTMLElement>(
        'a[href="#order"], a[href$="/#order"], [data-checkout-open]',
      );
      if (!el) return;
      ev.preventDefault();
      // Every #order link on the site is a Dibedex call-to-action.
      if (!el.hasAttribute("data-cart-checkout")) setIncludeDibedex(true);
      openCheckout();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // Deep link support: /#order opens the popup.
  useEffect(() => {
    if (window.location.hash === "#order") {
      setIncludeDibedex(true);
      openCheckout();
    }
  }, []);

  // Lock background scroll + ESC to close.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCheckout();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Move keyboard focus into the dialog; give it back when closed.
  const panelRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const t = window.setTimeout(() => panelRef.current?.focus(), 30);
    return () => {
      window.clearTimeout(t);
      prevFocus?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-title"
    >
      <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px]" onClick={closeCheckout} />
      <div
        ref={panelRef}
        tabIndex={-1}
        className="relative z-10 flex max-h-[94dvh] w-full max-w-[520px] flex-col overflow-hidden rounded-t-[28px] shadow-2xl outline-none sm:max-h-[90vh] sm:rounded-[28px]"
        style={{
          backgroundColor: "#F5F5F7",
          animation: "checkout-pop .28s cubic-bezier(.16,1,.3,1)",
          fontFamily: "'Inter','Hind Siliguri','Noto Sans Bengali',system-ui,sans-serif",
        }}
      >
        {/* Grab handle (mobile sheet) */}
        <div
          className="mx-auto mt-2 h-1 w-10 rounded-full bg-black/15 sm:hidden"
          aria-hidden="true"
        />
        <div className="flex items-center justify-between px-5 pb-2 pt-2.5 sm:pt-4">
          <div>
            <h2
              id="checkout-title"
              className="text-[19px] font-semibold tracking-[-0.01em]"
              style={{ color: "#1D1D1F" }}
            >
              অর্ডার করুন
            </h2>
            <p className="text-[13px]" style={{ color: "#6E6E73" }}>
              ক্যাশ অন ডেলিভারি · সারা বাংলাদেশে
            </p>
          </div>
          <button
            type="button"
            onClick={closeCheckout}
            aria-label="বন্ধ করুন"
            className="grid h-10 w-10 place-items-center rounded-full bg-white text-[#1D1D1F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#0B6B4F]"
            style={{ border: "1px solid #E8E8ED" }}
          >
            <X className="h-[18px] w-[18px]" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <CheckoutSection settings={settings} embedded />
        </div>
      </div>
      <style>{`@keyframes checkout-pop{from{opacity:0;transform:translateY(24px) scale(.98)}to{opacity:1;transform:none}}@media (prefers-reduced-motion: reduce){[aria-labelledby=checkout-title]>div{animation:none!important}}`}</style>
    </div>
  );
}
