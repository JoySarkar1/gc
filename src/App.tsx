import React, { lazy, Suspense } from "react";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SessionContextProvider } from "@/components/SessionContextProvider";
import LoadingSpinner from "./components/LoadingSpinner";
import { HelmetProvider } from 'react-helmet-async';
import AdminAuthGuard from "./components/AdminAuthGuard";
import UserAuthGuard from "./components/UserAuthGuard";
import ScrollToTop from "./components/ScrollToTop";
import ErrorBoundary from "./components/ErrorBoundary";

import Index from "./pages/Index";
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Terms = lazy(() => import("./pages/Terms"));
const Contact = lazy(() => import("./pages/Contact"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Blog = lazy(() => import("./pages/Blog"));
const Admin = lazy(() => import("./pages/Admin"));
const AmazonGiftCardSellBlog = lazy(() => import("./pages/AmazonGiftCardSellBlog"));
const GcUsers = lazy(() => import("./pages/GcUsers"));
const GcBazarVsCrafinBlog = lazy(() => import("./pages/GcBazarVsCrafinBlog"));
const RefundPolicy = lazy(() => import("./pages/RefundPolicy"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const TopTipsToAvoidScamsBlog = lazy(() => import("./pages/TopTipsToAvoidScamsBlog"));
const HowToCheckAmazonPayGiftCardBalanceBlog = lazy(() => import("./pages/HowToCheckAmazonPayGiftCardBalanceBlog"));
const CorporateGiftCardsBlog = lazy(() => import("./pages/CorporateGiftCardsBlog"));
const BestWayToSellFlipkartGiftCardsBlog = lazy(() => import("./pages/BestWayToSellFlipkartGiftCardsBlog"));
const BestWayToRedeemFlipkartSuperCoinsBlog = lazy(() => import("./pages/BestWayToRedeemFlipkartSuperCoinsBlog"));
const NykaaGiftCardPage = lazy(() => import("./pages/NykaaGiftCardPage"));
const FlipkartGiftCardPage = lazy(() => import("./pages/FlipkartGiftCardPage"));
const MyntraGiftCardPage = lazy(() => import("./pages/MyntraGiftCardPage"));
const AmazonShoppingGiftCardPage = lazy(() => import("./pages/AmazonShoppingGiftCardPage"));
const JioMartGiftCardPage = lazy(() => import("./pages/JioMartGiftCardPage"));
const AmazonPayGiftCardPage = lazy(() => import("./pages/AmazonPayGiftCardPage"));
const AjioGiftCardPage = lazy(() => import("./pages/AjioGiftCardPage"));
const BPCLGiftCardPage = lazy(() => import("./pages/BPCLGiftCardPage"));
const HPPetroGiftCardPage = lazy(() => import("./pages/HPPetroGiftCardPage"));
const ApolloPharmacyGiftCardPage = lazy(() => import("./pages/ApolloPharmacyGiftCardPage"));
const IsGcBazarRealOrFakeBlog = lazy(() => import("./pages/IsGcBazarRealOrFakeBlog"));
const DigitalVsPhysicalGiftCardsBlog = lazy(() => import("./pages/DigitalVsPhysicalGiftCardsBlog"));
const DetailedStatistics = lazy(() => import("./pages/DetailedStatistics"));
const FlipkartGiftCardToCashBlog = lazy(() => import("./pages/FlipkartGiftCardToCashBlog"));
const SoldVouchers = lazy(() => import("./pages/SoldVouchers"));
const AmazonVoucherComparisonBlog = lazy(() => import("./pages/AmazonVoucherComparisonBlog"));
const StanAppGiftCardBlog = lazy(() => import("./pages/StanAppGiftCardBlog")); 
const VoucherSubmissions = lazy(() => import("./pages/VoucherSubmissions"));
const SellVouchers = lazy(() => import("./pages/SellVouchers"));
const BulkSell = lazy(() => import("./pages/BulkSell"));

// New User Auth Pages
const UserLogin = lazy(() => import("./pages/UserLogin"));
const UserSignup = lazy(() => import("./pages/UserSignup"));
const UserAuthCallback = lazy(() => import("./pages/UserAuthCallback"));
const UserProfile = lazy(() => import("./pages/UserProfile"));
const AdminAuthCallback = lazy(() => import("./pages/AdminAuthCallback"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));

// Admin Batch Pages
const AdminBatches = lazy(() => import("./pages/AdminBatches"));
const AdminBatchDetails = lazy(() => import("./pages/AdminBatchDetails"));

// Delete Account Page
const DeleteAccount = lazy(() => import("./pages/DeleteAccount"));

const App = () => (
  <Suspense fallback={<LoadingSpinner />}>
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/sell-vouchers" element={<SellVouchers />} />
      <Route path="/bulk-sell" element={<BulkSell />} />

      {/* Admin Routes */}
      <Route path="/admin" element={<Admin />} />
      <Route path="/auth/admin-callback" element={<AdminAuthCallback />} />
      <Route
        path="/admin/dashboard"
        element={
          <AdminAuthGuard>
            <Dashboard />
          </AdminAuthGuard>
        }
      />
      <Route
        path="/admin/dashboard/gc-users"
        element={
          <AdminAuthGuard>
            <GcUsers />
          </AdminAuthGuard>
        }
      />
      <Route
        path="/admin/dashboard/detailed-stats"
        element={
          <AdminAuthGuard>
            <DetailedStatistics />
          </AdminAuthGuard>
        }
      />
      <Route
        path="/admin/dashboard/sold-vouchers"
        element={
          <AdminAuthGuard>
            <SoldVouchers />
          </AdminAuthGuard>
        }
      />
      <Route
        path="/admin/dashboard/submissions"
        element={
          <AdminAuthGuard>
            <VoucherSubmissions />
          </AdminAuthGuard>
        }
      />
      <Route
        path="/admin/dashboard/batches"
        element={
          <AdminAuthGuard>
            <AdminBatches />
          </AdminAuthGuard>
        }
      />
      <Route
        path="/admin/dashboard/batches/:id"
        element={
          <AdminAuthGuard>
            <AdminBatchDetails />
          </AdminAuthGuard>
        }
      />

      {/* User Routes */}
      <Route path="/login" element={<UserLogin />} />
      <Route path="/signup" element={<UserSignup />} />
      <Route path="/auth/user-callback" element={<UserAuthCallback />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route
        path="/profile"
        element={
          <UserAuthGuard>
            <UserProfile />
          </UserAuthGuard>
        }
      />

      {/* Public Routes */}
      <Route path="/terms" element={<Terms />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/amazon-gift-card-sell" element={<AmazonGiftCardSellBlog />} />
      <Route path="/gc-bazar-vs-crafin" element={<GcBazarVsCrafinBlog />} />
      <Route path="/refund-policy" element={<RefundPolicy />} />
      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      <Route path="/top-tips-to-avoid-scams" element={<TopTipsToAvoidScamsBlog />} />
      <Route path="/how-to-check-amazon-pay-gift-card-balance" element={<HowToCheckAmazonPayGiftCardBalanceBlog />} />
      <Route path="/corporate-gift-cards-to-cash" element={<CorporateGiftCardsBlog />} />
      <Route path="/best-way-to-sell-flipkart-gift-cards" element={<BestWayToSellFlipkartGiftCardsBlog />} />
      <Route path="/best-way-to-redeem-flipkart-supercoins" element={<BestWayToRedeemFlipkartSuperCoinsBlog />} />
      <Route path="/is-gc-bazar-real-or-fake" element={<IsGcBazarRealOrFakeBlog />} />
      <Route path="/digital-vs-physical-gift-cards" element={<DigitalVsPhysicalGiftCardsBlog />} />
      <Route path="/flipkart-gift-card-to-cash" element={<FlipkartGiftCardToCashBlog />} />
      <Route path="/amazon-pay-vs-amazon-shopping-vs-prime" element={<AmazonVoucherComparisonBlog />} />
      <Route path="/stan-app-gift-card-sell" element={<StanAppGiftCardBlog />} /> 
      <Route path="/brand/nykaa" element={<NykaaGiftCardPage />} />
      <Route path="/brand/flipkart" element={<FlipkartGiftCardPage />} />
      <Route path="/brand/myntra" element={<MyntraGiftCardPage />} />
      <Route path="/brand/amazon-shopping" element={<AmazonShoppingGiftCardPage />} />
      <Route path="/brand/jiomart" element={<JioMartGiftCardPage />} />
      <Route path="/brand/amazon-pay" element={<AmazonPayGiftCardPage />} />
      <Route path="/brand/ajio" element={<AjioGiftCardPage />} />
      <Route path="/brand/bpcl" element={<BPCLGiftCardPage />} />
      <Route path="/brand/hp-petro" element={<HPPetroGiftCardPage />} />
      <Route path="/brand/apollo-pharmacy" element={<ApolloPharmacyGiftCardPage />} />
      <Route path="/delete-account" element={<DeleteAccount />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </Suspense>
);

export default App;