"use client";

import React from 'react';
import Layout from '@/components/Layout';
import Seo from '@/components/Seo';
import GiftCardSubmissionForm from '@/components/GiftCardSubmissionForm';
import SchemaMarkup from '@/components/SchemaMarkup';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Layers } from 'lucide-react';

const SellVouchers = () => {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.gcbazar.in/" },
      { "@type": "ListItem", "position": 2, "name": "Sell Vouchers", "item": "https://www.gcbazar.in/sell-vouchers" }
    ]
  };

  return (
    <Layout>
      <Seo
        title="Sell Your Gift Cards | Instant Cash Submission | GC Bazar"
        description="Submit your Amazon Pay, Flipkart, Myntra, and other gift cards for instant cash. Fast verification and secure payouts at GC Bazar."
        canonicalUrl="https://www.gcbazar.in/sell-vouchers"
      />
      <SchemaMarkup schema={breadcrumbSchema} />
      
      <div className="bg-slate-50 min-h-screen pb-12">
        {/* Bulk Sell Navigation Button - Top Right & Ultra Compact */}
        <div className="container mx-auto px-4 md:px-12 pt-4 md:pt-6 flex justify-end">
          <Link to="/bulk-sell">
            <Button
              variant="outline"
              size="sm"
              className="rounded-lg font-black text-[9px] uppercase tracking-widest h-7 px-2 bg-white shadow-sm border-slate-200 hover:bg-slate-50 transition-all gap-1.5"
            >
              <Layers className="h-3 w-3 text-primary" /> BULK SELL
              <span className="bg-orange-500 text-white text-[6px] px-1 py-0.5 rounded-full animate-pulse">NEW</span>
            </Button>
          </Link>
        </div>

        <GiftCardSubmissionForm />
      </div>
    </Layout>
  );
};

export default SellVouchers;