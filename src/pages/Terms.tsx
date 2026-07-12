import React from 'react';
import Layout from '@/components/Layout';
import TermsAndConditions from '@/components/TermsAndConditions';
import Seo from '@/components/Seo'; // Import Seo component
import SchemaMarkup from '@/components/SchemaMarkup';

const Terms = () => {
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://www.gcbazar.in/"
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Terms & Conditions",
        "item": "https://www.gcbazar.in/terms"
      }
    ]
  };

  return (
    <Layout>
      <Seo
        title="GC BAZAR Terms & Conditions | Gift Card Selling Policy"
        description="Understand GC BAZAR's terms for selling gift cards: voucher requirements, pricing, verification, payment methods, and prohibited activities. Your guide to safe transactions."
        canonicalUrl="https://www.gcbazar.in/terms" // Updated canonicalUrl
      />
      <SchemaMarkup schema={breadcrumbSchema} /> {/* Added Breadcrumb Schema */}
      <TermsAndConditions />
    </Layout>
  );
};

export default Terms;