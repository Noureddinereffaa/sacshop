"use client";

import { useEffect } from "react";
import { useSettingsStore } from "@/store/settingsStore";
import { useCartStore } from "@/store/cartStore";

export default function SettingsProvider({ children, initialSettings }: { children: React.ReactNode; initialSettings?: any }) {
  const { setSettings } = useSettingsStore();
  const { setDiscountConfig, setCustomerStatus, setAppliedVipOffer } = useCartStore();
  // Initialize inside useEffect: updating a Zustand store during render
  // triggers React's "Cannot update a component while rendering a different
  // component" warning and can cause hydration issues.
  useEffect(() => {
    if (initialSettings) {
      const s = initialSettings;
      setSettings(
        s.branding,
        s.discounts,
        s.navigation,
        s.promobar,
        s.marketing,
        s.slider,
        s.partners,
        s.popup,
        s.largeOrderCta
      );
      setDiscountConfig({
        enabled: s.discounts.cartDiscountEnabled, 
        percentage: s.discounts.cartDiscountPercentage,
        discountType: s.discounts.newCustomerDiscountType || 'percentage',
        minItems: s.discounts.cartMinItems,
        advancedRules: s.discounts.advancedRules
      });
    } else {
      // If no initial settings (e.g. SSR fetch failed), at least unblock the UI
      useSettingsStore.setState({ isLoaded: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    async function checkVIP() {
      // Initial identity check if phone exists in sessionStorage
      const phone = sessionStorage.getItem("servseri_phone");
      if (phone) {
        try {
          const res = await fetch("/api/customer", {
            method: "POST",
            body: JSON.stringify({ phone }),
          });
          const data = await res.json();
          if (data.customer) {
            const status = (data.customer.total_orders || 0) === 0 ? 'new' : 'vip';
            setCustomerStatus(status, data.customer);
            if (status === 'vip' && data.vipOffers?.length > 0) {
              setAppliedVipOffer(data.vipOffers[0]);
            }
          }
        } catch (e) { console.error("Identity check failed:", e); }
      }
    }

    checkVIP();
  }, [setCustomerStatus, setAppliedVipOffer]);

  return <>{children}</>;
}
