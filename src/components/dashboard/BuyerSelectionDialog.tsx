import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { useBuyers, Buyer } from '@/hooks/useBuyers';
import { Loader2, User, Phone, MessageSquare, Plus } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

interface BuyerSelectionDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (buyer: Buyer) => void;
  isProcessing: boolean;
}

const BuyerSelectionDialog: React.FC<BuyerSelectionDialogProps> = ({
  isOpen,
  onOpenChange,
  onSelect,
  isProcessing,
}) => {
  const { buyers, loading } = useBuyers();

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[450px] rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black tracking-tight">Select Buyer</DialogTitle>
          <DialogDescription className="font-medium text-slate-500">
            Choose a buyer to send the selected vouchers to via WhatsApp.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <Loader2 className="h-8 w-8 text-primary animate-spin" />
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Loading Buyers...</p>
            </div>
          ) : buyers.length === 0 ? (
            <div className="text-center py-12 space-y-4">
              <div className="mx-auto w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center">
                <User className="h-8 w-8 text-slate-200" />
              </div>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No buyers found in database</p>
              <p className="text-xs text-slate-400 px-8">Please add buyers to the 'buyers' table in Supabase to use this feature.</p>
            </div>
          ) : (
            <ScrollArea className="h-[300px] pr-4">
              <div className="space-y-3">
                {buyers.map((buyer) => (
                  <button
                    key={buyer.id}
                    onClick={() => onSelect(buyer)}
                    disabled={isProcessing}
                    className="w-full flex items-center justify-between p-4 rounded-2xl border border-slate-100 hover:border-primary/30 hover:bg-primary/5 transition-all group text-left"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center group-hover:bg-white transition-colors">
                        <User className="h-5 w-5 text-slate-400 group-hover:text-primary" />
                      </div>
                      <div>
                        <p className="font-black text-slate-900 uppercase tracking-tight">{buyer.name}</p>
                        <p className="text-xs font-bold text-slate-400 flex items-center gap-1">
                          <Phone className="h-3 w-3" /> {buyer.whatsapp_number}
                        </p>
                      </div>
                    </div>
                    <div className="p-2 rounded-lg bg-green-50 text-green-600 opacity-0 group-hover:opacity-100 transition-opacity">
                      <MessageSquare className="h-4 w-4" />
                    </div>
                  </button>
                ))}
              </div>
            </ScrollArea>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)} className="rounded-xl font-bold">Cancel</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BuyerSelectionDialog;