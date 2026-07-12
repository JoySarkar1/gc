"use client";

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  CheckCircle2, 
  Copy, 
  PlusCircle, 
  Receipt, 
  ArrowRight,
  Zap,
  Check
} from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription 
} from '@/components/ui/dialog';
import {
  Drawer,
  DrawerContent,
} from "@/components/ui/drawer";
import { Button } from '@/components/ui/button';
import CopyToClipboard from '@/components/CopyToClipboard';
import { cn } from '@/lib/utils';

interface SubmissionSuccessDialogProps {
  isOpen: boolean;
  onClose: () => void;
  isMobile: boolean;
  submittedData: {
    id: string;
    brand: string;
    value: number;
    payout: number;
  } | null;
}

const SubmissionSuccessDialog: React.FC<SubmissionSuccessDialogProps> = ({ 
  isOpen, 
  onClose, 
  isMobile,
  submittedData 
}) => {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  if (!submittedData) return null;

  const handleCopyId = () => {
    navigator.clipboard.writeText(submittedData.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const Content = (
    <div className="flex flex-col bg-white overflow-hidden rounded-t-[2.5rem] md:rounded-[2.5rem]">
      {/* Top Decorative Section */}
      <div className="bg-primary/10 pt-12 pb-8 flex flex-col items-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
          <Zap className="absolute top-4 left-10 h-6 w-6 text-primary animate-pulse" />
          <Zap className="absolute bottom-10 right-12 h-4 w-4 text-primary animate-bounce" />
        </div>
        
        <div className="relative">
          <div className="h-20 w-20 bg-white rounded-3xl shadow-xl shadow-primary/20 flex items-center justify-center mb-4 animate-in zoom-in duration-500">
            <CheckCircle2 className="h-12 w-12 text-green-500" />
          </div>
          <div className="absolute -top-2 -right-2 h-6 w-6 bg-green-500 rounded-full border-4 border-white animate-ping opacity-75" />
        </div>
        
        <div className="text-center px-6">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Submission Received!</h2>
          <p className="text-slate-500 font-bold text-sm mt-1">
            Your gift card is being verified by our team.
          </p>
        </div>
      </div>

      {/* Order Summary Card */}
      <div className="px-6 py-6 space-y-6">
        <div className="p-5 rounded-3xl bg-slate-50 border border-slate-100 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Order ID</span>
            <div className="flex items-center gap-2">
              <code className="text-base font-black text-primary bg-primary/5 px-3 py-1.5 rounded-xl">#{submittedData.id.slice(0, 8)}</code>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleCopyId}
                className="h-9 w-9 rounded-lg hover:bg-white shadow-sm"
              >
                {copied ? <Check className="h-5 w-5 text-green-600" /> : <Copy className="h-5 w-5 text-slate-400" />}
              </Button>
            </div>
          </div>

          <div className="h-px bg-slate-200/50 w-full" />

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Brand</p>
              <p className="text-sm font-black text-slate-800">{submittedData.brand}</p>
            </div>
            <div className="text-right">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Card Value</p>
              <p className="text-sm font-black text-slate-800">₹{submittedData.value.toLocaleString()}</p>
            </div>
          </div>

          <div className="pt-2">
            <div className="flex justify-between items-end p-3 bg-primary rounded-2xl text-white shadow-lg shadow-primary/20">
              <div>
                <p className="text-[9px] font-black opacity-80 uppercase tracking-widest">Estimated Payout</p>
                <p className="text-xl font-black">₹{submittedData.payout.toLocaleString()}</p>
              </div>
              <Receipt className="h-6 w-6 opacity-50" />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <Button 
            onClick={() => navigate('/profile')} 
            className="w-full h-14 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black flex items-center justify-center gap-2 group transition-all"
          >
            Track in My Profile
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Button>
          
          <Button 
            variant="ghost" 
            onClick={onClose}
            className="w-full h-12 rounded-2xl text-slate-500 font-bold hover:bg-slate-50 flex items-center justify-center gap-2"
          >
            <PlusCircle className="h-4 w-4" />
            Sell Another Card
          </Button>
        </div>

        <p className="text-center text-[10px] font-bold text-slate-400 px-4">
          Verification usually takes 1h-2h. You will receive a WhatsApp notification once approved.
        </p>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <Drawer open={isOpen} onOpenChange={onClose}>
        <DrawerContent className="p-0 border-none bg-transparent">
          <DialogTitle className="sr-only">Submission Successful</DialogTitle>
          <DialogDescription className="sr-only">Your gift card has been submitted for verification.</DialogDescription>
          {Content}
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[400px] p-0 overflow-hidden border-none rounded-[2.5rem] shadow-2xl">
        <DialogTitle className="sr-only">Submission Successful</DialogTitle>
        <DialogDescription className="sr-only">Your gift card has been submitted for verification.</DialogDescription>
        {Content}
      </DialogContent>
    </Dialog>
  );
};

export default SubmissionSuccessDialog;