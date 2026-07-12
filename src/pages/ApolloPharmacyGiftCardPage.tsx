"use client";

import React from 'react';
import Layout from '@/components/Layout';
import Seo from '@/components/Seo';
import SchemaMarkup from '@/components/SchemaMarkup';
import BrandGiftCardDisplay from '@/components/BrandGiftCardDisplay';
import { PlusSquare, Repeat, Clock, ShieldCheck } from 'lucide-react';
import { allBrands } from '@/data/brandData';

const ApolloPharmacyGiftCardPage: React.FC = () => {
  const brandName = "Apollo Pharmacy";
  const brandInfo = allBrands.find(b => b.name === brandName);
  const cardImageSrc = "/images/apollo-pharmacy-logo.webp";

  const aboutText = "Convert your unused Apollo Pharmacy gift cards into instant cash with GC Bazar. Apollo Pharmacy is India's largest pharmacy network, offering a wide range of medicines, health products, and wellness essentials. If you've received an Apollo voucher but prefer cash for other needs, we provide a secure and fast way to liquidate it.";

  const howToSellText = [
    "Visit GC Bazar's 'Sell Vouchers' form on our homepage.",
    "Select 'Apollo Pharmacy' as the brand and accurately enter your voucher details (code, PIN, value, expiry date).",
    "Submit the form. Our team will verify the voucher's validity and balance.",
    "Once verified, receive instant payment directly to your UPI or Bank Account."
  ];

  const notesText = [
    "The Apollo Pharmacy voucher must be completely unused and unredeemed.",
    "It should have at least 30 days of validity remaining.",
    "Ensure the voucher code and PIN are entered correctly to avoid processing delays.",
    "GC Bazar offers a transparent 35% charge for Apollo Pharmacy voucher liquidations."
  ];

  const featuresList = [
    { icon: <PlusSquare size={20} />, title: "Health & Wellness", description: "Valid for purchasing medicines, health supplements, and personal care products at Apollo Pharmacy." },
    { icon: <Repeat size={20} />, title: "Partial Redemption", description: "Most Apollo vouchers allow multiple uses until the balance is exhausted, depending on the specific card terms." },
    { icon: <ShieldCheck size={20} />, title: "Secure Digital Codes", description: "Apollo vouchers are typically delivered as secure digital codes via SMS or Email." },
    { icon: <Clock size={20} />, title: "Standard Validity", description: "Apollo Pharmacy vouchers usually come with a 6 to 12-month validity period. Always check your specific voucher for details." }
  ];

  const brandSlug = "apollo-pharmacy";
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
        title={`Sell ${brandName} Gift Card for Cash | Instant Payout | GC Bazar`}
        description={`Convert your ${brandName} gift cards to cash instantly at GC Bazar. Secure verification and fast payment via UPI or bank transfer.`}
        keywords="sell apollo pharmacy gift card, apollo pharmacy voucher to cash, apollo pharmacy gift card sell, instant cash for apollo vouchers, trusted gift card buyer india"
        canonicalUrl={pageUrl}
        ogTitle={`Sell ${brandName} Gift Card for Cash | Instant Payout | GC Bazar`}
        ogDescription={`Convert your ${brandName} gift cards to cash instantly at GC Bazar. Secure verification and fast payment via UPI or bank transfer.`}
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

export default ApolloPharmacyGiftCardPage;