import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { brandIcons } from '@/data/brandData'; // Import brandIcons from centralized data

interface AnimatedSloganProps {
  text: string;
  className?: string;
}

const AnimatedSlogan: React.FC<AnimatedSloganProps> = ({ text, className }) => {
  const words = text.split(' ');
  const [isMobile, setIsMobile] = useState(false);
  const [wordAnimated, setWordAnimated] = useState<boolean[]>([]); // Tracks if word has completed its initial animation
  const [showUnderlines, setShowUnderlines] = useState(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (isMobile) {
      setWordAnimated(words.map(() => true)); // All words considered animated on mobile
      setShowUnderlines(true); // Underlines visible instantly on mobile
      return;
    }

    // Desktop animation logic
    setWordAnimated(words.map(() => false)); // Start with all words not animated (will be translated down and invisible)
    setShowUnderlines(false);

    const wordTimers: NodeJS.Timeout[] = [];
    words.forEach((_, index) => {
      const timer = setTimeout(() => {
        setWordAnimated((prev) => {
          const newAnimated = [...prev];
          newAnimated[index] = true;
          return newAnimated;
        });
      }, index * 150); // Staggered delay for each word to start animating
      wordTimers.push(timer);
    });

    const totalWordAnimationDelay = words.length * 150;
    const underlinesStartDelay = totalWordAnimationDelay + 300; // Start underlines after words have mostly appeared

    const underlinesTimer = setTimeout(() => {
      setShowUnderlines(true);
    }, underlinesStartDelay);

    return () => {
      wordTimers.forEach(clearTimeout);
      clearTimeout(underlinesTimer);
    };
  }, [text, words.length, isMobile]); // Depend on words.length to re-trigger when text changes

  return (
    <div className={cn("text-center pt-8 pb-4 md:pt-16 md:pb-8 relative", className)}>
      <h2 className="text-3xl md:text-5xl font-extrabold leading-tight mb-2 font-display"> {/* Added font-display */}
        {words.map((word, index) => (
          <span
            key={index}
            className={cn(
              "inline-block mr-2 md:mr-4",
              "transition-all duration-500 ease-out", // Transition all properties (transform and opacity)
              word.toUpperCase() === 'CASH' ? 'text-secondary' : 'text-primary',
              // Desktop animation: start translated down and invisible, then animate up and fade in
              !isMobile && !wordAnimated[index] && "translate-y-4 opacity-0",
              // Desktop animation: end in place and fully visible
              !isMobile && wordAnimated[index] && "translate-y-0 opacity-100",
              // Mobile: always in place and fully visible
              isMobile && "translate-y-0 opacity-100"
            )}
            style={!isMobile ? { transitionDelay: `${index * 100}ms` } : undefined} // Re-added transitionDelay
          >
            {word.toUpperCase() === 'CASH' ? (
              <Link 
                to="/sell-vouchers" 
                className="rounded-lg px-2 py-1 transform transition-all duration-300 hover:scale-105 hover:bg-secondary hover:text-white"
              >
                {word}{' '}
              </Link>
            ) : (
              word + ' '
            )}
          </span>
        ))}
      </h2>
      {/* Underlines */}
      <div
        className={cn(
          "absolute bottom-0 left-1/2 -translate-x-1/2 h-1 bg-secondary rounded-full origin-center",
          isMobile ? "w-11/12 max-w-md" : (showUnderlines ? "w-full max-w-md animate-line-grow-round" : "w-0")
        )}
      ></div>
      <div
        className={cn(
          "absolute bottom-2 left-1/2 -translate-x-1/2 h-1 bg-primary rounded-full origin-center",
          isMobile ? "w-11/12 max-w-md" : (showUnderlines ? "w-full max-w-md animate-line-grow-round" : "w-0")
        )}
        style={!isMobile && showUnderlines ? { animationDelay: '100ms' } : undefined}
      ></div>
    </div>
  );
};

export default AnimatedSlogan;