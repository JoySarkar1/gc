import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Bell, AlertCircle, Zap, ShieldAlert, Clock } from 'lucide-react';
import { FraudAlert } from '@/hooks/useDetailedStats';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

interface AlertFeedCardProps {
  alerts: FraudAlert[];
}

const AlertFeedCard: React.FC<AlertFeedCardProps> = ({ alerts }) => {
  return (
    <Card className="shadow-lg border-2 border-slate-100 hover:shadow-xl transition-all duration-300 bg-white">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-6 pb-2">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-slate-100 rounded-xl">
            <Bell className="h-6 w-6 text-slate-600" />
          </div>
          <div>
            <CardTitle className="text-xl font-black text-slate-800 tracking-tight">Alert Feed</CardTitle>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">System Logs & Events</p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-6 pt-4 space-y-4 max-h-[400px] overflow-y-auto">
        {alerts.length === 0 ? (
          <p className="text-center text-slate-400 font-bold uppercase tracking-widest py-12 text-xs">No critical alerts</p>
        ) : (
          alerts.map((alert, index) => (
            <div key={index} className="flex gap-4 p-3 rounded-2xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-100">
              <div className={cn(
                "p-2 rounded-xl h-fit",
                alert.riskLevel === 'High' ? "bg-red-100 text-red-600" : "bg-orange-100 text-orange-600"
              )}>
                {alert.type === 'low_approval_rate' ? <Zap className="h-4 w-4" /> : <ShieldAlert className="h-4 w-4" />}
              </div>
              <div className="flex-grow space-y-1">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-black text-slate-900 uppercase tracking-tight">
                    {alert.type.replace(/_/g, ' ')}
                  </p>
                  <span className="text-[9px] font-bold text-slate-400 flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {format(alert.timestamp, 'HH:mm')}
                  </span>
                </div>
                <p className="text-xs font-medium text-slate-600 leading-relaxed">{alert.details}</p>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};

export default AlertFeedCard;