import React from 'react';
import { FileText, Search, CheckCircle, IndianRupee, ShieldCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const HowItWorks = () => {
  const steps = [
    {
      icon: <FileText size={40} className="text-primary" />,
      title: "Submit Details",
      description: "Fill out our simple form with your voucher details.",
    },
    {
      icon: <Search size={40} className="text-primary" />,
      title: "Verification",
      description: "Our team verifies your gift voucher details and checks expiry dates.",
    },
    {
      icon: <CheckCircle size={40} className="text-primary" />,
      title: "Approval",
      description: "Once verified, we approve your gift voucher for a quick redemption.",
    },
    {
      icon: <IndianRupee size={40} className="text-primary" />,
      title: "Get Paid",
      description: "Receive instant payment directly to your bank and UPI.",
    },
  ];

  const stats = [
    { label: "Processing Time", value: "24 Hours" },
    { label: "Payout Rate", value: "80-95%" },
    { label: "Secure", value: "100%", icon: <ShieldCheck size={20} className="text-green-500 ml-1.5" /> },
  ];

  return (
    <section id="how-it-works" className="py-12 md:py-24 bg-gray-50">
      <div className="container mx-auto px-5 md:px-12 text-center">
        <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-4">How GC Bazar Works</h2>
        <p className="text-base md:text-lg text-gray-600 mb-12 md:mb-20 max-w-2xl mx-auto leading-relaxed">
          Selling your gift vouchers is simple and secure. Follow these 4 easy steps to convert your vouchers into cash.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 mb-16 md:mb-24">
          {steps.map((step, index) => (
            <Card key={index} className="flex flex-col items-center p-8 text-center shadow-md hover:shadow-xl transition-all duration-300 border-none rounded-3xl bg-white">
              <div className="mb-6 p-4 bg-primary/5 rounded-2xl">{step.icon}</div>
              <CardTitle className="text-lg md:text-xl font-black mb-3 text-gray-900">
                STEP {index + 1}: {step.title}
              </CardTitle>
              <CardContent className="text-sm md:text-base text-gray-600 p-0 leading-relaxed">
                {step.description}
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8 max-w-5xl mx-auto">
          {stats.map((stat, index) => (
            <Card key={index} className="p-6 md:p-8 text-center bg-white shadow-sm border-none rounded-2xl flex flex-col items-center justify-center">
              <CardTitle className="text-2xl md:text-4xl font-black text-primary mb-2 flex items-center justify-center">
                {stat.value}
                {stat.icon && stat.icon}
              </CardTitle>
              <CardContent className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-widest p-0">
                {stat.label}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;