"use client";

import React from 'react';
import Layout from '../components/Layout';
import Seo from '../components/Seo';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import SchemaMarkup from '../components/SchemaMarkup';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Button } from '../components/ui/button';
import { Trash2, AlertTriangle, Mail, Clock, ShieldAlert, ArrowRight, CheckCircle2, Info } from 'lucide-react';

const DeleteAccount = () => {
  const datePublished = "2025-11-10";
  const dateModified = format(new Date(), 'yyyy-MM-dd');

  const pageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "Delete Account | GC Bazar",
    "description": "Request permanent deletion of your GC Bazar account and associated personal data in accordance with Google Play account deletion requirements.",
    "url": "https://gcbazar.in/delete-account",
    "publisher": {
      "@type": "Organization",
      "name": "GC Bazar",
      "logo": {
        "@type": "ImageObject",
        "url": "https://www.gcbazar.in/logo.png"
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
        "name": "Delete Account",
        "item": "https://gcbazar.in/delete-account"
      }
    ]
  };

  const mailtoLink = "mailto:support@gcbazar.in?subject=Account%20Deletion%20Request&body=Registered%20Email%20Address%3A%20%0ARegistered%20Phone%20Number%3A%20%0AFull%20Name%3A%20";

  return (
    <Layout>
      <Seo
        title="Delete Account"
        description="Request permanent deletion of your GC Bazar account and associated personal data in accordance with Google Play account deletion requirements."
        keywords="delete gc bazar account, account deletion, delete personal data, google play account deletion, gc bazar support"
        canonicalUrl="https://gcbazar.in/delete-account"
        noindex={false}
      />
      <SchemaMarkup schema={pageSchema} />
      <SchemaMarkup schema={breadcrumbSchema} />

      <section className="py-8 md:py-16 bg-gray-50">
        <div className="container mx-auto px-4 md:px-12">
          {/* Breadcrumb UI */}
          <div className="mb-8 text-sm text-gray-500">
            <Link to="/" className="hover:underline">HOME</Link> / <span className="font-semibold uppercase">DELETE ACCOUNT</span>
          </div>

          <Card className="shadow-lg p-4 md:p-8 max-w-3xl mx-auto border-none rounded-[2rem] bg-white overflow-hidden">
            <CardHeader className="text-center mb-8 border-b border-slate-100 pb-6">
              <div className="mx-auto w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mb-4 border border-red-100">
                <Trash2 className="h-8 w-8 text-red-500" />
              </div>
              <CardTitle className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight">
                Delete Your GC Bazar Account
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-8 text-gray-700 text-base leading-relaxed max-w-none">
              {/* Section 1: Intro */}
              <div className="space-y-3">
                <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                  <Info className="h-5 w-5 text-primary" /> Delete Your Account
                </h2>
                <p>
                  If you no longer wish to use GC Bazar, you may request permanent deletion of your account.
                  Deleting your account will permanently remove your access to GC Bazar.
                </p>
              </div>

              {/* Section 2: What will be deleted */}
              <div className="space-y-3 p-6 bg-red-50/50 rounded-2xl border border-red-100/50">
                <h2 className="text-xl font-black text-red-800 uppercase tracking-tight flex items-center gap-2">
                  <Trash2 className="h-5 w-5 text-red-500" /> What will be deleted
                </h2>
                <p className="font-medium text-red-700">When your account is deleted, we permanently delete:</p>
                <ul className="list-disc pl-6 space-y-1.5 text-slate-700">
                  <li>Profile information</li>
                  <li>Email address</li>
                  <li>Phone number</li>
                  <li>Saved payment details (UPI/Bank information)</li>
                  <li>Voucher submission history</li>
                  <li>Transaction history that is not legally required to be retained</li>
                  <li>Account preferences</li>
                </ul>
              </div>

              {/* Section 3: What may be retained */}
              <div className="space-y-3">
                <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-primary" /> What may be retained
                </h2>
                <p>
                  Certain information may be retained for a limited period where required by applicable laws, fraud prevention, dispute resolution, taxation, financial record keeping, or security purposes.
                </p>
                <p className="text-sm text-slate-500 italic">
                  This data is retained only as long as legally necessary.
                </p>
              </div>

              {/* Section 4: How to request deletion */}
              <div className="space-y-4">
                <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                  <Mail className="h-5 w-5 text-primary" /> How to request deletion
                </h2>
                <p>We provide two secure methods to request account deletion:</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                  {/* Method 1 */}
                  <div className="p-6 rounded-2xl border border-slate-100 bg-slate-50/50 space-y-3">
                    <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider text-primary">Method 1 (Preferred)</h3>
                    <p className="text-sm">Email us at:</p>
                    <p className="font-black text-slate-800 text-sm">support@gcbazar.in</p>
                    <p className="text-sm">Subject:</p>
                    <p className="font-bold text-slate-700 text-xs bg-white p-2 rounded-lg border border-slate-100">Account Deletion Request</p>
                    <p className="text-xs text-slate-500">Include your registered email address, registered phone number, and full name. We will verify ownership before deleting the account.</p>
                    <Button asChild className="w-full bg-primary hover:bg-primary-dark text-white font-bold rounded-xl h-10 text-xs mt-2">
                      <a href={mailtoLink}>Send Email Request</a>
                    </Button>
                  </div>

                  {/* Method 2 */}
                  <div className="p-6 rounded-2xl border border-slate-100 bg-slate-50/50 space-y-3 flex flex-col justify-between">
                    <div>
                      <h3 className="font-black text-slate-900 text-sm uppercase tracking-wider text-primary">Method 2</h3>
                      <p className="text-sm mt-2">
                        If logged into your account, contact our support team through the website requesting account deletion.
                      </p>
                    </div>
                    <Button asChild variant="outline" className="w-full border-slate-200 text-slate-700 font-bold rounded-xl h-10 text-xs mt-4">
                      <Link to="/contact">Contact Support Team</Link>
                    </Button>
                  </div>
                </div>
              </div>

              {/* Section 5: Processing Time */}
              <div className="space-y-3">
                <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
                  <Clock className="h-5 w-5 text-primary" /> Processing Time
                </h2>
                <p>
                  Most requests are completed within <span className="font-bold text-slate-900">7 business days</span> after verification.
                </p>
              </div>

              {/* Section 6: Important Notice */}
              <div className="space-y-3 p-6 bg-orange-50/50 rounded-2xl border border-orange-100">
                <h2 className="text-xl font-black text-orange-800 uppercase tracking-tight flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-orange-500" /> Important Notice
                </h2>
                <p className="font-medium text-orange-700">Account deletion is permanent and cannot be reversed.</p>
                <ul className="list-disc pl-6 space-y-1 text-slate-700 text-sm">
                  <li>You cannot recover your account.</li>
                  <li>Previous voucher submissions cannot be restored.</li>
                  <li>You will need to register again to use GC Bazar in the future.</li>
                </ul>
              </div>

              {/* Section 7: Contact */}
              <div className="pt-6 border-t border-slate-100 space-y-2 text-sm text-slate-500">
                <p><strong>Email:</strong> support@gcbazar.in</p>
                <p><strong>Website:</strong> <a href="https://gcbazar.in" className="text-primary hover:underline">https://gcbazar.in</a></p>
                <p className="text-xs mt-4">Last updated: {format(new Date(), 'dd/MM/yyyy')}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </Layout>
  );
};

export default DeleteAccount;