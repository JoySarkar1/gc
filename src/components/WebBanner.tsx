import React from 'react';
// Removed unused imports as the new banner is a static image
// import { Link } from 'react-router-dom';
// import { LocateFixed, IndianRupee, Gift, ShieldCheck, Zap } from 'lucide-react';

const WebBanner: React.FC = () => {
  return (
    <div className="w-full bg-white flex items-center justify-center py-0 md:py-0">
      <img
        src="/images/web-banner-gc.webp"
        alt="Sell Gift Cards in Minutes - GC Bazar. We buy Amazon Pay, Flipkart, Jiomart, Myntra, Nykaa. Contact us at +91 8918384343 or www.gcbazar.in"
        className="w-full h-auto object-cover" // Changed to h-auto for all screen sizes
        width="1920" // Original image width
        height="1080" // Original image height
        loading="eager" // Prioritize loading for the main banner
        // Removed fetchPriority prop to resolve React warning
      />
    </div>
  );
};

export default WebBanner;