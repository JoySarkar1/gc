import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Percent } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ConversionRatioCardProps {
  ratio: number; // Percentage
}

const ConversionRatioCard: React.FC<ConversionRatioCardProps> = ({ ratio }) => {
  const isHighRatio = ratio >= 70; // Example threshold for "good" conversion

  return (
    <Card className="shadow-lg border-2 border-teal-200 hover:shadow-xl transition-shadow duration-300 transform hover:scale-103 bg-gradient-to-br from-teal-50 to-white">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 p-3 pb-1">
        <CardTitle className="text-lg font-semibold text-teal-700 flex items-center gap-2">
          <Percent className="h-5 w-5" /> Conversion Ratio
        </CardTitle>
      </CardHeader>
      <CardContent className="p-3 pt-1 flex flex-col items-center justify-center h-full">
        <span className={cn(
          "text-5xl font-extrabold mt-4",
          isHighRatio ? "text-green-600" : "text-orange-600"
        )}>
          {ratio.toFixed(2)}%
        </span>
        <p className="text-sm text-muted-foreground mt-2">
          (Submissions → Approvals)
        </p>
      </CardContent>
    </Card>
  );
};

export default ConversionRatioCard;