// Import Loader2 icon from lucide-react
// This is a modern icon library
import { Loader2 } from 'lucide-react'

// Import React
import React from 'react'


/**
 * ==========================================================
 * Loader Component
 * ==========================================================
 * Purpose:
 * - Reusable loading spinner component
 * - Used during API calls (isLoading / isPending)
 * - Accepts optional className for customization
 * 
 * Example Usage:
 * 
 * <Loader />
 * 
 * <Loader className="text-white text-lg" />
 */

const Loader = ({ className = "" }) => {

  return (

    /**
     * Loader2 Icon
     * 
     * size={16} → icon size
     * animate-spin → Tailwind class for rotation animation
     * duration-1000 → rotation duration (1 second)
     * ease-in-out → smooth animation
     * ms-2 → left margin spacing
     * + className → allows custom styling from parent
     */
    <Loader2
      size={16}
      className={
        'animate-spin duration-1000 ease-in-out ms-2 ' + className
      }
    />

  );
};

// Export component so it can be used anywhere
export default Loader;
