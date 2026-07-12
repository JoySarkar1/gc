import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SeoProps {
  title: string;
  description: string;
  keywords?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogUrl?: string;
  canonicalUrl?: string;
  noindex?: boolean;
  siteName?: string;
  twitterDescription?: string;
  twitterImage?: string;
}

const BASE_URL = "https://www.gcbazar.in";

const Seo: React.FC<SeoProps> = ({
  title,
  description,
  keywords = "sell gift card india, amazon pay to cash, flipkart gift card sell, instant cash for gift cards, gc bazar, trusted gift card buyer",
  ogTitle,
  ogDescription,
  ogImage = "/logo.png",
  ogUrl,
  canonicalUrl,
  noindex = false,
  siteName = "GC Bazar",
  twitterDescription,
  twitterImage,
}) => {
  const currentCanonicalUrl = canonicalUrl || (typeof window !== 'undefined' ? window.location.href : BASE_URL);
  const finalOgUrl = ogUrl || currentCanonicalUrl;
  
  const absoluteOgImage = ogImage.startsWith('http') ? ogImage : `${BASE_URL}${ogImage}`;
  const absoluteTwitterImage = twitterImage?.startsWith('http') ? twitterImage : (twitterImage ? `${BASE_URL}${twitterImage}` : absoluteOgImage);

  return (
    <Helmet>
      <title>{title} | {siteName}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <link rel="canonical" href={currentCanonicalUrl} />

      {/* Robots Control */}
      <meta name="robots" content={noindex ? "noindex, nofollow" : "index, follow"} />
      <meta name="googlebot" content={noindex ? "noindex, nofollow" : "index, follow"} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={finalOgUrl} />
      <meta property="og:title" content={ogTitle || title} />
      <meta property="og:description" content={ogDescription || description} />
      <meta property="og:image" content={absoluteOgImage} />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:locale" content="en_IN" />

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content="@gcbazar" />
      <meta name="twitter:creator" content="@gcbazar" />
      <meta name="twitter:url" content={finalOgUrl} />
      <meta name="twitter:title" content={twitterDescription || ogTitle || title} />
      <meta name="twitter:description" content={twitterDescription || ogDescription || description} />
      <meta name="twitter:image" content={absoluteTwitterImage} />
      
      {/* Additional Meta */}
      <meta name="author" content="GC Bazar" />
      <meta name="geo.region" content="IN-WB" />
      <meta name="geo.placename" content="Berhampore" />
      <meta name="theme-color" content="#138A4C" />
    </Helmet>
  );
};

export default Seo;