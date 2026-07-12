"use client";

import React from 'react';
import Layout from '@/components/Layout';
import Seo from '@/components/Seo';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import SchemaMarkup from '@/components/SchemaMarkup';
import { Link } from 'react-router-dom';
import { allBlogPosts, BlogPost } from '@/data/blogPostsData';
import { format } from 'date-fns';
import { ArrowRight, Clock, IndianRupee, Calendar, Tag, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const getPostLogo = (postTitle: string): string => {
  const title = postTitle.toLowerCase();
  if (title.includes('stan app gift cards')) return '/images/stan-app-blog-thumbnail.png';
  if (title.includes('amazon pay vs amazon shopping vs amazon prime voucher')) return '/images/amazon-voucher-comparison-blog.png';
  if (title.includes('flipkart gift card to cash convert')) return '/images/flipkart-gift-card-to-cash-blog.png';
  if (title.includes('amazon pay') || title.includes('amazon gift card')) return '/amazon-pay-logo.png';
  if (title.includes('flipkart')) return '/flipkart-logo.png';
  return '/logo.png';
};

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'Guide': return 'bg-blue-100 text-blue-700 border-blue-200';
    case 'Tips': return 'bg-green-100 text-green-700 border-green-200';
    case 'Market': return 'bg-purple-100 text-purple-700 border-purple-200';
    case 'Safety': return 'bg-red-100 text-red-700 border-red-200';
    case 'Comparison': return 'bg-orange-100 text-orange-700 border-orange-200';
    default: return 'bg-slate-100 text-slate-700 border-slate-200';
  }
};

