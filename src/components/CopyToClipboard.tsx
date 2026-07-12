import React from 'react';
import { Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface CopyToClipboardProps {
  textToCopy: string;
  children?: React.ReactNode;
  className?: string;
}

const CopyToClipboard: React.FC<CopyToClipboardProps> = ({ textToCopy, children, className }) => {
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(textToCopy);
      toast.success('Copied to clipboard!', {
        description: `"${textToCopy}" has been copied.`,
      });
    } catch (err) {
      console.error('Failed to copy:', err);
      toast.error('Failed to copy to clipboard.', {
        description: 'Please try again or copy manually.',
      });
    }
  };

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {children || <span>{textToCopy}</span>}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleCopy}
            className="h-6 w-6 p-0 text-gray-500 hover:text-primary"
          >
            <Copy className="h-3.5 w-3.5" />
            <span className="sr-only">Copy</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Copy to clipboard</p>
        </TooltipContent>
      </Tooltip>
    </div>
  );
};

export default CopyToClipboard;