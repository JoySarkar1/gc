import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Zap, Clock } from 'lucide-react';
import { PayoutSpeedAnalysis } from '@/hooks/useDetailedStats';

interface PayoutSpeedAnalysisCardProps extends PayoutSpeedAnalysis {}

const PayoutSpeedAnalysisCard: React.FC<PayoutSpeedAnalysisCardProps> = ({
  averagePayoutTime,
  percentUnder2Minutes,
  percentOver5Minutes,
}) => {
  return (
    <Card className="shadow-lg border-2 border-blue-200 hover:shadow-xl transition-shadow duration-300 transform hover:scale-103 bg-gradient-to-br from-blue-50 to-white">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3 pb-1">
        <CardTitle className="text-lg font-semibold text-blue-700 flex items-center gap-2">
          <Zap className="h-5 w-5" /> Payout Speed Analysis
        </CardTitle>
      </CardHeader>
      <CardContent className="p-3 pt-1 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-base text-muted-foreground flex items-center gap-2">
            <Clock className="h-4 w-4" /> Average Payout Time:
          </span>
          <span className="text-lg font-bold text-gray-800">{averagePayoutTime}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-base text-muted-foreground flex items-center gap-2">
            <Zap className="h-4 w-4 text-green-600" /> Payouts &lt; 2 min:
          </span>
          <span className="text-lg font-bold text-green-600">{percentUnder2Minutes}%</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-base text-muted-foreground flex items-center gap-2">
            <Clock className="h-4 w-4 text-red-600" /> Payouts &gt; 5 min:
          </span>
          <span className="text-lg font-bold text-red-600">{percentOver5Minutes}%</span>
        </div>
      </CardContent>
    </Card>
  );
};

export default PayoutSpeedAnalysisCard;