import React from 'react';
import { Link } from 'react-router-dom';
import Layout from '@/components/Layout';
import Seo from '@/components/Seo';
import SchemaMarkup from '@/components/SchemaMarkup';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const LoginPage: React.FC = () => {
  const pageUrl = "https://www.gcbazar.in/login";
  
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "name": "GC Bazar Login",
    "url": pageUrl,
    "description": "Login to GC Bazar to sell unused gift cards like Amazon Pay, Flipkart, Myntra and receive instant payouts.",
    "publisher": {
      "@type": "Organization",
      "name": "GC Bazar",
      "url": "https://www.gcbazar.in",
      "logo": {
        "@type": "ImageObject",
        "url": "https://www.gcbazar.in/logo.png"
      }
    }
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": "What is GC Bazar?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "GC Bazar is a platform where users can sell unused gift cards and vouchers for instant payouts."
        }
      },
      {
        "@type": "Question",
        "name": "What gift cards are supported?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Amazon Pay, Flipkart, Myntra, Jiomart, BPCL and other popular gift cards."
        }
      },
      {
        "@type": "Question",
        "name": "Is GC Bazar safe?",
        "acceptedAnswer": {
          "@type": "Answer",
          "text": "Yes, GC Bazar provides secure voucher verification and reliable payouts."
        }
      }
    ]
  };

  return (
    <Layout>
      <Seo 
        title="GC Bazar Login – Access Your Gift Card Seller Dashboard"
        description="Login to GC Bazar to sell Amazon, Flipkart, Myntra and other gift cards instantly. Fast verification, secure payouts and trusted gift card exchange platform in India."
        canonicalUrl={pageUrl}
      />
      <SchemaMarkup schema={organizationSchema} />
      <SchemaMarkup schema={faqSchema} />

      <div className="container mx-auto px-4 py-12 flex flex-col items-center">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900">Login to GC Bazar</h1>
            <p className="mt-4 text-gray-600">
              GC Bazar is a trusted platform to convert unused gift cards into cash. 
              Log in to your account to submit vouchers, track transactions and receive fast payouts.
            </p>
          </div>

          <Card className="shadow-xl border-t-4 border-t-primary">
            <CardHeader>
              <CardTitle>Welcome Back</CardTitle>
              <CardDescription>Enter your credentials to access your dashboard</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="name@example.com" required />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    <Link to="#" className="text-sm text-primary hover:underline">Forgot password?</Link>
                  </div>
                  <Input id="password" type="password" required />
                </div>
                <Button className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-6">
                  Sign In
                </Button>
              </form>
              <div className="mt-6 text-center text-sm">
                Don't have an account?{" "}
                <Link to="/signup" className="text-primary font-semibold hover:underline">
                  Create an account
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="mt-12 space-y-6">
            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
              <h2 className="text-lg font-semibold mb-2">Why Login?</h2>
              <p className="text-sm text-gray-600">
                Supported gift cards include Amazon Pay, Flipkart, Myntra, Jiomart, BPCL and more. 
                Accessing your dashboard allows you to manage all your submissions in one place.
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-2xl font-bold text-center">Frequently Asked Questions</h2>
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="item-1">
                  <AccordionTrigger>What is GC Bazar?</AccordionTrigger>
                  <AccordionContent>
                    GC Bazar is a platform where users can sell unused gift cards and vouchers for instant cash.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-2">
                  <AccordionTrigger>What gift cards are supported?</AccordionTrigger>
                  <AccordionContent>
                    Amazon Pay, Flipkart, Myntra, Jiomart, BPCL, Nykaa and more.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-3">
                  <AccordionTrigger>Is GC Bazar safe?</AccordionTrigger>
                  <AccordionContent>
                    Yes, GC Bazar provides secure voucher verification and reliable payouts.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default LoginPage;