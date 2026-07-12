import React from 'react';
import Header from './Header';
import Footer from './Footer';
import FloatingWhatsApp from './FloatingWhatsApp';
import SchemaMarkup from './SchemaMarkup'; // Import SchemaMarkup

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "GC BAZAR - Your Gift Card Selling Store",
    "url": "https://www.gcbazar.in", // Replace with your actual domain
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://www.gcbazar.in/track?id={search_term_string}", // Example search action for tracking
      "query-input": "required name=search_term_string"
    },
    "mainEntity": { // Adding main navigation as SiteNavigationElement
      "@type": "SiteNavigationElement",
      "name": "Main Navigation",
      "url": [
        "https://www.gcbazar.in/",
        "https://www.gcbazar.in/sell-vouchers",
        "https://www.gcbazar.in/#how-it-works",
        // Removed track link
        "https://www.gcbazar.in/blog",
        "https://www.gcbazar.in/contact",
        "https://www.gcbazar.in/terms",
        "https://www.gcbazar.in/refund-policy",
        "https://www.gcbazar.in/privacy-policy"
      ]
    }
  };

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "GC BAZAR Technologies Pvt Ltd",
    "url": "https://www.gcbazar.in", // Replace with your actual domain
    "logo": "https://www.gcbazar.in/logo.png", // Replace with your actual logo URL
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": "+91-8918384343",
      "contactType": "customer service",
      "areaServed": "IN",
      "availableLanguage": ["en", "hi"]
    },
    "sameAs": [
      "https://t.me/GcBazar",
      "https://www.instagram.com/gc.baazar/",
      "https://www.youtube.com/@gcbazar",
      "https://wa.me/918918384343"
    ]
  };

  return (
    <div className="flex flex-col min-h-screen">
      <SchemaMarkup schema={websiteSchema} />
      <SchemaMarkup schema={organizationSchema} />
      <Header />
      <main className="flex-grow">
        {children}
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
};

export default Layout;