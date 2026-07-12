"use client";

import React from 'react';
import Layout from '@/components/Layout';
import Seo from '@/components/Seo';
import SchemaMarkup from '@/components/SchemaMarkup';
import BrandGiftCardDisplay from '@/components/BrandGiftCardDisplay';
import { Fuel, Repeat, Clock, ShieldCheck } from 'lucide-react';
import { allBrands } from '@/data/brandData';

const HPPetroGiftCardPage: React.FC = () => {
  const brandName = "HP Petro Paycode";
  const brandInfo = allBrands.find(b => b.name === brandName);
  const cardImageSrc = "/images/hp-petro-logo.webp";

  const aboutText = "Convert your unused HP Petro (Hindustan Petroleum) Paycode vouchers into instant cash with GC Bazar. Whether you've received fuel codes as a corporate reward or through loyalty programs and prefer cash for other needs, we provide a secure way to liquidate them. HP Paycodes are widely accepted for fuel and lubricants at HPCL petrol pumps across India.";

  const howToSellText = [
    "Visit GC Bazar's 'Sell Vouchers' form on our homepage.",
    "Select 'HP Petro Paycode' as the brand and accurately enter your voucher details (code, value, expiry date).",
    "Submit the form. Our team will verify the paycode's validity and balance.",
    "Once verified, receive instant payment directly to your UPI or Bank Account."
  ];

  const notesText = [
    "The HP Petro Paycode must be completely unused and unredeemed.",
    "It should have at least 30 days of validity remaining.",
    "Ensure the paycode is entered correctly to avoid processing delays.",
    "GC Bazar offers a transparent 25% charge for HP Petro Paycode liquidations."
  ];

  const featuresList = [
    { icon: <Fuel size={20} />, title: "Fuel & Lubricants", description: "Valid for purchasing petrol, diesel, and lubricants at authorized HPCL outlets." },
    { icon: <Repeat size={20} />, title: "Digital Convenience", description: "HP Paycodes are delivered as secure digital codes, making them easy to share and sell." },
    { icon: <ShieldCheck size={20} />, title: "Secure Transactions", description: "Our manual verification process ensures your codes are handled safely and payments are secure." },
    { icon: <Clock size={20} />, title: "Standard Validity", description: "HP Paycodes typically come with a 6 to 12-month validity period. Always check your specific code for details." }
  ];

  const brandSlug = "hp-petro";
  const pageUrl = `https://www.gcbazar.in/brand/${brandSlug}`;

  const chargePercentage = (brandInfo?.chargePercentage || 0) * 100;
  const oldChargePercentage = brandInfo?.oldChargePercentage ? brandInfo.oldChargePercentage * 100 : undefined;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://www.gcbazar.in/" },
      { "@type": "ListItem", "position": 2, "name": "Sell Gift Cards", "item": "https://www.gcbazar.in/#gift-card-form" },
      { "@type": "ListItem", "position": 3, "name": brandName, "item": pageUrl }
    ]
  };

  return (
    <Layout>
      <Seo
        title={`Sell ${brandName} for Cash | Instant Payout | GC Bazar`}
        description={`Convert your ${brandName} (Hindustan Petroleum) fuel vouchers to cash instantly at GC Bazar. Secure verification and fast payment via UPI or bank transfer.`}
        keywords="sell hp petro paycode, hp petro to cash, hpcl gift card sell, instant cash for hp paycodes, trusted gift card buyer india"
        canonicalUrl={pageUrl}
        ogTitle={`Sell ${brandName} for Cash | Instant Payout | GC Bazar`}
        ogDescription={`Convert your ${brandName} fuel vouchers to cash instantly at GC Bazar. Secure verification and fast payment via UPI or bank transfer.`}
        ogUrl={pageUrl}
        ogImage={cardImageSrc}
        siteName="GC Bazar"
      />
      <SchemaMarkup schema={breadcrumbSchema} />
      <BrandGiftCardDisplay
        brandName={brandName}
        cardImageSrc={cardImageSrc}
        aboutText={aboutText}
        howToSellText={howToSellText}
        notesText={notesText}
        featuresList={featuresList}
        chargePercentage={chargePercentage}
        oldChargePercentage={oldChargePercentage}
      />
    </Layout>
  );
};

export default HPPetroGiftCardPage;