import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertTriangle, ShieldAlert, Ban, CheckCircle, History, MoreVertical } from 'lucide-react';
import { FraudAlert } from '@/hooks/useDetailedStats';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface FraudAlertsCardProps {
  alerts: FraudAlert[];
}

const FraudAlertsCard: React.FC<FraudAlertsCardProps> = ({ alerts }) => {
  const handleAction = (action: string, id?: string) => {
    toast.info(`${action} action triggered for ${id || 'alert'}`);
  };

  return (
    <Card className="shadow-lg border-2 border-red-100 hover:shadow-xl transition-all duration-300 bg-white">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-6 pb-2">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-red-100 rounded-xl">
            <ShieldAlert className="h-6 w-6 text-red-600" />
          </div>
          <div>
            <CardTitle className="text-xl font-black text-slate-800 tracking-tight">Risk Alerts</CardTitle>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Real-time Monitoring</p>
          </div>
        </div>
        <Badge variant="outline" className="text-red-600 border-red-200 font-black">{alerts.length} Active</Badge>
      </CardHeader>
      <CardContent className="p-6 pt-4 space-y-4 max-h-[500px] overflow-y-auto">
        {alerts.length === 0 ? (
          <div className="text-center py-12">
            <div className="mx-auto w-12 h-12 bg-green-50 rounded-full flex items-center justify-center mb-3">
              <CheckCircle className="h-6 w-6 text-green-500" />
            </div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">System Secure: No Alerts</p>
          </div>
        ) : (
          alerts.map((alert, index) => (
            <div key={index} className={cn(
              "group relative p-4 rounded-2xl border transition-all",
              alert.riskLevel === 'High' ? "bg-red-50/50 border-red-100" : "bg-orange-50/50 border-orange-100"
            )}>
              <div className="flex items-start gap-3">
                <div className={cn(
                  "p-2 rounded-lg",
                  alert.riskLevel === 'High' ? "bg-red-100 text-red-600" : "bg-orange-100 text-orange-600"
                )}>
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div className="flex-grow">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-black text-slate-900 uppercase tracking-tight">
                      {alert.type.replace(/_/g, ' ')}
                    </p>
                    <Badge className={cn(
                      "text-[8px] font-black uppercase px-1.5 h-4 border-none",
                      alert.riskLevel === 'High' ? "bg-red-600 text-white" : "bg-orange-500 text-white"
                    )}>
                      {alert.riskLevel}
                    </Badge>
                  </div>
                  <p className="text-xs font-medium text-slate-600 leading-relaxed mb-3">{alert.details}</p>
                  
                  <div className="flex items-center gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="h-7 text-[10px] font-black uppercase tracking-widest border-red-200 text-red-600 hover:bg-red-600 hover:text-white rounded-lg"
                      onClick={() => handleAction('Block', alert.phoneNumber)}
                    >
                      <Ban className="h-3 w-3 mr-1" /> Block
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="h-7 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-primary rounded-lg"
                      onClick={() => handleAction('Dismiss', alert.submissionId)}
                    >
                      Dismiss
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-7 w-7 ml-auto rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={() => handleAction('History', alert.phoneNumber)}
                    >
                      <History className="h-3.5 w-3.5 text-slate-400" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};

export default FraudAlertsCard;