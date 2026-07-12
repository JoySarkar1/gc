"use client";

import React from 'react';
import Layout from '@/components/Layout';
import Seo from '@/components/Seo';
import SchemaMarkup from '@/components/SchemaMarkup';
import BrandGiftCardDisplay from '@/components/BrandGiftCardDisplay';
import { Fuel, Repeat, Clock, ShieldCheck } from 'lucide-react';
import { allBrands } from '@/data/brandData';

const BPCLGiftCardPage: React.FC = () => {
  const brandName = "BPCL";
  const brandInfo = allBrands.find(b => b.name === brandName);
  const cardImageSrc = "/images/bpcl-logo.webp";

  const aboutText = "Convert your unused BPCL (Bharat Petroleum) fuel vouchers into instant cash with GC Bazar. Whether you've received fuel cards as a corporate gift or through rewards programs and prefer cash for other expenses, we provide a secure way to liquidate them. BPCL vouchers are widely used for fuel and lubricants at Bharat Petroleum pumps across India.";

  const howToSellText = [
    "Visit GC Bazar's 'Sell Vouchers' form on our homepage.",
    "Select 'BPCL' as the brand and accurately enter your voucher details (code, PIN, value, expiry date).",
    "Submit the form. Our team will verify the voucher's validity and balance.",
    "Once verified, receive instant payment directly to your UPI or Bank Account."
  ];

  const notesText = [
    "The BPCL voucher must be completely unused and unredeemed.",
    "It should have at least 30 days of validity remaining.",
    "Ensure the voucher code and PIN are entered correctly to avoid processing delays.",
    "GC Bazar offers a transparent 25% charge for BPCL voucher liquidations."
  ];

  const featuresList = [
    { icon: <Fuel size={20} />, title: "Fuel & Lubricants", description: "Valid for purchasing petrol, diesel, and lubricants at authorized BPCL outlets." },
    { icon: <Repeat size={20} />, title: "Partial Redemption", description: "Depending on the specific voucher type, some BPCL cards allow multiple uses until the balance is exhausted." },
    { icon: <ShieldCheck size={20} />, title: "Secure Digital Codes", description: "Most BPCL vouchers are delivered as secure digital codes via SMS or Email." },
    { icon: <Clock size={20} />, title: "Standard Validity", description: "BPCL vouchers typically come with a 6 to 12-month validity period. Always check your specific voucher for details." }
  ];

  const brandSlug = "bpcl";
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
        title={`Sell ${brandName} Fuel Voucher for Cash | Instant Payout | GC Bazar`}
        description={`Convert your ${brandName} (Bharat Petroleum) fuel vouchers to cash instantly at GC Bazar. Secure verification and fast payment via UPI or bank transfer.`}
        keywords="sell bpcl voucher, bpcl fuel card to cash, bharat petroleum gift card sell, instant cash for bpcl vouchers, trusted gift card buyer india"
        canonicalUrl={pageUrl}
        ogTitle={`Sell ${brandName} Fuel Voucher for Cash | Instant Payout | GC Bazar`}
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

export default BPCLGiftCardPage;