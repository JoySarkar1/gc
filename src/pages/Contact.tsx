import React from 'react';
import Layout from '@/components/Layout';
import ContactUsForm from '@/components/ContactUsForm';
import Seo from '@/components/Seo';
import SchemaMarkup from '@/components/SchemaMarkup';

const Contact = () => {
  const contactPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Contact Us | GC BAZAR",
    "description": "Have questions or need assistance? Contact GC BAZAR via WhatsApp, Telegram, Instagram, or YouTube. We're here to help with your gift card selling needs.",
    "url": "https://www.gcbazar.in/contact",
    "potentialAction": {
      "@type": "CommunicateAction",
      "target": {
        "@type": "EntryPoint",
        "actionPlatform": [
          "http://schema.org/DesktopWebPlatform",
          "http://schema.org/MobileWebPlatform"
        ]
      },
      "agent": {
        "@type": "Organization",
        "name": "GC BAZAR Technologies Pvt Ltd"
      },
      "recipient": {
        "@type": "ContactPoint",
        "telephone": "+91-8918384343",
        "email": "support@gcbazar.in",
        "contactType": "customer service"
      }
    }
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
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Contact Us",
        "item": "https://www.gcbazar.in/contact"
      }
    ]
  };

  return (
    <Layout>
      <Seo
        title="Contact GC BAZAR | Gift Card Selling Support in India"
        description="Need help selling gift cards? Contact GC BAZAR via WhatsApp, Telegram, Instagram, or YouTube for quick support on your gift card submissions and payments."
        canonicalUrl="https://www.gcbazar.in/contact"
      />
      <SchemaMarkup schema={contactPageSchema} />
      <SchemaMarkup schema={breadcrumbSchema} />
      <ContactUsForm />
    </Layout>
  );
};

export default Contact;