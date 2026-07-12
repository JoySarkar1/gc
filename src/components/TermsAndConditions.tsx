"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Instagram, Youtube, MapPin, Mail } from 'lucide-react';
import { FaTelegram, FaWhatsapp } from 'react-icons/fa';
import { format } from 'date-fns';

const TermsAndConditions = () => {
  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-0 md:px-12">
        <Card className="shadow-lg p-4 md:p-8">
          <CardHeader className="text-center mb-8">
            <CardTitle className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">Our Terms & Conditions</CardTitle>
            <p className="text-base md:text-lg text-gray-600">
              Welcome to GC BAZAR! Please read these simple terms to understand how our gift card selling service works.
            </p>
          </CardHeader>
          <CardContent className="space-y-6 text-gray-700 text-base leading-relaxed prose prose-indigo max-w-none">
            <div>
              <h3 className="text-xl font-semibold mb-2">1. Your Agreement with Us</h3>
              <ul className="list-disc pl-6 space-y-1">
                <li>By using GC BAZAR, you agree to these Terms and Conditions. If you don't agree, please do not use our platform.</li>
                <li>We may update these terms from time to time. Your continued use means you accept any changes.</li>
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-2">2. What We Need From Your Vouchers</h3>
              <ul className="list-disc pl-6 space-y-1">
                <li>Your vouchers must be completely unused and unredeemed.</li>
                <li>They need at least 30 days of validity remaining from the date you submit them.</li>
                <li>Please provide clear, readable images of your voucher.</li>
                <li>All voucher details (code, PIN, value) must be accurate and match the image.</li>
                <li>We only accept vouchers from brands listed on our platform.</li>
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-2">3. How We Price Your Vouchers</h3>
              <p className="font-medium mb-2">Our current buying rates are:</p>
              <ul className="list-disc pl-6 space-y-1">
                <li>Amazon Pay: 92% of the voucher's face value</li>
                <li>Flipkart: 88% of the voucher's face value</li>
                <li>Myntra: 85% of the voucher's face value</li>
                <li>Nykaa: 70% of the voucher's face value</li>
                <li>Amazon Shopping: 90% of the voucher's face value</li>
                <li>Other brands: Typically 75-85% of the face value</li>
              </ul>
              <div className="mt-4 p-4 bg-orange-50 border-l-4 border-orange-400 rounded-r-lg">
                <p className="text-sm font-bold text-orange-800">
                  Important Note: An additional processing fee of ₹5 will be applied to any submission where the calculated payout amount is less than ₹100.
                </p>
              </div>
              <p className="mt-4 text-sm text-gray-600">
                These rates can change based on market demand. We'll confirm the final rate with you during the verification process.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-2">4. Our Verification Process</h3>
              <ul className="list-disc pl-6 space-y-1">
                <li>Every voucher is manually checked by our team.</li>
                <li>Verification usually takes between 2 to 24 hours.</li>
                <li>We might ask for extra documents if needed.</li>
                <li>We reserve the right to reject any voucher that is invalid or doesn't meet our requirements.</li>
                <li>You'll receive updates about your verification status via WhatsApp.</li>
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-2">5. Getting Your Payment</h3>
              <ul className="list-disc pl-6 space-y-1">
                <li>Once your voucher is approved, we process your payment within 24 hours.</li>
                <li>You can receive payments via UPI or Bank Transfer.</li>
                <li>The minimum amount we can pay out is ₹100.</li>
                <li>Please ensure your payment details are correct and verified to avoid delays.</li>
                <li>Note: Some payment methods might have small transaction fees.</li>
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-2">6. What Not To Do (Prohibited Activities)</h3>
              <ul className="list-disc pl-6 space-y-1">
                <li>Do not submit fake, expired, or already used vouchers.</li>
                <li>Do not provide false or misleading information.</li>
                <li>Do not try to sell the same voucher multiple times.</li>
                <li>Do not use automated tools or bots on our platform.</li>
                <li>Do not engage in any activity that breaks applicable laws or regulations.</li>
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-2">7. Our Responsibility (Liability & Disclaimers)</h3>
              <ul className="list-disc pl-6 space-y-1">
                <li>GC BAZAR is not responsible for any losses you might experience from using our services.</li>
                <li>We cannot guarantee that all submitted vouchers will be accepted.</li>
                <li>We can change our terms and pricing at any time.</li>
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-2">8. Need Help? Contact Us!</h3>
              <p className="mb-2">If you have any questions about these terms or our services, we're here to help:</p>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center">
                  <div className="h-4 w-4 flex items-center justify-center mr-2 text-green-500">
                    <FaWhatsapp className="h-full w-full" />
                  </div>
                  <a href="https://wa.me/918918384343" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">WhatsApp: +91 8918384343</a>
                </li>
                <li className="flex items-center">
                  <div className="h-4 w-4 flex items-center justify-center mr-2 text-primary">
                    <Mail className="h-full w-full" />
                  </div>
                  <a href="mailto:support@gcbazar.in" className="hover:text-primary transition-colors">Email: support@gcbazar.in</a>
                </li>
                <li className="flex items-center">
                  <div className="h-4 w-4 flex items-center justify-center mr-2 text-blue-500">
                    <FaTelegram className="h-full w-full" />
                  </div>
                  <a href="https://t.me/GcBazar" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">Telegram: @GcBazar</a>
                </li>
                <li className="flex items-center">
                  <div className="h-4 w-4 flex items-center justify-center mr-2 text-pink-500">
                    <Instagram className="h-full w-full" />
                  </div>
                  <a href="https://www.instagram.com/gc.baazar/" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">Instagram: @gc.baazar</a>
                </li>
                <li className="flex items-center">
                  <div className="h-4 w-4 flex items-center justify-center mr-2 text-red-500">
                    <Youtube className="h-full w-full" />
                  </div>
                  <a href="https://www.youtube.com/@gcbazar" target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">YouTube: GC BAZAR</a>
                </li>
                <li className="flex items-start">
                  <div className="h-4 w-4 flex items-center justify-center mr-2 text-primary mt-1">
                    <MapPin className="h-full w-full" />
                  </div>
                  <span>GC BAZAR Technologies Pvt Ltd, Berhampore, India</span>
                </li>
              </ul>
              <p className="mt-4 text-xs text-gray-500">Last updated: {format(new Date(), 'dd/MM/yyyy')}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default TermsAndConditions;