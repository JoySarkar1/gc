"use client";

import React from 'react';
import Layout from '@/components/Layout';
import Seo from '@/components/Seo';
import SchemaMarkup from '@/components/SchemaMarkup';
import BrandGiftCardDisplay from '@/components/BrandGiftCardDisplay';
import { ShoppingBag, Repeat, Clock, ShieldCheck } from 'lucide-react';
import { allBrands } from '@/data/brandData';

const MyntraGiftCardPage: React.FC = () => {
  const brandName = "Myntra";
  const brandInfo = allBrands.find(b => b.name === brandName);
  const cardImageSrc = "/images/myntra-gift-card.webp";

  const aboutText = "Convert your unused Myntra gift cards into instant cash with GC Bazar. Perfect for those who prefer cash over shopping for fashion or have received multiple vouchers. Myntra gift cards offer a vast selection of fashion, beauty, and lifestyle products, making them a popular choice for gifting. Now, you can easily turn them into liquid cash.";

  const howToSellText = [
    "Visit GC Bazar's 'Sell Vouchers' form on our homepage.",
    "Select 'Myntra' as the brand and accurately enter your gift card details (code, PIN if applicable, value, expiry date).",
    "Submit the form. Our dedicated team will promptly verify your card's balance and validity.",
    "Once verified and approved, receive instant payment directly to your preferred UPI or Bank Account. It's that simple and fast!"
  ];

  const notesText = [
    "Your Myntra voucher must be completely unused and unredeemed.",
    "It needs to have at least 30 days of validity remaining from the date you submit it.",
    "Please provide clear and readable images of your voucher if requested.",
    "Ensure all voucher details (code, PIN, value) are accurate and match the image to avoid delays.",
    "GC Bazar offers competitive and transparent rates for Myntra gift cards."
  ];

  const featuresList = [
    { icon: <ShoppingBag size={20} />, title: "Use Online", description: "Myntra gift cards are typically valid for purchases on the Myntra app and website." },
    { icon: <Repeat size={20} />, title: "Can be Used Multiple Times", description: "You can use your Myntra gift card for multiple transactions until its full balance is utilized or it expires." },
    { icon: <ShieldCheck size={20} />, title: "Multiple Cards Can Be Clubbed", description: "Often, multiple Myntra gift cards can be combined and used in a single purchase on the Myntra platform, subject to their terms." },
    { icon: <Clock size={20} />, title: "Valid for 1 Year", description: "Most Myntra gift cards come with a validity period of 1 year from the date of purchase or activation. Always check your specific card's expiry." }
  ];

  const brandSlug = "myntra";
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
        title="Sell Myntra Gift Card for Cash | Instant Payment | GC Bazar"
        description="Need to convert your Myntra gift card into cash? Get the highest payout with fast and safe transactions. GC Bazar offers the best rates for Myntra vouchers."
        keywords="sell myntra gift card, myntra gift card to cash, myntra voucher sell, sell myntra voucher, myntra gift card exchange, instant cash myntra, trusted gift card exchange India, GC Bazar myntra"
        canonicalUrl={pageUrl}
        ogTitle="Sell Myntra Gift Card for Cash | Instant Payment | GC Bazar"
        ogDescription="Need to convert your Myntra gift card into cash? Get the highest payout with fast and safe transactions. GC Bazar offers the best rates for Myntra vouchers."
        ogUrl={pageUrl}
        ogImage={cardImageSrc}
        siteName="GC Bazar"
        twitterDescription="Need to convert your Myntra gift card into cash? Get the highest payout with fast and safe transactions. GC Bazar offers the best rates for Myntra vouchers."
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

export default MyntraGiftCardPage;