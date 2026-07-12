"use client";

import React from 'react';
import Layout from '@/components/Layout';
import Seo from '@/components/Seo';
import SchemaMarkup from '@/components/SchemaMarkup';
import BrandGiftCardDisplay from '@/components/BrandGiftCardDisplay';
import { Wallet, Repeat, Clock, ShieldCheck } from 'lucide-react';
import { allBrands } from '@/data/brandData';

const AmazonPayGiftCardPage: React.FC = () => {
  const brandName = "Amazon Pay";
  const brandInfo = allBrands.find(b => b.name === brandName);
  const cardImageSrc = "/images/amazon-pay-gift-card.png";

  const aboutText = "Convert your unused Amazon Pay gift cards into instant cash with GC Bazar. Perfect for those who prefer cash over Amazon Pay balance or have received multiple vouchers. Amazon Pay gift cards can be used for a wide range of services including bill payments, recharges, and shopping on Amazon.in. Now, you can easily turn them into liquid cash.";

  const howToSellText = [
    "Visit GC Bazar's 'Sell Vouchers' form on our homepage.",
    "Select 'Amazon Pay' as the brand and accurately enter your gift card details (code, PIN if applicable, value, expiry date).",
    "Submit the form. Our dedicated team will promptly verify your card's balance and validity.",
    "Once verified and approved, receive instant payment directly to your preferred UPI or Bank Account. It's that simple and fast!"
  ];

  const notesText = [
    "Your Amazon Pay voucher must be completely unused and unredeemed.",
    "It needs to have at least 30 days of validity remaining from the date you submit it.",
    "Please provide clear and readable images of your voucher if requested.",
    "Ensure all voucher details (code, PIN, value) are accurate and match the image to avoid delays.",
    "GC Bazar offers competitive and transparent rates for Amazon Pay gift cards."
  ];

  const featuresList = [
    { icon: <Wallet size={20} />, title: "Use for Payments & Shopping", description: "Amazon Pay gift cards are typically valid for purchases on Amazon.in, bill payments, recharges, and other Amazon Pay services." },
    { icon: <Repeat size={20} />, title: "Can be Used Multiple Times", description: "You can use your Amazon Pay gift card for multiple transactions until its full balance is utilized or it expires." },
    { icon: <ShieldCheck size={20} />, title: "Multiple Cards Can Be Clubbed", description: "Often, multiple Amazon Pay gift cards can be combined and used in a single transaction on Amazon.in, subject to their terms." },
    { icon: <Clock size={20} />, title: "Valid for 1 Year", description: "Most Amazon Pay gift cards come with a validity period of 1 year from the date of purchase or activation. Always check your specific card's expiry." }
  ];

  const brandSlug = "amazon-pay";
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
        title="Sell Amazon Pay Gift Card in India | Only 8% Deduction | GC Bazar"
        description="Sell your Amazon Pay gift card at the best price and receive instant UPI or bank transfer. Trusted buyers, secure process, and lowest commission in the market."
        keywords="sell amazon pay gift card, amazon pay gift card to cash, amazon pay voucher sell, sell amazon pay voucher, amazon pay gift card exchange, instant cash amazon pay, trusted gift card exchange India, GC Bazar amazon pay"
        canonicalUrl={pageUrl}
        ogTitle="Sell Amazon Pay Gift Card in India | Only 8% Deduction | GC Bazar"
        ogDescription="Sell your Amazon Pay gift card at the best price and receive instant UPI or bank transfer. Trusted buyers, secure process, and lowest commission in the market."
        ogUrl={pageUrl}
        ogImage={cardImageSrc}
        siteName="GC Bazar"
        twitterDescription="Sell your Amazon Pay gift card at the best price and receive instant UPI or bank transfer. Trusted buyers, secure process, and lowest commission in the market."
        twitterImage={cardImageSrc}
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

export default AmazonPayGiftCardPage;