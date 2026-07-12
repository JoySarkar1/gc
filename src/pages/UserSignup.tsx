"use client";

import React, { useState, useEffect, startTransition, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useSupabase } from '@/components/SessionContextProvider';
import { toast } from 'sonner';
import Seo from '@/components/Seo';
import Layout from '@/components/Layout';
import LoadingSpinner from '@/components/LoadingSpinner';
import { CheckCircle, UserPlus, ShieldCheck, LogIn, Eye, EyeOff, User, Mail, Phone, Lock, ArrowRight, Sparkles } from 'lucide-react';
import { disposableDomains } from '@/utils/disposableEmailDomains';
import { Badge } from '@/components/ui/badge';

const signupSchema = z.object({
  full_name: z.string().min(1, { message: "Full Name is required." }),
  email: z.string().email({ message: "Invalid email address." })
    .refine((email) => {
      const domain = email.split('@')[1];
      return !disposableDomains.includes(domain);
    }, {
      message: "Disposable email domains are not allowed.",
    }),
  phone_number: z.string().regex(/^\+?\d{10,15}$/, { message: "Invalid mobile number format." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
  confirmPassword: z.string().min(6, { message: "Confirm Password must be at least 6 characters." }),
  company_name: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type SignupFormValues = z.infer<typeof signupSchema>;

const UserSignup: React.FC = () => {
  const { supabase } = useSupabase();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [signupSuccess, setSignupSuccess] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const turnstileWidgetRef = useRef<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;
    if (!siteKey) return;

    const renderWidget = () => {
      const widgetContainer = document.getElementById('turnstile-signup-widget');
      if (window.turnstile && widgetContainer && !turnstileWidgetRef.current) {
        try {
          turnstileWidgetRef.current = window.turnstile.render(widgetContainer, {
            sitekey: siteKey,
            callback: (token: string) => setTurnstileToken(token),
            "error-callback": () => {
              setTurnstileToken(null);
              toast.error("Security check failed.");
            },
            "expired-callback": () => {
              setTurnstileToken(null);
              if (turnstileWidgetRef.current) window.turnstile.reset(turnstileWidgetRef.current);
            },
          });
        } catch (e) {
          console.error("Turnstile render error:", e);
        }
      }
    };

    const interval = setInterval(() => {
      if (window.turnstile) {
        clearInterval(interval);
        renderWidget();
      }
    }, 50);

    return () => clearInterval(interval);
  }, []);

  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      full_name: "",
      email: "",
      phone_number: "",
      password: "",
      confirmPassword: "",
      company_name: "",
    },
  });

  const onSubmit = async (values: SignupFormValues) => {
    if (!turnstileToken) {
      toast.error("Please complete the security check.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          turnstileToken: turnstileToken,
        }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Signup failed");

      setUserEmail(values.email);
      setSignupSuccess(true);
      toast.success("Account created!", {
        description: "Check your email for a verification link.",
      });

    } catch (error: any) {
      toast.error("Signup failed", { description: error.message });
    } finally {
      setLoading(false);
      setTurnstileToken(null); 
      if (turnstileWidgetRef.current && window.turnstile) {
        window.turnstile.reset(turnstileWidgetRef.current);
      }
    }
  };

  return (
    <Layout>
      <Seo
        title="Create Account | GC BAZAR - Your Gift Card Selling Store"
        description="Join GC Bazar to sell your gift cards for instant cash and track your submissions securely."
        canonicalUrl="https://www.gcbazar.in/signup"
      />
      <div className="min-h-[calc(100vh-150px)] flex items-center justify-center bg-slate-50/50 py-12 px-4 relative overflow-hidden">
        {/* Decorative Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
          <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-secondary/5 rounded-full blur-3xl" />
        </div>

        <Card className="w-full max-w-md shadow-2xl border-none rounded-[2.5rem] overflow-hidden bg-white relative z-10">
          <CardHeader className="text-center bg-slate-50/50 p-6 md:p-8 border-b border-slate-100 relative">
            <div className="absolute top-4 right-4">
              <Badge className="bg-secondary/10 text-secondary border-none text-[8px] font-black uppercase tracking-widest px-2 py-0.5">JOIN US</Badge>
            </div>
            <div className="mx-auto w-14 h-14 bg-white rounded-2xl flex items-center justify-center mb-4 shadow-sm border border-slate-100">
              <UserPlus className="h-7 w-7 text-primary" />
            </div>
            <CardTitle className="text-3xl font-black text-slate-900 tracking-[0.15em] font-display uppercase leading-none">
              Join <span className="text-primary">GC Bazar</span>
            </CardTitle>
            <CardDescription className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em] mt-1">
              Start Converting Vouchers to Cash
            </CardDescription>
          </CardHeader>
          
          <CardContent className="p-8 md:p-10">
            {signupSuccess ? (
              <div className="text-center space-y-8 py-4 animate-in fade-in zoom-in duration-500">
                <div className="relative mx-auto w-24 h-24">
                  <div className="absolute inset-0 bg-green-500/20 rounded-full animate-ping" />
                  <div className="relative w-24 h-24 bg-green-50 rounded-full flex items-center justify-center border-4 border-white shadow-xl">
                    <CheckCircle className="h-12 w-12 text-green-500" />
                  </div>
                </div>
                <div className="space-y-3">
                  <h3 className="text-2xl font-black text-slate-900 uppercase font-display">Verify Your Email</h3>
                  <p className="text-slate-500 font-bold text-sm leading-relaxed">
                    We've sent a secure link to <span className="text-primary">{userEmail}</span>. 
                    Please click it to activate your account.
                  </p>
                </div>
                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Pro Tip</p>
                  <p className="text-xs text-slate-600 font-medium">Check your spam folder if you don't see it in a few minutes.</p>
                </div>
                <Button asChild className="w-full h-14 rounded-2xl bg-slate-900 text-white font-black uppercase tracking-widest shadow-xl">
                  <Link to="/login">Back to Login</Link>
                </Button>
              </div>
            ) : (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                  <FormField
                    control={form.control}
                    name="full_name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Full Name</FormLabel>
                        <FormControl>
                          <div className="relative group">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300 group-focus-within:text-primary transition-colors" />
                            <Input placeholder="John Doe" {...field} className="pl-12 h-12 rounded-xl border-slate-100 bg-slate-50/50 focus:bg-white focus:ring-primary/20 focus:border-primary transition-all text-sm font-bold" disabled={loading} />
                          </div>
                        </FormControl>
                        <FormMessage className="text-[10px] font-bold" />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Email Address</FormLabel>
                        <FormControl>
                          <div className="relative group">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300 group-focus-within:text-primary transition-colors" />
                            <Input type="email" placeholder="name@example.com" {...field} className="pl-12 h-12 rounded-xl border-slate-100 bg-slate-50/50 focus:bg-white focus:ring-primary/20 focus:border-primary transition-all text-sm font-bold" disabled={loading} />
                          </div>
                        </FormControl>
                        <FormMessage className="text-[10px] font-bold" />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="phone_number"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">WhatsApp Number</FormLabel>
                        <FormControl>
                          <div className="relative group">
                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300 group-focus-within:text-primary transition-colors" />
                            <Input type="tel" placeholder="+91" {...field} className="pl-12 h-12 rounded-xl border-slate-100 bg-slate-50/50 focus:bg-white focus:ring-primary/20 focus:border-primary transition-all text-sm font-bold" disabled={loading} />
                          </div>
                        </FormControl>
                        <FormMessage className="text-[10px] font-bold" />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Create Password</FormLabel>
                        <FormControl>
                          <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300 group-focus-within:text-primary transition-colors" />
                            <Input type={showPassword ? "text" : "password"} placeholder="••••••••" {...field} className="pl-12 pr-12 h-12 rounded-xl border-slate-100 bg-slate-50/50 focus:bg-white focus:ring-primary/20 focus:border-primary transition-all text-sm font-bold" disabled={loading} />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500 transition-colors">
                              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage className="text-[10px] font-bold" />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="confirmPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Confirm Password</FormLabel>
                        <FormControl>
                          <div className="relative group">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300 group-focus-within:text-primary transition-colors" />
                            <Input type={showConfirmPassword ? "text" : "password"} placeholder="••••••••" {...field} className="pl-12 pr-12 h-12 rounded-xl border-slate-100 bg-slate-50/50 focus:bg-white focus:ring-primary/20 focus:border-primary transition-all text-sm font-bold" disabled={loading} />
                            <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500 transition-colors">
                              {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage className="text-[10px] font-bold" />
                      </FormItem>
                    )}
                  />
                  
                  <div className="absolute left-0 top-0 w-0 h-0 overflow-hidden opacity-0 pointer-events-none">
                    <Input type="text" {...form.register("company_name")} tabIndex={-1} autoComplete="off" />
                  </div>

                  <div className="flex justify-center py-2">
                    <div id="turnstile-signup-widget"></div>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full h-14 rounded-2xl bg-primary-bright hover:bg-primary-bright-hover text-white font-black text-base uppercase tracking-widest shadow-xl shadow-primary/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2" 
                    disabled={loading}
                  >
                    {loading ? (
                      <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        Create Account <ArrowRight className="h-5 w-5" />
                      </>
                    )}
                  </Button>
                </form>
              </Form>
            )}
            
            {!signupSuccess && (
              <div className="mt-10 text-center space-y-8">
                <div className="relative">
                  <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100"></span></div>
                  <div className="relative flex justify-center text-[10px] uppercase"><span className="bg-white px-4 text-slate-400 font-black tracking-[0.3em]">Already a member?</span></div>
                </div>
                
                <Link to="/login" className="block group">
                  <Button variant="outline" className="w-full h-14 rounded-2xl border-2 border-primary/10 text-primary font-black uppercase tracking-widest hover:bg-primary/5 hover:border-primary/30 transition-all">
                    <LogIn className="mr-2 h-5 w-5" /> Sign In to Account
                  </Button>
                </Link>
                
                <div className="flex items-center justify-center gap-2 text-[9px] font-black text-slate-400 uppercase tracking-[0.15em]">
                  <ShieldCheck className="h-4 w-4 text-green-500" />
                  <span>Secure 256-bit encrypted signup</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default UserSignup;