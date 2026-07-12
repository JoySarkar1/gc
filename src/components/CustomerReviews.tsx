import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Star, CheckCircle } from 'lucide-react';
import SchemaMarkup from './SchemaMarkup';
import { Badge } from '@/components/ui/badge';

interface Review {
  name: string;
  avatar: string;
  review: string;
  source: string;
  rating: number;
  isVerified?: boolean;
}

const customerReviews: Review[] = [
  {
    name: "Priya Sharma",
    avatar: "https://api.dicebear.com/8.x/initials/svg?seed=PS",
    review: "मेरे पास एक Amazon Pay का गिफ्ट कार्ड था जो मैं इस्तेमाल नहीं कर पा रही थी। GC BAZAR पर बेचा और कुछ ही घंटों में पैसे मेरे UPI में आ गए। बहुत ही आसान और तेज़ प्रक्रिया!",
    source: "Google Reviews",
    rating: 5,
    isVerified: true,
  },
  {
    name: "Rahul Singh",
    avatar: "https://api.dicebear.com/8.x/initials/svg?seed=RS",
    review: "Initially, I was hesitant to sell my Flipkart voucher online, but GC BAZAR proved to be very reliable. The verification was quick, and I received the promised amount.",
    source: "Trustpilot",
    rating: 4,
    isVerified: true,
  },
  {
    name: "Anjali Verma",
    avatar: "https://api.dicebear.com/8.x/initials/svg?seed=AV",
    review: "Myntra gift card was just sitting in my wallet. Found GC BAZAR through a friend's recommendation. Straightforward process and got my cash within a day.",
    source: "Friend's Recommendation",
    rating: 5,
    isVerified: false,
  },
  {
    name: "Deepak Kumar",
    avatar: "https://api.dicebear.com/8.x/initials/svg?seed=DK",
    review: "Sold a Nykaa voucher here. The customer support was very helpful when I had a query about the expiry date. Smooth transaction and fair payout.",
    source: "Website",
    rating: 4,
    isVerified: true,
  },
  {
    name: "Sneha Patel",
    avatar: "https://api.dicebear.com/8.x/initials/svg?seed=SP",
    review: "JioMart voucher was converted to cash so easily! I appreciate the transparency in their process. No hidden fees, just quick and efficient service.",
    source: "Google Reviews",
    rating: 5,
    isVerified: true,
  },
  {
    name: "Amit Kumar",
    avatar: "https://api.dicebear.com/8.x/initials/svg?seed=AK",
    review: "Had an old Amazon Shopping voucher that I thought was useless. GC BAZAR gave me a good rate and the process was surprisingly fast.",
    source: "Trustpilot",
    rating: 4,
    isVerified: false,
  },
];

const CustomerReviews: React.FC = () => {
  const totalReviews = customerReviews.length;
  const averageRating = totalReviews > 0
    ? (customerReviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews)
    : 0;

  const aggregateRatingSchema = {
    "@context": "https://schema.org",
    "@type": "AggregateRating",
    "itemReviewed": {
      "@type": "Organization",
      "name": "GC BAZAR - Your Gift Card Selling Store"
    },
    "ratingValue": averageRating.toFixed(1),
    "reviewCount": totalReviews.toString()
  };

  return (
    <section id="customer-reviews" className="py-12 md:py-24 bg-gray-100">
      <SchemaMarkup schema={aggregateRatingSchema} />
      <div className="container mx-auto px-5 md:px-12 text-center">
        <h2 className="text-3xl md:text-5xl font-black text-gray-900 mb-4">What Our Customers Say</h2>
        <p className="text-base md:text-lg text-gray-600 mb-12 md:mb-20 max-w-2xl mx-auto leading-relaxed">
          Hear from our happy customers who trust GC BAZAR for selling their gift vouchers.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {customerReviews.map((review, index) => (
            <Card key={index} className="flex flex-col p-6 md:p-8 text-left shadow-md hover:shadow-xl transition-all duration-300 border-none rounded-3xl bg-white">
              <CardHeader className="flex flex-row items-center gap-4 p-0 mb-6">
                <Avatar className="h-12 w-12 md:h-14 md:w-14 border-2 border-primary/10">
                  <AvatarImage src={review.avatar} alt={review.name} width={56} height={56} loading="lazy" />
                  <AvatarFallback className="font-bold">{review.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                </Avatar>
                <div className="space-y-1">
                  <CardTitle className="text-base md:text-lg font-black text-gray-900 flex items-center gap-2">
                    {review.name}
                    {review.isVerified && (
                      <Badge variant="secondary" className="bg-green-50 text-green-600 text-[9px] px-2 py-0.5 rounded-full border-green-100">
                        <CheckCircle size={10} className="mr-1" /> VERIFIED
                      </Badge>
                    )}
                  </CardTitle>
                  <div className="flex items-center text-yellow-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} size={14} fill={i < review.rating ? "currentColor" : "none"} stroke={i < review.rating ? "none" : "currentColor"} />
                    ))}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <p className="text-sm md:text-base text-gray-700 mb-6 italic leading-relaxed">"{review.review}"</p>
                <p className="text-[10px] md:text-xs font-black text-gray-400 uppercase tracking-widest">Source: {review.source}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CustomerReviews;