import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import Seo from '@/components/Seo'; // Import Seo component
import Layout from '@/components/Layout'; // Import Layout for consistent styling

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname,
    );
  }, [location.pathname]);

  return (
    <Layout>
      <Seo
        title="Page Not Found | GC BAZAR"
        description="The page you requested could not be found on GC BAZAR. Please check the URL or navigate back to our homepage to sell your gift cards."
        canonicalUrl="https://www.gcbazar.in/404" // Updated canonicalUrl for 404 page
      />
      <div className="min-h-[calc(100vh-150px)] flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">404</h1>
          <p className="text-xl text-gray-600 mb-4">Oops! Page not found</p>
          <a href="/" className="text-blue-500 hover:text-blue-700 underline">
            Return to Home
          </a>
        </div>
      </div>
    </Layout>
  );
};

export default NotFound;