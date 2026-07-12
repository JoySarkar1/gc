"use client";

import React from 'react';
import Layout from '@/components/Layout';
import Seo from '@/components/Seo';
import BulkGiftCardForm from '@/components/BulkGiftCardForm';
import SchemaMarkup from '@/components/SchemaMarkup';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

const BulkSell = () => {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.gcbazar.in/" },
      { "@type": "ListItem", "position": 2, "name": "Sell Vouchers", "item": "https://www.gcbazar.in/sell-vouchers" },
      { "@type": "ListItem", "position": 3, "name": "Bulk Sell", "item": "https://www.gcbazar.in/bulk-sell" }
    ]
  };

  return (
    <Layout>
      <Seo
        title="Bulk Sell Gift Cards | Batch Submission | GC Bazar"
        description="Submit multiple gift cards at once for instant cash. Fast verification and secure batch payouts at GC Bazar."
        canonicalUrl="https://www.gcbazar.in/bulk-sell"
      />
      <SchemaMarkup schema={breadcrumbSchema} />
      
      <div className="bg-slate-50 min-h-screen pb-12">
        {/* Navigation Header - Top Right & Ultra Compact */}
        <div className="container mx-auto px-4 md:px-12 pt-4 md:pt-6 flex justify-end">
          <Link to="/sell-vouchers">
            <Button
              variant="outline"
              size="sm"
              className="rounded-lg font-black text-[9px] uppercase tracking-widest h-7 px-2 bg-white shadow-sm border-slate-200 hover:bg-slate-50 transition-all gap-1.5"
            >
              <ArrowLeft className="h-3 w-3" /> Single Mode
            </Button>
          </Link>
        </div>

        <BulkGiftCardForm />
      </div>
    </Layout>
  );
};

export default BulkSell;