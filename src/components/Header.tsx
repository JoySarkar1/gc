"use client";

import React, { startTransition } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Instagram, Youtube, Menu, ChevronDown, UserCircle2, LogOut, 
  Home, ShoppingBag, Info, BookOpen, Mail, FileText, ShieldCheck 
} from 'lucide-react';
import { FaTelegram, FaWhatsapp } from 'react-icons/fa';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useSupabase } from '@/components/SessionContextProvider';
import { allBrands } from '@/data/brandData';
import { toast } from 'sonner';
import AuthDropdown from './AuthDropdown';
import { cn } from '@/lib/utils';

const Header = () => {
  const { session, userRole, supabase } = useSupabase();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-100 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="container mx-auto px-4 md:px-12 h-16 md:h-20 flex items-center justify-between">
        {/* Logo and Title */}
        <Link to="/" className="flex items-center gap-2 sm:gap-3 group transition-transform hover:scale-[1.02]">
          <img 
            src="/logo.png?v=2" 
            alt="GC BAZAR Logo" 
            className="h-12 w-auto sm:h-16 drop-shadow-sm"
            width="64"
            height="64"
            loading="eager" 
          />
          <div className="flex flex-col">
            <span className="text-lg md:text-2xl font-black text-logo-primary leading-none tracking-tight">BAZAR</span>
            <span className="text-[7px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest">YOUR GIFT CARD SELLING STORE</span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-8">
          <ul className="flex items-center gap-6">
            <li>
              <Link to="/" className="text-sm font-bold text-slate-600 hover:text-primary transition-colors relative group py-2">
                Home
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
              </Link>
            </li>
            <li>
              <Link to="/sell-vouchers" className="text-sm font-bold text-slate-600 hover:text-primary transition-colors relative group py-2">
                Sell Vouchers
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
              </Link>
            </li>
            <li>
              <Link to="/blog" className="text-sm font-bold text-slate-600 hover:text-primary transition-colors relative group py-2">
                Blog
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
              </Link>
            </li>
            <li>
              <Link to="/terms" className="text-sm font-bold text-slate-600 hover:text-primary transition-colors relative group py-2">
                Terms
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full" />
              </Link>
            </li>
            <li>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="text-sm font-bold text-slate-600 hover:text-primary hover:bg-transparent flex items-center gap-1 h-auto p-0">
                    Brands <ChevronDown className="h-4 w-4 opacity-50" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-48 p-2 rounded-xl shadow-xl border-slate-100">
                  {allBrands.map((brand) => (
                    <DropdownMenuItem key={brand.name} asChild>
                      <Link to={brand.path} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors">
                        {brand.name}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </li>
          </ul>
          
          <div className="h-6 w-px bg-slate-200 mx-2" />
          
          <AuthDropdown />
        </nav>

        {/* Right side: Socials & Mobile Menu */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Desktop Socials */}
          <div className="hidden lg:flex items-center gap-2">
            <a href="https://wa.me/918918384343" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full bg-green-50 text-green-600 hover:bg-green-100 transition-all hover:scale-110" title="WhatsApp">
              <FaWhatsapp className="h-5 w-5" />
            </a>
            <a href="https://t.me/GcBazar" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full bg-blue-50 text-blue-600 hover:bg-blue-100 transition-all hover:scale-110" title="Telegram">
              <FaTelegram className="h-5 w-5" />
            </a>
            <a href="https://www.instagram.com/gc.baazar/" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full bg-pink-50 text-pink-600 hover:bg-pink-100 transition-all hover:scale-110" title="Instagram">
              <Instagram className="h-5 w-5" />
            </a>
            <a href="https://www.youtube.com/@gcbazar" target="_blank" rel="noopener noreferrer" className="p-2 rounded-full bg-red-50 text-red-600 hover:bg-red-100 transition-all hover:scale-110" title="YouTube">
              <Youtube className="h-5 w-5" />
            </a>
          </div>

          {/* Mobile Auth & Menu */}
          <div className="flex lg:hidden items-center gap-2">
            <AuthDropdown />
            
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-slate-100 border border-slate-100">
                  <Menu className="h-6 w-6 text-slate-700" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] p-0 flex flex-col border-r-0">
                <div className="p-8 border-b bg-slate-50/50">
                  <Link to="/" className="flex flex-col items-center gap-2">
                    <img src="/logo.png?v=2" alt="Logo" className="h-16 w-auto" />
                    <div className="text-center">
                      <span className="block text-2xl font-black text-logo-primary tracking-tight">BAZAR</span>
                      <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">YOUR GIFT CARD SELLING STORE</span>
                    </div>
                  </Link>
                </div>

                <div className="flex-grow overflow-y-auto py-6 px-4">
                  <nav className="space-y-1">
                    <Link to="/" className="flex items-center gap-4 px-5 py-3.5 rounded-xl text-slate-700 hover:bg-slate-50 font-bold transition-colors">
                      <Home className="h-5 w-5 text-primary" /> Home
                    </Link>
                    <Link to="/sell-vouchers" className="flex items-center gap-4 px-5 py-3.5 rounded-xl text-slate-700 hover:bg-slate-50 font-bold transition-colors">
                      <ShoppingBag className="h-5 w-5 text-primary" /> Sell Vouchers
                    </Link>
                    <Link to="/blog" className="flex items-center gap-4 px-5 py-3.5 rounded-xl text-slate-700 hover:bg-slate-50 font-bold transition-colors">
                      <BookOpen className="h-5 w-5 text-primary" /> Blog
                    </Link>
                    <Link to="/terms" className="flex items-center gap-4 px-5 py-3.5 rounded-xl text-slate-700 hover:bg-slate-50 font-bold transition-colors">
                      <FileText className="h-5 w-5 text-primary" /> Terms & Conditions
                    </Link>
                    
                    <div className="pt-6 pb-2 px-5">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Popular Brands</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2 px-2">
                      {allBrands.slice(0, 4).map((brand) => (
                        <Link key={brand.name} to={brand.path} className="px-4 py-3 rounded-xl bg-slate-50 text-slate-600 text-xs font-bold text-center hover:bg-slate-100 transition-colors">
                          {brand.name}
                        </Link>
                      ))}
                    </div>

                    <div className="mt-8 pt-6 border-t border-slate-100 space-y-1">
                      <Link to="/contact" className="flex items-center gap-4 px-5 py-3.5 rounded-xl text-slate-700 hover:bg-slate-50 font-bold transition-colors">
                        <Mail className="h-5 w-5 text-primary" /> Contact Us
                      </Link>
                    </div>
                  </nav>
                </div>

                <div className="p-8 border-t bg-slate-50/50">
                  <div className="flex justify-center gap-6 mb-4">
                    <a href="https://wa.me/918918384343" target="_blank" rel="noopener noreferrer" className="text-green-600"><FaWhatsapp className="h-6 w-6" /></a>
                    <a href="https://t.me/GcBazar" target="_blank" rel="noopener noreferrer" className="text-blue-600"><FaTelegram className="h-6 w-6" /></a>
                    <a href="https://www.instagram.com/gc.baazar/" target="_blank" rel="noopener noreferrer" className="text-pink-600"><Instagram className="h-6 w-6" /></a>
                    <a href="https://www.youtube.com/@gcbazar" target="_blank" rel="noopener noreferrer" className="text-red-600"><Youtube className="h-6 w-6" /></a>
                  </div>
                  <p className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">© 2026 FLEEQ MARKETPLACE</p>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;