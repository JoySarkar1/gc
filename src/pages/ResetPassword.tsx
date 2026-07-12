"use client";

import React, { useState, startTransition } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { KeyRound, Eye, EyeOff, ShieldCheck } from 'lucide-react';

const resetSchema = z.object({
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
  confirmPassword: z.string().min(6, { message: "Confirm Password must be at least 6 characters." }),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type ResetFormValues = z.infer<typeof resetSchema>;

const ResetPassword = () => {
  const { supabase } = useSupabase();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const form = useForm<ResetFormValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: ResetFormValues) => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: values.password });
      
      if (error) throw error;

      toast.success('Password updated successfully!', {
        description: 'You can now log in with your new password.',
      });
      
      startTransition(() => {
        navigate('/login', { replace: true });
      });
    } catch (error: any) {
      console.error('Reset password error:', error.message);
      toast.error('Failed to update password', { description: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <Seo
        title="Reset Password | GC BAZAR"
        description="Set a new password for your GC BAZAR account."
        canonicalUrl="https://www.gcbazar.in/reset-password"
        noindex={true}
      />
      <div className="min-h-[calc(100vh-150px)] flex items-center justify-center bg-gray-50 py-12 px-4">
        <Card className="w-full max-w-md shadow-lg border-2 border-primary/20 bg-gradient-to-br from-white to-primary/5">
          <CardHeader className="text-center bg-primary text-primary-foreground rounded-t-lg p-4 md:p-6">
            <CardTitle className="text-3xl md:text-4xl font-bold mb-2 flex items-center justify-center gap-3">
              <KeyRound className="h-8 w-8" /> Reset Password
            </CardTitle>
            <CardDescription className="text-base md:text-lg text-primary-foreground/90">
              Enter your new password below.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>New Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="********"
                            {...field}
                            autoComplete="new-password"
                            disabled={loading}
                            className="pr-10"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                            tabIndex={-1}
                          >
                            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirm New Password</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={showConfirmPassword ? "text" : "password"}
                            placeholder="********"
                            {...field}
                            autoComplete="new-password"
                            disabled={loading}
                            className="pr-10"
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 focus:outline-none"
                            tabIndex={-1}
                          >
                            {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full bg-primary-bright hover:bg-primary-bright-hover text-primary-foreground" disabled={loading}>
                  {loading ? 'Updating...' : 'Update Password'}
                </Button>
              </form>
            </Form>
            <div className="mt-6 text-center">
              <div className="mt-4 text-center text-xs text-gray-500 flex items-center justify-center flex-wrap gap-x-1 gap-y-0.5">
                <ShieldCheck className="h-3 w-3 text-primary flex-shrink-0" />
                <span>Your security is our priority.</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default ResetPassword;