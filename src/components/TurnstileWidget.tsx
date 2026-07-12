"use client";

import React, { useEffect, useRef } from 'react';
import { toast } from 'sonner';

interface TurnstileWidgetProps {
  onVerify: (token: string | null) => void;
}

const TurnstileWidget: React.FC<TurnstileWidgetProps> = ({ onVerify }) => {
  const widgetRef = useRef<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;
    if (!siteKey) return;

    let isMounted = true;

    const renderWidget = () => {
      if (window.turnstile && containerRef.current && !widgetRef.current && isMounted) {
        try {
          widgetRef.current = window.turnstile.render(containerRef.current, {
            sitekey: siteKey,
            callback: (token: string) => onVerify(token),
            "error-callback": () => {
              onVerify(null);
              toast.error("Security check failed. Please refresh.");
            },
            "expired-callback": () => {
              onVerify(null);
              if (widgetRef.current) window.turnstile.reset(widgetRef.current);
            },
          });
        } catch (e) {
          console.error("Turnstile render error:", e);
        }
      }
    };

    // Check if turnstile is already loaded, otherwise wait for it
    if (window.turnstile) {
      renderWidget();
    } else {
      const interval = setInterval(() => {
        if (window.turnstile) {
          clearInterval(interval);
          renderWidget();
        }
      }, 500);
      return () => clearInterval(interval);
    }

    return () => {
      isMounted = false;
      if (widgetRef.current && window.turnstile) {
        window.turnstile.reset(widgetRef.current);
      }
    };
  }, [onVerify]);

  return (
    <div className="flex justify-center min-h-[65px]">
      <div ref={containerRef} id="turnstile-widget"></div>
    </div>
  );
};

export default React.memo(TurnstileWidget);