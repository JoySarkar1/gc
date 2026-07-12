import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./globals.css";
import { SessionContextProvider } from "./components/SessionContextProvider";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { HelmetProvider } from 'react-helmet-async';
import ScrollToTop from "./components/ScrollToTop";
import ErrorBoundary from "./components/ErrorBoundary";

// Register Service Worker for PWA
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(err => {
      console.error("Service Worker registration failed:", err);
    });
  });
}

// Declare window.turnstile globally for TypeScript
declare global {
  interface Window {
    turnstile: {
      render: (element: string | HTMLElement, options: {
        sitekey: string;
        callback: (token: string) => void;
        "error-callback"?: (code?: string) => void;
        "expired-callback"?: () => void;
        "timeout-callback"?: () => void;
      }) => string;
      reset: (widgetId?: string) => void;
      getResponse: (widgetId?: string) => string | undefined;
    };
  }
}

const queryClient = new QueryClient();
const helmetContext = {};

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Sonner />
        <SessionContextProvider>
          <HelmetProvider context={helmetContext}>
            <BrowserRouter future={{ v7_relativeSplatPath: true }}>
              <ScrollToTop>
                <ErrorBoundary>
                  <App />
                </ErrorBoundary>
              </ScrollToTop>
            </BrowserRouter>
          </HelmetProvider>
        </SessionContextProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </React.StrictMode>
);