import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, IndianRupee } from 'lucide-react';

interface Live24HourCounterCardProps {
  value: number;
}

const Live24HourCounterCard: React.FC<Live24HourCounterCardProps> = ({ value }) => {
  return (
    <Card className="shadow-lg border-2 border-green-200 hover:shadow-xl transition-shadow duration-300 transform hover:scale-103 bg-gradient-to-br from-green-50 to-white">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3 pb-1">
        <CardTitle className="text-lg font-semibold text-green-700 flex items-center gap-2">
          <Clock className="h-5 w-5" /> Value Bought (Last 24 Hrs)
        </CardTitle>
      </CardHeader>
      <CardContent className="p-3 pt-1 flex flex-col items-center justify-center h-full">
        <span className="text-5xl font-extrabold text-green-600 mt-4">
          ₹{value.toFixed(2)}
        </span>
        <p className="text-sm text-muted-foreground mt-2">
          (Approved value in the last 24 hours)
        </p>
      </CardContent>
    </Card>
  );
};

export default Live24HourCounterCard;