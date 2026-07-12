"use client";

import React, { useEffect, lazy, Suspense } from 'react';
import { useLocation, Link } from 'react-router-dom';
import Layout from '@/components/Layout';
import HowItWorks from '@/components/HowItWorks';
import WebBanner from '@/components/WebBanner';
import Seo from '@/components/Seo';
import SchemaMarkup from '@/components/SchemaMarkup';
import LoadingSpinner from '@/components/LoadingSpinner';
import CallToActionSection from '@/components/CallToActionSection';
import { Button } from '@/components/ui/button';
import { IndianRupee, ArrowRight } from 'lucide-react';

const CustomerReviews = lazy(() => import('@/components/CustomerReviews'));

const Index = () => {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const element = document.getElementById(location.hash.substring(1));
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [location]);

  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "FinancialService",
    "name": "GC BAZAR - Your Gift Card Selling Store",
    "image": "https://www.gcbazar.in/logo.png",
    "@id": "https://www.gcbazar.in",
    "url": "https://www.gcbazar.in",
    "telephone": "+91-8918384343",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "FLEEQ MARKETPLACE, BERHAMPORE",
      "addressLocality": "Berhampore",
      "addressRegion": "WB",
      "postalCode": "742101",
      "addressCountry": "IN"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 24.0984,
      "longitude": 88.2679
    },
    "priceRange": "₹₹",
    "openingHoursSpecification": {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      "opens": "00:00",
      "closes": "23:59"
    },
    "sameAs": [
      "https://t.me/GcBazar",
      "https://www.instagram.com/gc.baazar/",
      "https://www.youtube.com/@gcbazar",
      "https://wa.me/918918384343"
    ]
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "How can I convert my Amazon gift card to cash?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "You can convert your Amazon gift card to cash at GC Bazar by submitting your voucher details on our website. We offer up to 92% cash value with instant UPI payments."
        }
      },
      {
        "@type": "Question",
        "name": "Is GC Bazar safe for selling gift cards?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, GC Bazar is India's most trusted platform for gift card liquidation. We use manual verification and provide instant payouts to ensure 100% security for our users."
        }
      },
      {
        "@type": "Question",
        "name": "Which gift cards are accepted on GC Bazar?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "We accept a wide range of gift cards including Amazon Pay, Flipkart, Myntra, Nykaa, JioMart, and Ajio. Payout rates vary by brand."
        }
      }
    ]
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://www.gcbazar.in/"
      }
    ]
  };

  return (
    <Layout>
      <Seo
        title="Sell Gift Cards for Instant Cash | Best Rates in India"
        description="Convert your Amazon Pay, Flipkart, Myntra, and Nykaa gift cards into instant cash at GC Bazar. Get up to 92% value with secure UPI transfers in minutes."
        keywords="sell amazon gift card, flipkart gift card to cash, myntra voucher sell, nykaa gift card exchange, instant cash for gift cards india, trusted gift card buyer"
        canonicalUrl="https://www.gcbazar.in/"
      />
      
      <SchemaMarkup schema={localBusinessSchema} />
      <SchemaMarkup schema={faqSchema} />
      <SchemaMarkup schema={breadcrumbSchema} />
      
      <div className="flex flex-col">
        <WebBanner />
        <CallToActionSection />
        <HowItWorks />
        
        {/* New CTA Section replacing the form */}
        <section className="py-12 md:py-24 bg-white">
          <div className="container mx-auto px-4 md:px-12 text-center">
            <div className="max-w-3xl mx-auto bg-primary/5 rounded-[2rem] md:rounded-[3rem] p-6 py-10 md:p-16 border border-primary/10 shadow-xl shadow-primary/5">
              <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-4 md:mb-6 tracking-tight leading-tight">
                Ready to <span className="text-primary">Cash Out</span>?
              </h2>
              <p className="text-base md:text-lg text-slate-600 font-medium mb-8 md:mb-10 leading-relaxed px-2">
                Join thousands of users who trust GC Bazar for the fastest gift card liquidations in India. Get your payment in minutes.
              </p>
              <Link to="/sell-vouchers">
                <Button className="bg-primary-bright hover:bg-primary-bright-hover text-white font-black text-lg md:text-xl px-8 md:px-10 py-6 md:py-8 rounded-xl md:rounded-2xl shadow-2xl shadow-primary/20 transition-all transform hover:scale-105 flex items-center justify-center gap-2 md:gap-3 mx-auto w-full sm:w-auto">
                  <IndianRupee className="h-5 w-5 md:h-6 md:w-6" />
                  START SELLING NOW
                  <ArrowRight className="h-5 w-5 md:h-6 md:w-6" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <Suspense fallback={<LoadingSpinner />}>
          <CustomerReviews />
        </Suspense>
      </div>
    </Layout>
  );
};

export default Index;