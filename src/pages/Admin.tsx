import React, { useState, useEffect, startTransition } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useSupabase } from '@/components/SessionContextProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import LoadingSpinner from '@/components/LoadingSpinner';
import Seo from '@/components/Seo';
import { Eye, EyeOff, ShieldAlert, Lock, Mail, ArrowRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const Admin: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { supabase, session, loadingSession } = useSupabase();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loadingSession && session) {
      startTransition(() => {
        navigate('/admin/dashboard', { replace: true });
      });
    }
  }, [session, loadingSession, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      toast.success('Admin authenticated successfully!');
    } catch (error: any) {
      toast.error('Access Denied', { description: error.message || 'Invalid admin credentials.' });
    } finally {
      setLoading(false);
    }
  };

  if (loadingSession) return <LoadingSpinner />;

  return (
    <>
      <Seo
        title="Admin Access | GC BAZAR"
        description="Secure administrative access for GC BAZAR management."
        canonicalUrl="https://www.gcbazar.in/admin"
        noindex={true}
      />
      <div className="min-h-screen flex items-center justify-center bg-slate-950 py-12 px-4 relative overflow-hidden">
        {/* Matrix-like background effect */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary via-transparent to-transparent" />
        </div>

        <Card className="w-full max-w-md shadow-2xl border-white/5 rounded-[2.5rem] overflow-hidden bg-slate-900/50 backdrop-blur-xl relative z-10">
          <CardHeader className="text-center p-6 md:p-8 border-b border-white/5 relative">
            <div className="mx-auto w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mb-4 border border-primary/20 shadow-2xl shadow-primary/20">
              <ShieldAlert className="h-7 w-7 text-primary" />
            </div>
            <CardTitle className="text-3xl font-black text-white tracking-[0.15em] font-display uppercase leading-none">
              Admin <span className="text-primary">Portal</span>
            </CardTitle>
            <CardDescription className="text-slate-500 font-bold text-[10px] uppercase tracking-[0.3em] mt-1">
              Restricted Access Only
            </CardDescription>
          </CardHeader>
          
          <CardContent className="p-8 md:p-12">
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Admin Email</Label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-600 group-focus-within:text-primary transition-colors" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="admin@gcbazar.in"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                    className="pl-12 h-14 rounded-2xl border-white/5 bg-white/5 text-white focus:bg-white/10 focus:ring-primary/20 focus:border-primary transition-all text-sm font-bold"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Security Key</Label>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-600 group-focus-within:text-primary transition-colors" />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    disabled={loading}
                    className="pl-12 pr-12 h-14 rounded-2xl border-white/5 bg-white/5 text-white focus:bg-white/10 focus:ring-primary/20 focus:border-primary transition-all text-sm font-bold"
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowPassword(!showPassword)} 
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-400 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>
              <Button 
                type="submit" 
                className="w-full h-14 rounded-2xl bg-primary hover:bg-primary-dark text-white font-black text-base uppercase tracking-widest shadow-xl shadow-primary/20 transition-all active:scale-[0.98] flex items-center justify-center gap-2" 
                disabled={loading}
              >
                {loading ? (
                  <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    Authorize <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </Button>
            </form>
            
            <div className="mt-10 text-center">
              <Link to="/" className="text-[10px] font-black text-slate-600 hover:text-primary uppercase tracking-widest transition-colors">
                Return to Main Site
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
};

export default Admin;