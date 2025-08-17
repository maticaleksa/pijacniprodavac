"use client"

import React, { useState, useEffect } from 'react';

const ImageWithFallback = ({ src, alt, style, containerStyle }) => {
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

  return (
    <div style={{
      ...containerStyle,
      backgroundImage: `url(${imageSrc})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center center',
      backgroundRepeat: 'no-repeat',
      backgroundColor: '#f3f4f6'
    }}>
      <img
        src={imageSrc}
        alt={alt}
        style={{ display: 'none' }}
        onError={handleImageError}
      />
    </div>
  );
};

export default ImageWithFallback;