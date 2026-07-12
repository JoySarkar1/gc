"use client";

import React from 'react';
import Layout from '@/components/Layout';
import Seo from '@/components/Seo';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import SchemaMarkup from '@/components/SchemaMarkup';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';

const RefundPolicy = () => {
  const refundPolicySchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    "headline": "Refund Policy – GC Bazar | Gift Card Exchange Platform",
    "alternativeHeadline": "Understand GC Bazar's transparent refund policy for gift card exchanges.",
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
    "url": "https://www.gcbazar.in/refund-policy",
    "mainEntityOfPage": "https://www.gcbazar.in/refund-policy",
    "datePublished": "2025-11-01",
    "dateModified": format(new Date(), 'yyyy-MM-dd'),
    "description": "Read GC Bazar's transparent refund policy for gift card exchanges. Understand eligibility, non-refundable situations, and processing times for selling your gift cards for cash.",
    "articleBody": "At GC Bazar, we prioritize transparency, security, and customer satisfaction. Our platform enables users to convert their unused gift cards into instant cash safely and efficiently. Since the nature of our service involves digital gift cards, which are verified and redeemed immediately after submission, refunds are not always applicable once the transaction is successfully completed. Please read this Refund Policy carefully before using our services."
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
        "name": "Refund Policy",
        "item": "https://www.gcbazar.in/refund-policy"
      }
    ]
  };

  return (
    <Layout>
      <Seo
        title="Refund Policy – GC Bazar | Gift Card Exchange Platform"
        description="At GC Bazar, we prioritize transparency, security, and customer satisfaction. Our platform enables users to convert their unused gift cards into instant cash safely and efficiently. Since the nature of our service involves digital gift cards, which are verified and redeemed immediately after submission, refunds are not always applicable once the transaction is successfully completed. Please read this Refund Policy carefully before using our services."
        keywords="refund policy, gift card refund, GC Bazar refund, gift card exchange refund, digital gift card refund, online refund policy, India refund policy, gift card selling refund, GC Bazar terms"
        canonicalUrl="https://www.gcbazar.in/refund-policy"
        ogTitle="Refund Policy – GC Bazar | Gift Card Exchange Platform"
        ogDescription="Understand GC Bazar's transparent refund policy for gift card exchanges. Learn about eligibility, non-refundable situations, and processing times for selling your gift cards for cash."
        ogUrl="https://www.gcbazar.in/refund-policy"
        ogImage="https://www.gcbazar.in/logo.png"
        siteName="GC Bazar"
        twitterDescription="Read GC Bazar's transparent refund policy for gift card exchanges. Understand eligibility, non-refundable situations, and processing times for selling your gift cards for cash."
        twitterImage="https://www.gcbazar.in/logo.png"
      />
      <SchemaMarkup schema={refundPolicySchema} />
      <SchemaMarkup schema={breadcrumbSchema} />
      <section className="py-8 md:py-16 bg-gray-50">
        <div className="container mx-auto px-4 md:px-12">
          <Card className="shadow-lg p-4 md:p-8">
            <CardHeader className="text-center mb-8">
              <CardTitle className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
                🧾 Refund Policy – GC Bazar
              </CardTitle>
              <CardDescription className="text-base md:text-lg text-gray-600">
                Last updated: November 2025<br />
                Website: <Link to="/" className="text-primary hover:underline">www.gcbazar.in</Link>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 text-gray-700 text-base leading-relaxed prose prose-indigo max-w-none">
              <div>
                <h2 className="text-2xl font-semibold mb-2 text-primary">🔹 Overview</h2>
                <p>
                  At GC Bazar, we prioritize transparency, security, and customer satisfaction.
                  Our platform enables users to convert their unused gift cards into instant cash safely and efficiently.
                </p>
                <p>
                  Since the nature of our service involves digital gift cards, which are verified and redeemed immediately after submission, refunds are not always applicable once the transaction is successfully completed.
                </p>
                <p>
                  Please read this Refund Policy carefully before using our services.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-semibold mb-2 text-primary">🔹 1. Refund Eligibility</h2>
                <p>Refunds at GC Bazar are considered only under specific conditions mentioned below:</p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>If the gift card was valid and unused, but due to a technical or verification error on our side, it was wrongly marked as invalid.</li>
                  <li>If payment was not received even after successful verification of your valid card (rare case).</li>
                  <li>If there was any duplicate transaction or incorrect deduction made by mistake from our end.</li>
                </ul>
                <p className="mt-4">
                  In such cases, our support team will verify the issue, and a refund or re-credit will be processed within 3–5 working days after confirmation.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-semibold mb-2 text-primary">🔹 2. Non-Refundable Situations</h2>
                <p>Please note that GC Bazar cannot issue refunds under the following conditions:</p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>The submitted gift card was already used, partially used, or invalid at the time of submission.</li>
                  <li>The user provided incorrect card details (such as wrong code or brand selection).</li>
                  <li>The card was sold or shared on any other platform simultaneously, causing code conflicts.</li>
                  <li>The user changed their mind after confirming the sale or after payment was initiated.</li>
                  <li>The transaction was done through fraudulent, unauthorized, or third-party sources.</li>
                </ul>
                <p className="mt-4">
                  Once a valid card is verified, accepted, and payment is made, the transaction is final and non-reversible.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-semibold mb-2 text-primary">🔹 3. Processing Time for Eligible Refunds</h2>
                <p>If your case qualifies for a refund:</p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>We will notify you via email or WhatsApp once the review is complete.</li>
                  <li>Refunds are typically processed within 3–5 business days to the same payment method used (Bank/UPI).</li>
                  <li>In rare cases, additional verification may be required to ensure legitimacy.</li>
                </ul>
              </div>

              <div>
                <h2 className="text-2xl font-semibold mb-2 text-primary">🔹 4. Cancellation Policy</h2>
                <p>
                  Since GC Bazar deals with digital assets (gift cards), orders cannot be canceled once submitted for verification.
                  However, if you wish to withdraw your request before verification begins, you can contact our support team immediately on WhatsApp at <a href="https://wa.me/918918384343" target="_blank" rel="noopener noreferrer" className="text-green-500 hover:underline">+91 8918384343</a>.
                </p>
                <p className="mt-2">
                  If the verification process has already started, cancellation or refund will not be possible.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-semibold mb-2 text-primary">🔹 5. Contact for Refund Assistance</h2>
                <p>If you believe your case qualifies for a refund, please contact us with the following details:</p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Full Name</li>
                  <li>Gift Card Type (Amazon, Flipkart, etc.)</li>
                  <li>Gift Card Value</li>
                  <li>Date & Time of Transaction</li>
                  <li>Payment Screenshot (if applicable)</li>
                </ul>
                <p className="mt-4">
                  💬 WhatsApp: <a href="https://wa.me/918918384343" target="_blank" rel="noopener noreferrer" className="text-green-500 hover:underline">+91 8918384343</a><br />
                  📩 Email: <a href="mailto:support@gcbazar.in" className="text-blue-500 hover:underline">support@gcbazar.in</a><br />
                  📍 Address: GC BAZAR, FLEEQ MARKETPLACE, BERHAMPORE, INDIA
                </p>
                <p className="mt-2">
                  Our team will review your case and respond within 24–48 hours.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-semibold mb-2 text-primary">🔹 6. Dispute Resolution</h2>
                <p>
                  GC Bazar values fairness and transparency.
                  If you disagree with our refund decision, you may request a manual re-evaluation.
                  All disputes will be handled by our Customer Resolution Team within 7 working days.
                </p>
                <p className="mt-2">
                  However, GC Bazar reserves the right to take the final call in cases involving fraudulent activity, code misuse, or multiple submissions of the same voucher.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-semibold mb-2 text-primary">🔹 7. Important Disclaimer</h2>
                <p>
                  GC Bazar acts as a verified gift card buyer and reseller, not the original issuer (like Amazon, Flipkart, Myntra, etc.).
                </p>
                <p className="mt-2">
                  Refunds cannot be claimed directly from these brands for transactions made via GC Bazar.
                </p>
                <p className="mt-2">
                  By using our platform, you agree to our Terms of Service, Privacy Policy, and this Refund Policy.
                </p>
              </div>

              <div>
                <h2 className="text-2xl font-semibold mb-2 text-primary">✅ Summary</h2>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Refunds are possible only if there’s an error from our side.</li>
                  <li>Used or invalid cards are non-refundable.</li>
                  <li>Payments are final once processed.</li>
                  <li>Refunds (if approved) are done within 3–5 days.</li>
                </ul>
                <p className="mt-4">
                  Your trust is our top priority, and we strive to make every transaction smooth, transparent, and fair.
                </p>
                <p className="mt-2">
                  For any refund-related queries, please contact our support team anytime.
                </p>
                <p className="mt-4 text-xl font-bold text-primary">
                  🔒 GC Bazar – Instant Cash. Trusted Service.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </Layout>
  );
};

export default RefundPolicy;