const Blog = () => {
  const featuredPost = allBlogPosts[0];
  const remainingPosts = allBlogPosts.slice(1);

  const blogSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": "GC Bazar Blog - Gift Card Insights, Tips & Updates",
    "description": "Your trusted source for gift card insights, tips, and updates. Learn how to sell Amazon, Flipkart, Myntra gift cards for instant cash safely in India.",
    "image": "https://www.gcbazar.in/logo.png",
    "url": "https://www.gcbazar.in/blog",
    "datePublished": "2023-08-23T00:00:00+05:30",
    "dateModified": new Date().toISOString(),
    "author": {
      "@type": "Organization",
      "name": "GC BAZAR Technologies Pvt Ltd"
    },
    "publisher": {
      "@type": "Organization",
      "name": "GC BAZAR Technologies Pvt Ltd",
      "logo": {
        "@type": "ImageObject",
        "url": "https://www.gcbazar.in/logo.png"
      }
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": "https://www.gcbazar.in/blog"
    }
  };

  return (
    <Layout>
      <Seo
        title="GC BAZAR Blog | Sell Gift Cards, Tips & Guides for India"
        description="Explore GC BAZAR's blog for expert tips, how-to guides, and market insights on selling Amazon, Flipkart, Myntra, and other gift cards for cash in India."
        keywords="gift card blog, sell gift cards, Amazon gift card, Flipkart gift card, Myntra gift card, gift card tips, GC Bazar blog, instant cash for gift cards"
        canonicalUrl="https://www.gcbazar.in/blog"
      />
      <SchemaMarkup schema={blogSchema} />
      
      {/* 1️⃣ Hero Section */}
      <section className="relative py-16 md:py-24 bg-slate-950 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-primary via-transparent to-transparent" />
        </div>
        <div className="container mx-auto px-5 md:px-12 relative z-10">
          <div className="max-w-3xl">
            <Badge className="bg-primary/20 text-primary border-primary/30 mb-6 px-4 py-1 text-xs font-black uppercase tracking-[0.2em]">
              The GC Bazar Journal
            </Badge>
            <h1 className="text-4xl md:text-7xl font-black text-white tracking-tight leading-[1.1] mb-6">
              Master the Art of <span className="text-primary">Gift Card</span> Liquidation.
            </h1>
            <p className="text-lg md:text-xl text-slate-400 font-medium leading-relaxed mb-8">
              Expert insights, market trends, and safety guides to help you get the maximum value for your unused vouchers in India.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 md:py-20 bg-slate-50">
        <div className="container mx-auto px-5 md:px-12">
          
          {/* 2️⃣ Featured Post */}
          <div className="mb-16 md:mb-24">
            <div className="flex items-center gap-3 mb-8">
              <div className="h-px flex-grow bg-slate-200" />
              <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] whitespace-nowrap">Featured Article</h2>
              <div className="h-px flex-grow bg-slate-200" />
            </div>
            
            <Link to={featuredPost.path} className="group">
              <Card className="border-none shadow-2xl rounded-[2.5rem] overflow-hidden bg-white transition-all duration-500 hover:shadow-primary/10">
                <div className="grid grid-cols-1 lg:grid-cols-2">
                  <div className="h-64 md:h-auto overflow-hidden">
                    <img 
                      src={getPostLogo(featuredPost.title)} 
                      alt={featuredPost.title} 
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                    />
                  </div>
                  <div className="p-8 md:p-16 flex flex-col justify-center">
                    <div className="flex items-center gap-4 mb-6">
                      <Badge className={cn("font-black text-[10px] uppercase tracking-widest px-3 py-1 border", getCategoryColor(featuredPost.category))}>
                        {featuredPost.category}
                      </Badge>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                        <Clock className="h-3 w-3" /> {featuredPost.readingTime} Read
                      </span>
                    </div>
                    <h3 className="text-2xl md:text-4xl font-black text-slate-900 mb-6 leading-tight group-hover:text-primary transition-colors">
                      {featuredPost.title}
                    </h3>
                    <p className="text-slate-500 text-base md:text-lg font-medium leading-relaxed mb-8 line-clamp-3">
                      {featuredPost.description}
                    </p>
                    <div className="flex items-center gap-2 text-primary font-black text-sm uppercase tracking-widest">
                      Read Full Story <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-2" />
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          </div>

          {/* 3️⃣ Latest Posts Grid */}
          <div className="mb-20">
            <div className="flex items-center justify-between mb-12">
              <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Latest Insights</h2>
              <div className="hidden md:flex gap-2">
                {['Guide', 'Tips', 'Market', 'Safety'].map(cat => (
                  <Badge key={cat} variant="outline" className="cursor-pointer hover:bg-white hover:border-primary hover:text-primary transition-all font-bold text-[10px] uppercase tracking-widest px-3 py-1 border-slate-200 text-slate-400">
                    {cat}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12">
              {remainingPosts.map((post, index) => (
                <Link key={index} to={post.path} className="group flex flex-col">
                  <div className="relative h-64 rounded-[2rem] overflow-hidden mb-6 shadow-lg">
                    <img 
                      src={getPostLogo(post.title)} 
                      alt={post.title} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                    />
                    <div className="absolute top-4 left-4">
                      <Badge className={cn("font-black text-[9px] uppercase tracking-widest px-2.5 py-1 border-none shadow-lg", getCategoryColor(post.category))}>
                        {post.category}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 mb-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    <span className="flex items-center gap-1.5"><Calendar className="h-3 w-3" /> {format(new Date(post.datePublished), 'MMM d, yyyy')}</span>
                    <span className="flex items-center gap-1.5"><Clock className="h-3 w-3" /> {post.readingTime}</span>
                  </div>
                  
                  <h3 className="text-xl font-black text-slate-900 mb-4 leading-tight group-hover:text-primary transition-colors line-clamp-2">
                    {post.title}
                  </h3>
                  
                  <p className="text-slate-500 text-sm font-medium leading-relaxed mb-6 line-clamp-3">
                    {post.description}
                  </p>
                  
                  <div className="mt-auto flex items-center gap-2 text-slate-900 font-black text-xs uppercase tracking-widest group-hover:text-primary transition-colors">
                    Continue Reading <ChevronRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* 4️⃣ Bottom CTA */}
          <div className="relative rounded-[3rem] bg-primary p-8 md:p-20 text-center overflow-hidden shadow-2xl shadow-primary/20">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-black/10 rounded-full -ml-32 -mb-32 blur-3xl" />
            
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="text-3xl md:text-5xl font-black text-white mb-6 tracking-tight">
                Turn Your Vouchers Into <span className="text-slate-900">Instant Cash</span>
              </h2>
              <p className="text-white/80 text-lg font-medium mb-10 leading-relaxed">
                Don't let your unused gift cards expire. Join 5,000+ users who trust GC Bazar for the fastest payouts in India.
              </p>
              <Link to="/sell-vouchers">
                <Button className="bg-white hover:bg-slate-50 text-primary font-black text-lg px-12 py-8 rounded-2xl shadow-xl transition-all transform hover:scale-105 flex items-center justify-center gap-3 mx-auto">
                  <IndianRupee className="h-6 w-6" />
                  SELL VOUCHERS NOW
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default Blog;