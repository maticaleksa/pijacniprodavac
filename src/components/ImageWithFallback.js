"use client"

import React, { useState, useEffect } from 'react';

const ImageWithFallback = ({ src, alt, style, containerStyle, className = "" }) => {
  const [imageSrc, setImageSrc] = useState(src);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setImageSrc(src);
    setHasError(false);
  }, [src]);

  const handleImageError = () => {
    if (!hasError) {
      setImageSrc('https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?w=400&h=400&fit=crop');
      setHasError(true);
    }
  };

  // Combine Tailwind classes with any additional className prop
  const containerClasses = `bg-gray-100 bg-cover bg-center bg-no-repeat ${className}`;

  return (
    <div 
      className={containerClasses}
      style={{
        ...containerStyle,
        backgroundImage: `url(${imageSrc})`,
      }}
    >
      <img
        src={imageSrc}
        alt={alt}
        className="hidden"
        onError={handleImageError}
      />
    </div>
  );
};

export default ImageWithFallback;