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
import { LogIn, UserPlus, ShieldCheck, Eye, EyeOff, Mail, Lock, ArrowRight, Sparkles } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from '@/components/ui/badge';

const loginSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(1, { message: "Password is required." }),
});

const forgotPasswordSchema = z.object({
  email: z.string().email({ message: "Please enter a valid email address." }),
});

type LoginFormValues = z.infer<typeof loginSchema>;
type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

/**
 * Normalizes an email address to prevent variants from being used as unique accounts.
 */
function normalizeEmail(email: string): string {
  const parts = email.toLowerCase().trim().split('@');
  if (parts.length !== 2) return email.toLowerCase().trim();
  
  let [local, domain] = parts;
  
  // Remove sub-addressing
  local = local.split('+')[0];

  if (domain === 'gmail.com' || domain === 'googlemail.com') {
    domain = 'gmail.com';
    local = local.replace(/\./g, '');
  }
  
  return `${local}@${domain}`;
}

const UserLogin: React.FC = () => {
  const { supabase, session, loadingSession, userProfile, userAccountStatus } = useSupabase();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isForgotDialogOpen, setIsForgotDialogOpen] = useState(false);
  const [isSendingReset, setIsSendingReset] = useState(false);
  
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const turnstileWidgetRef = useRef<string | null>(null);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const forgotForm = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  useEffect(() => {
    const scriptId = 'cloudflare-turnstile-script';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
      script.id = scriptId;
      script.async = true;
      script.defer = true;
      document.body.appendChild(script);
    }
  }, []);

  useEffect(() => {
    if (!isForgotDialogOpen) {
      if (turnstileWidgetRef.current && window.turnstile) {
        window.turnstile.reset(turnstileWidgetRef.current);
        turnstileWidgetRef.current = null;
      }
      setTurnstileToken(null);
      return;
    }

    const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;
    if (!siteKey) return;

    const renderWidget = () => {
      const widgetContainer = document.getElementById('turnstile-forgot-widget');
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

    const timeoutId = setTimeout(() => {
      const interval = setInterval(() => {
        if (window.turnstile && document.getElementById('turnstile-forgot-widget')) {
          clearInterval(interval);
          renderWidget();
        }
      }, 100);
      setTimeout(() => clearInterval(interval), 5000);
    }, 200);

    return () => clearTimeout(timeoutId);
  }, [isForgotDialogOpen]);

  useEffect(() => {
    if (!loadingSession && session) {
      if (userAccountStatus === 'banned') {
        toast.error('Account suspended', { description: 'Your account has been terminated. Please contact support.' });
      } else if (userProfile) {
        startTransition(() => navigate('/profile', { replace: true }));
      }
    }
  }, [session, loadingSession, userProfile, userAccountStatus, navigate]);

  const onSubmit = async (values: LoginFormValues) => {
    setLoading(true);
    try {
      const normalizedEmail = normalizeEmail(values.email);
      const { data, error } = await supabase.auth.signInWithPassword({ 
        email: normalizedEmail, 
        password: values.password 
      });
      
      if (error) throw error;

      if (data.user) {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('account_status')
          .eq('id', data.user.id)
          .single();

        if (profileData?.account_status === 'banned') {
          await supabase.auth.signOut();
          toast.error('Login failed', { description: 'This account has been suspended.' });
          setLoading(false);
          return;
        }
      }

      toast.success('Welcome back to GC Bazar!');
    } catch (error: any) {
      toast.error('Login failed', { description: error.message || 'Invalid credentials.' });
    } finally {
      setLoading(false);
    }
  };

  const onForgotSubmit = async (values: ForgotPasswordFormValues) => {
    if (!turnstileToken) {
      toast.error("Please complete the security check.");
      return;
    }

    setIsSendingReset(true);
    try {
      const response = await fetch("/api/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: values.email, turnstileToken }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Failed to send reset link.");

      toast.success("Reset link sent!", { description: "Check your inbox for instructions." });
      setIsForgotDialogOpen(false);
      forgotForm.reset();
    } catch (error: any) {
      toast.error("Error", { description: error.message });
    } finally {
      setIsSendingReset(false);
      setTurnstileToken(null);
    }
  };

  if (loadingSession) return <LoadingSpinner />;

  return (
    <Layout>
      <Seo
        title="Login | GC BAZAR - Your Gift Card Selling Store"
        description="Access your GC Bazar account to sell gift cards and track your payouts securely."
        canonicalUrl="https://www.gcbazar.in/login"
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
              <Badge className="bg-primary/10 text-primary border-none text-[8px] font-black uppercase tracking-widest px-2 py-0.5">SECURE</Badge>
            </div>
            <div className="mx-auto w-14 h-14 bg-white rounded-2xl flex items-center justify-center mb-4 shadow-sm border border-slate-100">
              <img src="/logo.png" alt="GC Bazar" className="h-8 w-auto" />
            </div>
            <CardTitle className="text-4xl font-black text-slate-900 tracking-[0.15em] font-display uppercase leading-none">
              Welcome <span className="text-primary">Back</span>
            </CardTitle>
            <CardDescription className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em] mt-1">
              Access Your GC Bazar Account
            </CardDescription>
          </CardHeader>
          
          <CardContent className="p-8 md:p-10">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Email Address</FormLabel>
                      <FormControl>
                        <div className="relative group">
                          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors">
                            <Mail className="h-5 w-5" />
                          </div>
                          <Input 
                            placeholder="name@example.com" 
                            {...field} 
                            className="pl-12 h-14 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white focus:ring-primary/20 focus:border-primary transition-all text-sm font-bold" 
                            disabled={loading} 
                          />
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
                      <div className="flex items-center justify-between px-1">
                        <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Password</FormLabel>
                        <button type="button" onClick={() => setIsForgotDialogOpen(true)} className="text-[10px] font-black text-primary hover:text-primary-dark uppercase tracking-widest transition-colors">
                          Forgot?
                        </button>
                      </div>
                      <FormControl>
                        <div className="relative group">
                          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors">
                            <Lock className="h-5 w-5" />
                          </div>
                          <Input 
                            type={showPassword ? "text" : "password"} 
                            placeholder="••••••••" 
                            {...field} 
                            className="pl-12 pr-12 h-14 rounded-2xl border-slate-100 bg-slate-50/50 focus:bg-white focus:ring-primary/20 focus:border-primary transition-all text-sm font-bold" 
                            disabled={loading} 
                          />
                          <button 
                            type="button" 
                            onClick={() => setShowPassword(!showPassword)} 
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-slate-500 transition-colors"
                          >
                            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage className="text-[10px] font-bold" />
                    </FormItem>
                  )}
                />
                <Button 
                  type="submit" 
                  className="w-full h-14 rounded-2xl bg-primary-bright hover:bg-primary-bright-hover text-white font-black text-base uppercase tracking-widest shadow-xl shadow-primary/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2" 
                  disabled={loading}
                >
                  {loading ? (
                    <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      Sign In <ArrowRight className="h-5 w-5" />
                    </>
                  )}
                </Button>
              </form>
            </Form>
            
            <div className="mt-10 text-center space-y-8">
              <div className="relative">
                <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100"></span></div>
                <div className="relative flex justify-center text-[10px] uppercase"><span className="bg-white px-4 text-slate-400 font-black tracking-[0.3em]">New to GC Bazar?</span></div>
              </div>
              
              <Link to="/signup" className="block group">
                <Button variant="outline" className="w-full h-14 rounded-2xl border-2 border-primary/10 text-primary font-black uppercase tracking-widest hover:bg-primary/5 hover:border-primary/30 transition-all">
                  <UserPlus className="mr-2 h-5 w-5" /> Create Free Account
                </Button>
              </Link>
              
              <div className="flex items-center justify-center gap-2 text-[9px] font-black text-slate-400 uppercase tracking-[0.15em]">
                <ShieldCheck className="h-4 w-4 text-green-500" />
                <span>Bank-grade 256-bit encryption</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={isForgotDialogOpen} onOpenChange={setIsForgotDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-[2rem] p-8">
          <DialogHeader>
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <DialogTitle className="text-2xl font-black tracking-tight uppercase font-display">Reset Password</DialogTitle>
            <DialogDescription className="font-bold text-slate-400 text-xs uppercase tracking-widest">
              We'll send a secure link to your email
            </DialogDescription>
          </DialogHeader>
          <Form {...forgotForm}>
            <form onSubmit={forgotForm.handleSubmit(onForgotSubmit)} className="space-y-6 py-4">
              <FormField
                control={forgotForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-slate-400">Email Address</FormLabel>
                    <FormControl>
                      <Input placeholder="name@example.com" {...field} className="h-12 rounded-xl border-slate-100 font-bold" disabled={isSendingReset} />
                    </FormControl>
                    <FormMessage className="text-[10px] font-bold" />
                  </FormItem>
                )}
              />
              <div className="flex justify-center min-h-[65px]">
                <div id="turnstile-forgot-widget"></div>
              </div>
              <DialogFooter>
                <Button type="submit" className="w-full h-12 rounded-xl font-black uppercase tracking-widest bg-slate-900 text-white" disabled={isSendingReset}>
                  {isSendingReset ? "Sending..." : "Send Reset Link"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default UserLogin;