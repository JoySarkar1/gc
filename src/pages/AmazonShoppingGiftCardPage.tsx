"use client";

import React from 'react';
import Layout from '@/components/Layout';
import Seo from '@/components/Seo';
import SchemaMarkup from '@/components/SchemaMarkup';
import BrandGiftCardDisplay from '@/components/BrandGiftCardDisplay';
import { ShoppingBag, Repeat, Clock, ShieldCheck } from 'lucide-react';
import { allBrands } from '@/data/brandData';

const AmazonShoppingGiftCardPage: React.FC = () => {
  const brandName = "Amazon Shopping";
  const brandInfo = allBrands.find(b => b.name === brandName);
  const cardImageSrc = "/images/amazon-shopping-gift-card.png";

  const aboutText = "Convert your unused Amazon Shopping gift cards into instant cash with GC Bazar. Perfect for those who prefer cash over shopping on Amazon or have received multiple vouchers. Amazon Shopping gift cards can be used for a vast selection of products across various categories on Amazon.in. Now, you can easily turn them into liquid cash.";

  const howToSellText = [
    "Visit GC Bazar's 'Sell Vouchers' form on our homepage.",
    "Select 'Amazon Shopping' as the brand and accurately enter your gift card details (code, PIN if applicable, value, expiry date).",
    "Submit the form. Our dedicated team will promptly verify your card's balance and validity.",
    "Once verified and approved, receive instant payment directly to your preferred UPI or Bank Account. It's that simple and fast!"
  ];

  const notesText = [
    "Your Amazon Shopping voucher must be completely unused and unredeemed.",
    "It needs to have at least 30 days of validity remaining from the date you submit it.",
    "Please provide clear and readable images of your voucher if requested.",
    "Ensure all voucher details (code, PIN, value) are accurate and match the image to avoid delays.",
    "GC Bazar offers competitive and transparent rates for Amazon Shopping gift cards."
  ];

  const featuresList = [
    { icon: <ShoppingBag size={20} />, title: "Use Online", description: "Amazon Shopping gift cards are typically valid for purchases on the Amazon.in website and app." },
    { icon: <Repeat size={20} />, title: "Can be Used Multiple Times", description: "You can use your Amazon Shopping gift card for multiple transactions until its full balance is utilized or it expires." },
    { icon: <ShieldCheck size={20} />, title: "Multiple Cards Can Be Clubbed", description: "Often, multiple Amazon Shopping gift cards can be combined and used in a single purchase on Amazon.in, subject to their terms." },
    { icon: <Clock size={20} />, title: "Valid for 1 Year", description: "Most Amazon Shopping gift cards come with a validity period of 1 year from the date of purchase or activation. Always check your specific card's expiry." }
  ];

  const brandSlug = "amazon-shopping";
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
        title="Sell Amazon Shopping Gift Card | Instant Cash Transfer | GC Bazar"
        description="Convert your Amazon Shopping (Amazon.in) gift card into cash instantly. GC Bazar offers the best rates and fast, trusted UPI/bank payments."
        keywords="sell amazon shopping gift card, amazon shopping gift card to cash, amazon shopping voucher sell, sell amazon shopping voucher, amazon shopping gift card exchange, instant cash amazon shopping, trusted gift card exchange India, GC Bazar amazon shopping"
        canonicalUrl={pageUrl}
        ogTitle="Sell Amazon Shopping Gift Card | Instant Cash Transfer | GC Bazar"
        ogDescription="Convert your Amazon Shopping (Amazon.in) gift card into cash instantly. GC Bazar offers the best rates and fast, trusted UPI/bank payments."
        ogUrl={pageUrl}
        ogImage={cardImageSrc}
        siteName="GC Bazar"
        twitterDescription="Convert your Amazon Shopping (Amazon.in) gift card into cash instantly. GC Bazar offers the best rates and fast, trusted UPI/bank payments."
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

export default AmazonShoppingGiftCardPage;