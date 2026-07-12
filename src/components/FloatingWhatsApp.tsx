import React from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { FaWhatsapp } from 'react-icons/fa';

const FloatingWhatsApp = () => {
  const phoneNumber = "918918384343";
  const enquiries = [
    "Selling related enquiry.",
    "Payment related enquiry.",
    "Bulk purchase enquiry.",
    "Others enquiry."
  ];

  const generateWhatsAppLink = (message: string) => {
    return `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          className="fixed bottom-6 right-6 h-16 w-16 sm:h-20 sm:w-20 rounded-full bg-green-500 hover:bg-green-600 text-white shadow-lg z-50 flex items-center justify-center animate-pulse" // Increased size
          aria-label="Contact us on WhatsApp"
        >
          <FaWhatsapp size={32} /> {/* Increased icon size */}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto max-w-xs mr-4 mb-2" side="top" align="end">
        <div className="grid gap-4">
          <div className="space-y-2">
            <h4 className="font-medium leading-none">Contact Us on WhatsApp</h4>
            <p className="text-sm text-muted-foreground">
              Select an option to start a chat.
            </p>
          </div>
          <div className="flex flex-col space-y-2">
            {enquiries.map((enquiry, index) => (
              <a
                key={index}
                href={generateWhatsAppLink(enquiry)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm p-2 rounded-md hover:bg-gray-100 transition-colors text-gray-800"
              >
                {enquiry}
              </a>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default FloatingWhatsApp;