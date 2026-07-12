"use client";

import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, ShieldCheck, Info, Lightbulb, ShoppingBag, Repeat, Clock, IndianRupee } from 'lucide-react'; // Icons for features

interface BrandGiftCardDisplayProps {
  brandName: string;
  cardImageSrc: string;
  aboutText: string;
  howToSellText: string[];
  notesText: string[];
  featuresList: { icon: React.ReactNode; title: string; description: string; }[];
  chargePercentage: number;
  oldChargePercentage?: number; // New prop
}

const BrandGiftCardDisplay: React.FC<BrandGiftCardDisplayProps> = ({
  brandName,
  cardImageSrc,
  aboutText,
  howToSellText,
  notesText,
  featuresList,
  chargePercentage,
  oldChargePercentage, // Destructure new prop
}) => {
  return (
    <div className="container mx-auto px-4 md:px-12 py-8 md:py-16">
      <div className="mb-8 text-sm text-gray-500">
        <Link to="/" className="hover:underline">HOME</Link> / <span className="font-semibold uppercase">{brandName}</span>
      </div>

      <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-8">
        Sell {brandName} Gift Card for Cash 
        <span className="ml-3 inline-flex items-center gap-2">
          {oldChargePercentage && (
            <span className="text-gray-400 line-through text-2xl md:text-3xl">({oldChargePercentage}%)</span>
          )}
          <span className="text-brand-green">({chargePercentage}% Charge)</span>
          {brandName === "Amazon Pay" && (
            <span className="bg-primary text-white text-[10px] px-2 py-0.5 rounded-full animate-pulse font-black uppercase tracking-widest">LOWEST</span>
          )}
        </span>
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Gift Card Image */}
        <div className="lg:col-span-2">
          <Card className="p-4 sm:p-6 shadow-lg">
            <img
              src={cardImageSrc}
              alt={`${brandName} Gift Card`}
              className="w-full h-auto rounded-lg object-cover"
              width="600"
              height="400"
              loading="eager"
            />
          </Card>
        </div>

        {/* Right Column: Sell Action & GC Bazar Assured */}
        <div className="lg:col-span-1 space-y-4 sm:space-y-6">
          <Card className="p-2 sm:p-4 md:p-6 shadow-lg border-2 border-green-200 bg-green-50 flex flex-col items-center justify-center text-center">
            <div className="md:hidden flex flex-col items-center justify-center space-y-1">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <h3 className="text-sm font-semibold text-green-800">GC BAZAR Assured</h3>
            </div>
            <div className="hidden md:block w-full">
              <div className="flex items-center mb-4">
                <CheckCircle className="h-6 w-6 text-green-600 mr-2" />
                <h3 className="text-xl font-semibold text-green-800">GC Bazar Assured</h3>
              </div>
              <p className="text-gray-700 text-sm">
                100% money back guaranteed if your valid gift card is not processed. Learn more about our secure process.
              </p>
              <Link to="/terms" className="text-sm text-green-600 hover:underline mt-2 block">
                Learn More
              </Link>
            </div>
          </Card>

          <Card className="p-4 sm:p-6 shadow-lg bg-primary/10 border border-primary">
            <CardTitle className="text-2xl font-bold text-gray-800 mb-4">
              Convert Your {brandName} Gift Card to Cash!
            </CardTitle>
            <p className="text-gray-700 mb-2">
              Get instant cash for your unused {brandName} gift vouchers.
            </p>
            <div className="flex items-center gap-2 mb-6">
              {oldChargePercentage && (
                <span className="text-gray-400 line-through text-lg">({oldChargePercentage}%)</span>
              )}
              <p className="text-lg font-bold text-brand-green">
                {chargePercentage}% Charge Only
              </p>
            </div>
            <Link to="/sell-vouchers">
              <Button className="w-full bg-primary-bright hover:bg-primary-bright-hover text-white text-lg py-3 rounded-lg shadow-md transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2">
                <IndianRupee className="h-5 w-5" />
                Sell This Card
              </Button>
            </Link>
            <p className="text-xs text-gray-600 mt-4 text-center">
              Your payment will be instantly delivered to your UPI or Bank Account.
            </p>
          </Card>
        </div>
      </div>

      {/* Bottom Sections: About, How to Sell, Notes, Features */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-8 mt-8 md:mt-12">
        <Card className="p-4 sm:p-6 shadow-lg">
          <CardTitle className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Info className="h-5 w-5 text-primary" /> About This Gift Card
          </CardTitle>
          <CardContent className="text-gray-700 p-0">
            <p>{aboutText}</p>
          </CardContent>
        </Card>

        <Card className="p-4 sm:p-6 shadow-lg">
          <CardTitle className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-primary" /> How to Sell / Redeem
          </CardTitle>
          <CardContent className="text-gray-700 p-0">
            <ul className="list-disc pl-5 space-y-2">
              {howToSellText.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="p-4 sm:p-6 shadow-lg">
          <CardTitle className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Info className="h-5 w-5 text-primary" /> Things to Note
          </CardTitle>
          <CardContent className="text-gray-700 p-0">
            <ul className="list-disc pl-5 space-y-2">
              {notesText.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="p-4 sm:p-6 shadow-lg">
          <CardTitle className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" /> Card Features
          </CardTitle>
          <CardContent className="text-gray-700 p-0 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {featuresList.map((feature, index) => (
              <div key={index} className="flex items-start gap-3">
                <div className="text-primary flex-shrink-0 mt-1">{feature.icon}</div>
                <div>
                  <p className="font-semibold">{feature.title}</p>
                  <p className="text-sm text-gray-600">{feature.description}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default BrandGiftCardDisplay;