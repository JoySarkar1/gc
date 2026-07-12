import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Instagram, Youtube, MapPin, Mail } from 'lucide-react';
import { FaTelegram, FaWhatsapp } from 'react-icons/fa';

const ContactUsForm = () => {
  return (
    <section className="py-16 bg-gray-50">
      <div className="container mx-auto px-0 md:px-12">
        <Card className="shadow-lg p-4 md:p-8 max-w-2xl mx-auto">
          <CardHeader className="text-center mb-8">
            <CardTitle className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">Contact Us</CardTitle>
            <CardDescription className="text-base md:text-lg text-gray-600">
              Have questions or need assistance? Reach out to us!
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-12">
            {/* Contact Information */}
            <div>
              <h3 className="text-2xl font-semibold text-gray-800 mb-6">Our Contact Details</h3>
              <div className="space-y-6 text-gray-700">
                <div className="flex items-center">
                  <div className="h-6 w-6 flex items-center justify-center mr-4 text-primary">
                    <FaWhatsapp className="h-full w-full" />
                  </div>
                  <div>
                    <p className="font-semibold">WhatsApp</p>
                    <a href="https://wa.me/918918384343" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">+91 8918384343</a>
                  </div>
                </div>
                <div className="flex items-center">
                  <div className="h-6 w-6 flex items-center justify-center mr-4 text-primary">
                    <Mail className="h-full w-full" />
                  </div>
                  <div>
                    <p className="font-semibold">Email Support</p>
                    <a href="mailto:support@gcbazar.in" className="hover:text-primary transition-colors">support@gcbazar.in</a>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="h-6 w-6 flex items-center justify-center mr-4 text-primary mt-1">
                    <MapPin className="h-full w-full" />
                  </div>
                  <div>
                    <p className="font-semibold">Address</p>
                    <span>GC BAZAR, FLEEQ MARKETPLACE, BERHAMPORE, INDIA</span>
                  </div>
                </div>
              </div>

              <h3 className="text-2xl font-semibold text-gray-800 mt-10 mb-6">Connect With Us</h3>
              <div className="flex space-x-6">
                <a href="https://t.me/GcBazar" target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:text-blue-700 transition-colors h-8 w-8 flex items-center justify-center">
                  <FaTelegram className="h-full w-full" />
                </a>
                <a href="https://www.instagram.com/gc.baazar/" target="_blank" rel="noopener noreferrer" className="text-pink-500 hover:text-pink-700 transition-colors h-8 w-8 flex items-center justify-center">
                  <Instagram className="h-full w-full" />
                </a>
                <a href="https://www.youtube.com/@gcbazar" target="_blank" rel="noopener noreferrer" className="text-red-500 hover:text-red-700 transition-colors h-8 w-8 flex items-center justify-center">
                  <Youtube className="h-full w-full" />
                </a>
                <a href="https://wa.me/918918384343" target="_blank" rel="noopener noreferrer" className="text-green-500 hover:text-green-700 transition-colors h-8 w-8 flex items-center justify-center">
                  <FaWhatsapp className="h-full w-full" />
                </a>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default ContactUsForm;