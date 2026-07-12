"use client";

import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Instagram, Youtube, MapPin, ShieldCheck, 
  ArrowRight, Mail, Phone, MessageSquare,
  ExternalLink, Globe, Clock
} from 'lucide-react';
import { FaWhatsapp, FaCcVisa, FaCcMastercard, FaTelegram } from 'react-icons/fa';
import { allBrands } from '@/data/brandData';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-950 text-slate-400 pt-12 md:pt-20 pb-10 px-6 md:px-12 border-t border-white/5">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 mb-12 md:mb-20">
          
          {/* 1. Brand & Socials */}
          <div className="lg:col-span-4 space-y-6 md:space-y-8">
            <Link to="/" className="inline-flex flex-col gap-2 group">
              <div className="flex items-center gap-3">
                <img
                  src="/logo.png?v=2"
                  alt="GC BAZAR Logo"
                  className="h-14 md:h-20 w-auto transition-transform duration-500 group-hover:scale-110"
                  width="80"
                  height="80"
                  loading="lazy"
                />
                <div className="flex flex-col">
                  <span className="text-2xl md:text-3xl font-black text-white tracking-tighter">BAZAR</span>
                  <span className="text-[8px] md:text-[9px] font-black text-primary uppercase tracking-[0.25em]">YOUR GIFT CARD SELLING STORE</span>
                </div>
              </div>
            </Link>
            {/* Hidden on mobile to save space */}
            <p className="hidden md:block text-sm leading-relaxed max-w-sm text-slate-400 font-medium">
              India's most trusted destination for gift card liquidation. We provide a secure, transparent, and lightning-fast platform to convert your unused vouchers into instant liquidity via UPI or Bank Transfer.
            </p>
            <div className="flex items-center gap-3">
              {[
                { icon: <FaWhatsapp size={18} />, href: "https://wa.me/918918384343", color: "hover:bg-green-600", label: "WhatsApp" },
                { icon: <FaTelegram size={18} />, href: "https://t.me/GcBazar", color: "hover:bg-blue-500", label: "Telegram" },
                { icon: <Instagram size={18} />, href: "https://www.instagram.com/gc.baazar/", color: "hover:bg-pink-600", label: "Instagram" },
                { icon: <Youtube size={18} />, href: "https://www.youtube.com/@gcbazar", color: "hover:bg-red-600", label: "YouTube" },
              ].map((social, i) => (
                <a 
                  key={i}
                  href={social.href} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className={cn(
                    "w-9 h-9 md:w-10 md:h-10 rounded-xl bg-slate-900 flex items-center justify-center text-slate-400 hover:text-white transition-all duration-300 border border-white/5",
                    social.color
                  )}
                  aria-label={social.label}
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          {/* 2. Quick Links */}
          <div className="lg:col-span-2 space-y-4 md:space-y-6">
            <h3 className="text-[10px] md:text-[11px] font-black text-white uppercase tracking-[0.2em] flex items-center gap-2">
              <div className="w-1 h-3 md:h-4 bg-primary rounded-full" />
              Navigation
            </h3>
            <ul className="grid grid-cols-2 md:grid-cols-1 gap-3 md:gap-4">
              {[
                { name: "Home", path: "/" },
                { name: "Sell Vouchers", path: "/sell-vouchers" },
                { name: "Our Blog", path: "/blog" },
                { name: "Contact Us", path: "/contact" },
                { name: "Login", path: "/login" },
              ].map((link) => (
                <li key={link.name}>
                  <Link to={link.path} className="text-xs md:text-sm font-bold hover:text-primary transition-colors flex items-center gap-2 group">
                    <ArrowRight className="hidden md:block h-3 w-3 opacity-0 -ml-4 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 text-primary" />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 3. Popular Brands - Hidden on mobile */}
          <div className="hidden lg:block lg:col-span-3 space-y-6">
            <h3 className="text-[11px] font-black text-white uppercase tracking-[0.2em] flex items-center gap-2">
              <div className="w-1 h-4 bg-primary rounded-full" />
              We Buy Vouchers
            </h3>
            <ul className="grid grid-cols-1 gap-4">
              {allBrands.slice(0, 6).map((brand) => (
                <li key={brand.name}>
                  <Link to={brand.path} className="text-sm font-bold hover:text-primary transition-colors flex items-center gap-2 group">
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-800 group-hover:bg-primary transition-colors" />
                    {brand.name}
                    {brand.name === "Amazon Pay" && <Badge className="ml-auto bg-primary/10 text-primary border-none text-[8px] font-black px-1.5 py-0">BEST RATE</Badge>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 4. Contact & Support */}
          <div className="lg:col-span-3 space-y-4 md:space-y-6">
            <h3 className="text-[10px] md:text-[11px] font-black text-white uppercase tracking-[0.2em] flex items-center gap-2">
              <div className="w-1 h-3 md:h-4 bg-primary rounded-full" />
              Support
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4 md:gap-5">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-slate-900 rounded-lg border border-white/5">
                  <Mail className="h-3.5 w-3.5 md:h-4 md:w-4 text-primary" />
                </div>
                <div>
                  <p className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Email</p>
                  <a href="mailto:support@gcbazar.in" className="text-xs md:text-sm font-bold text-slate-300 hover:text-primary transition-colors">support@gcbazar.in</a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-slate-900 rounded-lg border border-white/5">
                  <MessageSquare className="h-3.5 w-3.5 md:h-4 md:w-4 text-primary" />
                </div>
                <div>
                  <p className="text-[9px] md:text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">WhatsApp</p>
                  <a href="https://wa.me/918918384343" target="_blank" rel="noopener noreferrer" className="text-xs md:text-sm font-bold text-slate-300 hover:text-primary transition-colors">+91 8918384343</a>
                </div>
              </div>
              {/* Hidden on mobile */}
              <div className="hidden md:flex items-start gap-3">
                <div className="p-2 bg-slate-900 rounded-lg border border-white/5">
                  <MapPin className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Location</p>
                  <p className="text-sm font-bold text-slate-300">Berhampore, West Bengal, India</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Trust & Payouts Bar */}
        <div className="py-6 md:py-8 border-y border-white/5 flex flex-col lg:flex-row justify-between items-center gap-6 md:gap-8">
          <div className="flex flex-wrap justify-center gap-6 md:gap-8 items-center">
            <div className="flex items-center gap-2 md:gap-3">
              <ShieldCheck className="h-6 w-6 md:h-8 md:w-8 text-primary opacity-80" />
              <div>
                <p className="text-[10px] md:text-xs font-black text-white uppercase tracking-widest">100% Secure</p>
                <p className="text-[8px] md:text-[10px] font-bold text-slate-500 uppercase">Encrypted</p>
              </div>
            </div>
            <div className="h-6 md:h-8 w-px bg-white/5 hidden sm:block" />
            <div className="flex items-center gap-2 md:gap-3">
              <Clock className="h-6 w-6 md:h-8 md:w-8 text-primary opacity-80" />
              <div>
                <p className="text-[10px] md:text-xs font-black text-white uppercase tracking-widest">Fast Payouts</p>
                <p className="text-[8px] md:text-[10px] font-bold text-slate-500 uppercase">5-15 Minutes</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center lg:items-end gap-2 md:gap-3">
            <p className="text-[8px] md:text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Accepted Payouts</p>
            <div className="flex items-center gap-4 md:gap-5 grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-all duration-500">
              <img src="/images/upi.png" alt="UPI" className="h-3.5 md:h-5 w-auto" />
              <img src="/images/rupay.webp" alt="RuPay" className="h-3.5 md:h-5 w-auto" />
              <FaCcVisa className="h-4 md:h-6 w-auto" />
              <FaCcMastercard className="h-4 md:h-6 w-auto" />
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 md:pt-10 flex flex-col md:flex-row justify-between items-center gap-4 md:gap-6">
          <div className="flex flex-col md:flex-row items-center gap-1 md:gap-6">
            <p className="text-[9px] md:text-[10px] font-bold uppercase tracking-widest text-slate-600">© {currentYear} FLEEQ MARKETPLACE</p>
          </div>
          
          <div className="flex items-center gap-4 md:gap-6">
            <Link to="/terms" className="text-[9px] md:text-[10px] font-black text-slate-500 hover:text-primary uppercase tracking-widest transition-colors">Terms</Link>
            <Link to="/privacy-policy" className="text-[9px] md:text-[10px] font-black text-slate-500 hover:text-primary uppercase tracking-widest transition-colors">Privacy</Link>
            <Link to="/refund-policy" className="text-[9px] md:text-[10px] font-black text-slate-500 hover:text-primary uppercase tracking-widest transition-colors">Refunds</Link>
            <Link to="/delete-account" className="text-[9px] md:text-[10px] font-black text-slate-500 hover:text-primary uppercase tracking-widest transition-colors">Delete Account</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;