import React from 'react';
import Layout from '@/components/Layout';
import Seo from '@/components/Seo';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import SchemaMarkup from '@/components/SchemaMarkup';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';

const PrivacyPolicy = () => {
  const privacyPolicySchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": "Privacy Policy – GC Bazar | Gift Card Exchange Platform",
    "alternativeHeadline": "Read GC Bazar's transparent privacy policy. Understand how we collect, use, and protect your personal information.",
    "image": [
      "https://www.gcbazar.in/logo.png"
    ],
    "author": {
      "@type": "Organization",
      "name": "GC Bazar"
    },
    "publisher": {
      "@type": "Organization",
      "name": "GC Bazar",
      "logo": {
        "@type": "ImageObject",
        "url": "https://www.gcbazar.in/logo.png"
      }
    },
    "url": "https://www.gcbazar.in/privacy-policy",
    "mainEntityOfPage": "https://www.gcbazar.in/privacy-policy",
    "datePublished": "2025-11-01",
    "dateModified": format(new Date(), 'yyyy-MM-dd'),
    "description": "Read GC Bazar's transparent privacy policy. Understand how we collect, use, and protect your personal information when you use our website www.gcbazar.in or contact us.",
    "articleBody": "Welcome to GC Bazar. Your privacy matters to us. This Privacy Policy explains how we collect, use, and protect your personal information when you use our website www.gcbazar.in or contact us via our official channels. By accessing or using our services, you agree to this Privacy Policy."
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
        "name": "Privacy Policy",
        "item": "https://www.gcbazar.in/privacy-policy"
      }
    ]
  };

  return (
    <Layout>
      <Seo
        title="Privacy Policy – GC Bazar | Data Security & Information Protection"
        description="Your privacy matters to us. This Privacy Policy explains how we collect, use, and protect your personal information when you use our website www.gcbazar.in or contact us via our official channels."
        keywords="privacy policy, data privacy, GC Bazar privacy, gift card data, personal information, data security, cookies policy, data retention, third-party services, user rights, India privacy policy, GC Bazar data protection"
        canonicalUrl="https://www.gcbazar.in/privacy-policy"
        ogTitle="Privacy Policy – GC Bazar | Data Security & Information Protection"
        ogDescription="Understand how GC Bazar collects, uses, and protects your personal information. Learn about our data security measures, cookie policy, and your rights as a user."
        ogUrl="https://www.gcbazar.in/privacy-policy"
        ogImage="https://www.gcbazar.in/logo.png"
        siteName="GC Bazar"
        twitterDescription="Read GC Bazar's transparent privacy policy. Understand how we collect, use, and protect your personal information when you use our website or contact us."
        twitterImage="https://www.gcbazar.in/logo.png"
      />
      <SchemaMarkup schema={privacyPolicySchema} />
      <SchemaMarkup schema={breadcrumbSchema} />
      <section className="py-8 md:py-16 bg-gray-50">
        <div className="container mx-auto px-4 md:px-12">
          <Card className="shadow-lg p-4 md:p-8">
            <CardHeader className="text-center mb-8">
              <CardTitle className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
                🔒 Privacy Policy – GC Bazar
              </CardTitle>
              <CardDescription className="text-base md:text-lg text-gray-600">
                Last Updated: November 2025<br />
                Website: <Link to="/" className="text-primary hover:underline">www.gcbazar.in</Link>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 text-gray-700 text-base leading-relaxed prose prose-indigo max-w-none">
              <div>
                <h2 className="text-2xl font-semibold mb-2 text-primary">🔹 1. Introduction</h2>
                <p>
                  Welcome to GC Bazar (“we”, “our”, “us”).
                  Your privacy matters to us. This Privacy Policy explains how we collect, use, and protect your personal information when you use our website <Link to="/" className="text-primary hover:underline">www.gcbazar.in</Link>
                  or contact us via our official channels.
                </p>
                <p>
                  By accessing or using our services, you agree to this Privacy Policy.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-semibold mb-2 text-primary">🔹 2. Information We Collect</h2>
                <p>We only collect information that is necessary for smooth and secure transactions.</p>
                <h3 className="text-xl font-semibold mb-2 mt-4"> (A) Information You Provide Directly</h3>
                <p>When you use our platform or submit your gift cards, we may collect:</p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Your full name</li>
                  <li>Email address</li>
                  <li>Mobile number</li>
                  <li>UPI ID or bank account details (for payments)</li>
                  <li>Gift card codes / voucher details</li>
                  <li>Communication or screenshots related to your transaction</li>
                </ul>
                <h3 className="text-xl font-semibold mb-2 mt-4"> (B) Information Collected Automatically</h3>
                <p>When you visit our website, we may automatically collect:</p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>IP address and browser type</li>
                  <li>Device information (mobile or desktop)</li>
                  <li>Approximate location (city/region)</li>
                  <li>Cookies and session data for analytics and security</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-semibold mb-2 text-primary">🔹 3. How We Use Your Information</h2>
                <p>Your information is used strictly for service-related purposes, including:</p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>To verify and process submitted gift cards.</li>
                  <li>To transfer payments securely to your UPI or bank.</li>
                  <li>To provide customer support and resolve transaction issues.</li>
                  <li>To prevent fraudulent or unauthorized activities.</li>
                  <li>To improve website experience and operational performance.</li>
                </ul>
                <p className="mt-4">We never sell or share your data with advertisers or third-party marketers.</p>
              </div>

              <div>
                <h2 className="text-2xl font-semibold mb-2 text-primary">🔹 4. Data Security</h2>
                <p>We take your privacy seriously and maintain strict security measures:</p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>All data transfers are encrypted with SSL security.</li>
                  <li>Sensitive information is accessible only to authorized GC Bazar staff.</li>
                  <li>Personal data is masked or deleted after transaction completion.</li>
                </ul>
                <p className="mt-4">
                  Although we maintain strong safeguards, users are advised to avoid sharing personal or payment details outside the GC Bazar official website or email.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-semibold mb-2 text-primary">🔹 5. Cookies Policy</h2>
                <p>GC Bazar uses cookies to:</p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Save your website preferences.</li>
                  <li>Analyze traffic and usage with Google Analytics.</li>
                  <li>Improve site functionality and speed.</li>
                </ul>
                <p className="mt-4">
                  You may disable cookies anytime via your browser settings, but certain features may stop working properly.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-semibold mb-2 text-primary">🔹 6. Data Retention</h2>
                <p>We keep your data only as long as necessary for service or legal requirements.</p>
                <p className="font-medium mt-4 mb-2">Typical retention durations:</p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Gift card data: up to 30 days</li>
                  <li>Payment and contact details: up to 90 days</li>
                </ul>
                <p className="mt-4">After this period, all stored information is securely deleted.</p>
              </div>

              <div>
                <h2 className="text-2xl font-semibold mb-2 text-primary">🔹 7. Third-Party Services</h2>
                <p>We may use verified third-party services for analytics, hosting, or payments.
                  Examples include:</p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Google Analytics – to understand website traffic and improve experience</li>
                  <li>Payment Gateways / UPI Services – to process payouts safely</li>
                </ul>
                <p className="mt-4">These services comply with strict data protection laws under Indian regulations.</p>
              </div>

              <div>
                <h2 className="text-2xl font-semibold mb-2 text-primary">🔹 8. Sharing of Information</h2>
                <p>Your personal data may be shared only under specific circumstances:</p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>With verified internal staff to process your request.</li>
                  <li>When required by law, court order, or government authority.</li>
                  <li>To detect or prevent fraudulent or suspicious activity.</li>
                </ul>
                <p className="mt-4">We never rent, trade, or sell your personal information to any third party.</p>
              </div>

              <div>
                <h2 className="text-2xl font-semibold mb-2 text-primary">🔹 9. Your Rights</h2>
                <p>As a GC Bazar user, you have full control over your data.
                  You may:</p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Request access to your stored personal data.</li>
                  <li>Request correction or deletion of inaccurate information.</li>
                  <li>Withdraw consent for data usage (where legally possible).</li>
                </ul>
                <p className="mt-4">
                  To exercise these rights, contact us at <a href="mailto:support@gcbazar.in" className="text-blue-500 hover:underline">support@gcbazar.in</a>
                  — our team will respond within 3 business days.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-semibold mb-2 text-primary">🔹 10. Children’s Privacy</h2>
                <p>GC Bazar does not knowingly collect information from users under 18 years of age.
                  If you believe your child has shared personal data with us, please contact us at <a href="mailto:support@gcbazar.in" className="text-blue-500 hover:underline">support@gcbazar.in</a>
                  , and we will delete it immediately.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-semibold mb-2 text-primary">🔹 11. Updates to This Policy</h2>
                <p>This Privacy Policy may be updated periodically to reflect service changes or legal requirements.
                  All updates will be posted here with the “Last Updated” date.
                  We encourage you to review this page regularly to stay informed.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-semibold mb-2 text-primary">🔹 12. Contact Us</h2>
                <p>If you have questions or concerns regarding this Privacy Policy or how we handle your data, contact us at:</p>
                <p className="mt-4">
                  💬 WhatsApp: <a href="https://wa.me/918918384343" target="_blank" rel="noopener noreferrer" className="text-green-500 hover:underline">+91 8918384343</a><br />
                  📩 Email: <a href="mailto:support@gcbazar.in" className="text-blue-500 hover:underline">support@gcbazar.in</a><br />
                  🌐 Website: <Link to="/" className="text-primary hover:underline">www.gcbazar.in</Link>
                </p>
                <p className="mt-4 text-xl font-bold text-primary">
                  ✅ GC Bazar – Secure. Transparent. Trusted.
                </p>
                <p className="mt-2">
                  Your trust and privacy are our top priorities.
                  Every card you sell and every payment you receive is protected under GC Bazar’s strict data safety standards.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </Layout>
  );
};

export default PrivacyPolicy;