import React from 'react';
import { Link } from 'react-router-dom';
import { IndianRupee, ShieldCheck, Zap } from 'lucide-react';

const CallToActionSection: React.FC = () => {
  const iconsData = [
    { icon: <IndianRupee />, label: "Instant Payouts" },
    { icon: <ShieldCheck />, label: "Secure & Trusted" },
    { icon: <Zap />, label: "Quick Verification" },
  ];

  return (
    <div className="w-full flex flex-col items-center justify-center py-6 md:py-12 bg-white">
      {/* Main Slogan Text */}
      <div className="text-center px-5 md:px-12 mb-8 md:mb-12">
        <h1 className="text-2xl md:text-5xl font-black text-gray-900 mb-3 leading-tight">
          Sell Gift Card Online in India
        </h1>
        <h2 className="text-lg md:text-2xl font-bold text-primary">
          Trusted Gift Cards Buyer
        </h2>
      </div>

      {/* Slogan Icons */}
      <div className="container mx-auto px-4 md:px-12 mb-10 md:mb-16">
        <div className="grid grid-cols-3 gap-2 md:gap-12 max-w-4xl mx-auto">
          {iconsData.map((item, index) => (
            <div key={index} className="flex flex-col items-center text-center p-2 md:p-6">
              <div className="text-primary mb-3 h-8 w-8 md:h-14 md:w-14 flex items-center justify-center bg-primary/5 rounded-2xl p-1.5 md:p-3">
                {React.cloneElement(item.icon as React.ReactElement, { className: "h-full w-full" })}
              </div>
              <p className="text-gray-800 font-bold text-[10px] md:text-base uppercase tracking-tight md:tracking-normal">
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-row justify-center gap-4 w-full max-w-2xl px-5">
        <Link to="/sell-vouchers" className="flex-1 group">
          <div className="flex items-center justify-center gap-3 p-4 rounded-2xl shadow-lg bg-primary-bright text-white hover:bg-primary-bright-hover transition-all duration-300 transform hover:scale-105 h-14 md:h-16">
            <div className="flex items-center justify-center h-8 w-8 md:h-10 md:w-10 rounded-full bg-white/20 group-hover:scale-110 transition-transform duration-300">
              <IndianRupee className="h-4 w-4 md:h-5 md:w-5 text-white" />
            </div>
            <span className="text-base md:text-xl font-black font-display tracking-[0.15em]">SELL VOUCHERS</span>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default CallToActionSection;