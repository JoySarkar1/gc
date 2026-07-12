import React from 'react';
import { Link } from 'react-router-dom';
import Layout from '@/components/Layout';
import Seo from '@/components/Seo';
import SchemaMarkup from '@/components/SchemaMarkup';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const SignupPage: React.FC = () => {
  const pageUrl = "https://www.gcbazar.in/signup";

  const signupSchema = {
    "@context": "https://schema.org",
    "@type": "RegisterAction",
    "name": "Create GC Bazar Account",
    "target": pageUrl,
    "description": "Sign up on GC Bazar to sell gift cards online and receive payouts securely."
  };

  return (
    <Layout>
      <Seo 
        title="Create Account – GC Bazar - Your Gift Card Selling Store"
        description="Sign up on GC Bazar to sell unused gift cards online. Convert Amazon, Flipkart, Myntra and other vouchers into cash quickly and securely."
        canonicalUrl={pageUrl}
      />
      <SchemaMarkup schema={signupSchema} />

      <div className="container mx-auto px-4 py-12 flex flex-col items-center">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900">Create Your GC Bazar Account</h1>
            <p className="mt-4 text-gray-600">
              Join GC Bazar and start selling your unused gift cards instantly. 
              Create a free account to submit vouchers, check transaction history and receive payments through secure payout methods.
            </p>
          </div>

          <Card className="shadow-xl border-t-4 border-t-primary">
            <CardHeader>
              <CardTitle>Get Started</CardTitle>
              <CardDescription>Fill in your details to create your seller account</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="first-name">First Name</Label>
                    <Input id="first-name" placeholder="John" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="last-name">Last Name</Label>
                    <Input id="last-name" placeholder="Doe" required />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="name@example.com" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" required />
                </div>
                <Button className="w-full bg-primary hover:bg-primary/90 text-white font-bold py-6">
                  Create Account
                </Button>
              </form>
              <div className="mt-6 text-center text-sm">
                Already have an account?{" "}
                <Link to="/login" className="text-primary font-semibold hover:underline">
                  Log in here
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="bg-blue-50 p-6 rounded-lg border border-blue-100">
            <h2 className="text-blue-800 font-semibold mb-2">Why Join GC Bazar?</h2>
            <ul className="text-sm text-blue-700 space-y-2 list-disc pl-4">
              <li>Instant verification for Amazon, Flipkart, and Myntra vouchers.</li>
              <li>Secure payouts directly to your UPI or Bank Account.</li>
              <li>Track all your gift card sales in a single dashboard.</li>
              <li>24/7 support for all your transaction queries.</li>
            </ul>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default SignupPage;