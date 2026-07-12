"use client";

import React from 'react';
import Layout from '@/components/Layout';
import Seo from '@/components/Seo';
import SchemaMarkup from '@/components/SchemaMarkup';
import BrandGiftCardDisplay from '@/components/BrandGiftCardDisplay';
import { ShoppingBag, Repeat, Clock, ShieldCheck } from 'lucide-react';
import { allBrands } from '@/data/brandData';

const JioMartGiftCardPage: React.FC = () => {
  const brandName = "JioMart";
  const brandInfo = allBrands.find(b => b.name === brandName);
  const cardImageSrc = "/images/jiomart-gift-card.png";

  const aboutText = "Convert your unused JioMart gift cards into instant cash with GC Bazar. Perfect for those who prefer cash over shopping for groceries and essentials or have received multiple vouchers. JioMart gift cards offer a wide range of products across various categories, making them a popular choice for gifting. Now, you can easily turn them into liquid cash.";

  const howToSellText = [
    "Visit GC Bazar's 'Sell Vouchers' form on our homepage.",
    "Select 'JioMart' as the brand and accurately enter your gift card details (code, PIN if applicable, value, expiry date).",
    "Submit the form. Our dedicated team will promptly verify your card's balance and validity.",
    "Once verified and approved, receive instant payment directly to your preferred UPI or Bank Account. It's that simple and fast!"
  ];

  const notesText = [
    "Your JioMart voucher must be completely unused and unredeemed.",
    "It needs to have at least 30 days of validity remaining from the date you submit it.",
    "Please provide clear and readable images of your voucher if requested.",
    "Ensure all voucher details (code, PIN, value) are accurate and match the image to avoid delays.",
    "GC Bazar offers competitive and transparent rates for JioMart gift cards."
  ];

  const featuresList = [
    { icon: <ShoppingBag size={20} />, title: "Use Online", description: "JioMart gift cards are typically valid for purchases on the JioMart app and website." },
    { icon: <Repeat size={20} />, title: "Can be Used Once", description: "JioMart gift cards are generally for single-use only. The full balance must be utilized in one transaction." },
    { icon: <ShieldCheck size={20} />, title: "Multiple Cards Can Be Clubbed", description: "Often, multiple JioMart gift cards can be combined and used in a single purchase on the JioMart platform, subject to their terms." },
    { icon: <Clock size={20} />, title: "Valid for 1 Year", description: "Most JioMart gift cards come with a validity period of 1 year from the date of purchase or activation. Always check your specific card's expiry." }
  ];

  const brandSlug = "jiomart";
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
        title="Sell JioMart Gift Card | Best Price Guaranteed | GC Bazar"
        description="Get instant cash for your JioMart gift card at GC Bazar. Enjoy secure transactions, quick verification, and the best resale value in India."
        keywords="sell jiomart gift card, jiomart gift card to cash, jiomart voucher sell, sell jiomart voucher, jiomart gift card exchange, instant cash jiomart, trusted gift card exchange India, GC Bazar jiomart"
        canonicalUrl={pageUrl}
        ogTitle="Sell JioMart Gift Card | Best Price Guaranteed | GC Bazar"
        ogDescription="Get instant cash for your JioMart gift card at GC Bazar. Enjoy secure transactions, quick verification, and the best resale value in India."
        ogUrl={pageUrl}
        ogImage={cardImageSrc}
        siteName="GC Bazar"
        twitterDescription="Get instant cash for your JioMart gift card at GC Bazar. Enjoy secure transactions, quick verification, and the best resale value in India."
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

export default JioMartGiftCardPage;