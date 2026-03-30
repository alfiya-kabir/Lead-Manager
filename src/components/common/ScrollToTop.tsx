import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * ScrollToTop Component
 * 
 * Automatically scrolls the main content area to top when:
 * - Route pathname changes
 * - URL search params change (for actions like view, edit, create)
 * 
 * This fixes the issue where opening a detail view from a scrolled list
 * would preserve the scroll position instead of starting at the top.
 */
export const ScrollToTop = () => {
  const location = useLocation();

  useEffect(() => {
    // Find the main scrollable container
    const mainElement = document.querySelector('main.overflow-y-auto');
    
    if (mainElement) {
      // Scroll the main container to top with smooth animation
      mainElement.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    } else {
      // Fallback to window scroll if main element not found
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    }
  }, [location.pathname, location.search]);

  return null;
};

export default ScrollToTop;
