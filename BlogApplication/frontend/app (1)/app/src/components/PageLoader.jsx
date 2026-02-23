// Import loading spinner icon from lucide-react
import { Loader2 } from 'lucide-react'

// Import React
import React from 'react'


/**
 * ==========================================================
 * PageLoader Component
 * ==========================================================
 * Purpose:
 * - Displays a centered loading spinner
 * - Used during full page data loading
 * - Typically shown when useQuery isLoading = true
 * 
 * Example Usage:
 * 
 * if (isLoading) {
 *   return <PageLoader />
 * }
 */

const PageLoader = () => {

  return (

    /**
     * Wrapper Section
     * 
     * w-full → Full width
     * flex → Flexbox layout
     * justify-center → Center horizontally
     * items-center → Center vertically
     * h-[60vh] → Takes 60% of viewport height
     */
    <section className='w-full flex justify-center items-center h-[60vh]'>

      {/* 
        Loader2 Icon
        size={25} → Icon size
        animate-spin → Rotation animation
        duration-1000 → 1 second rotation
        ease-in-out → Smooth animation
        text-orange-600 → Brand color
      */}
      <Loader2
        size={25}
        className='animate-spin duration-1000 ease-in-out text-orange-600'
      />

    </section>

  );
};

// Export component
export default PageLoader;
