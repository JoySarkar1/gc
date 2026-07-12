import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { allBlogPosts, BlogPost } from '@/data/blogPostsData';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight } from 'lucide-react';

interface RecommendedBlogsProps {
  currentPostPath: string;
}

const RecommendedBlogs: React.FC<RecommendedBlogsProps> = ({ currentPostPath }) => {
  const [recommended, setRecommended] = useState<BlogPost[]>([]);

  useEffect(() => {
    const filteredPosts = allBlogPosts.filter(post => post.path !== currentPostPath);

    // Shuffle the filtered posts and pick the first 3
    const shuffled = filteredPosts.sort(() => 0.5 - Math.random());
    setRecommended(shuffled.slice(0, 3));
  }, [currentPostPath]);

  if (recommended.length === 0) {
    return null; // Don't render if no recommendations
  }

  return (
    <section className="py-8 md:py-12 bg-gray-100">
      <div className="container mx-auto px-4 md:px-12">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-8 text-center">
          More from Our Blog
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {recommended.map((post) => (
            <Card key={post.path} className="shadow-lg hover:shadow-xl transition-shadow duration-300 flex flex-col">
              <CardHeader>
                <CardTitle className="text-xl font-semibold text-primary line-clamp-2">
                  <Link to={post.path} className="hover:underline">
                    {post.title}
                  </Link>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-grow">
                <p className="text-gray-700 text-base line-clamp-3 mb-4">{post.description}</p>
                <Link to={post.path} className="inline-flex items-center text-primary hover:text-primary-dark font-medium">
                  Read More <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default RecommendedBlogs;