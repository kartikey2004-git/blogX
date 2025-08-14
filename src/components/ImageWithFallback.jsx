/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import imageService from "@/services/imageService.js";

const ImageWithFallback = ({ 
  fileId, 
  alt, 
  className = "", 
  fallbackIcon = null,
  showLoading = true,
  preprocess = false,
  maxWidth = 800,
  maxHeight = 600
}) => {
  const [imageUrl, setImageUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    if (!fileId) {
      setLoading(false);
      setError(true);
      return;
    }

    const loadImage = async () => {
      setLoading(true);
      setError(false);
      
      try {
        let url = fileId;

        // If it's a file object, create preview URL
        if (fileId instanceof File) {
          if (preprocess) {
            // Pre-process the image before creating preview
            const processedFile = await imageService.preprocessImage(fileId, {
              maxWidth,
              maxHeight,
              quality: 0.8
            });
            url = imageService.createPreviewUrl(processedFile);
          } else {
            url = imageService.createPreviewUrl(fileId);
          }
        }
        // If it's a string URL, validate it
        else if (typeof fileId === 'string') {
          const isValid = await imageService.validateImageUrl(fileId);
          if (!isValid) {
            throw new Error('Invalid image URL');
          }
        }

        setImageUrl(url);
        setLoading(false);
        setError(false);

      } catch (err) {
        console.error('Error loading image:', err);
        setError(true);
        setLoading(false);
      }
    };

    loadImage();

    // Cleanup function to revoke object URLs
    return () => {
      if (imageUrl && imageUrl.startsWith('blob:')) {
        imageService.revokePreviewUrl(imageUrl);
      }
    };
  }, [fileId, retryCount, preprocess, maxWidth, maxHeight]);

  const handleRetry = () => {
    setRetryCount(prev => prev + 1);
  };

  const handleImageError = () => {
    setError(true);
    setLoading(false);
  };

  const handleImageLoad = () => {
    setLoading(false);
    setError(false);
  };

  // Loading state
  if (loading && showLoading) {
    return (
      <div className={`bg-gray-200 animate-pulse flex items-center justify-center ${className}`}>
        <div className="w-8 h-8 border-4 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
      </div>
    );
  }

  // Error state or no image
  if (error || !imageUrl) {
    return (
      <div className={`bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center ${className}`}>
        <div className="text-center">
          {fallbackIcon || (
            <svg className="w-12 h-12 text-gray-400 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          )}
          <p className="text-xs text-gray-500 mb-2">
            {!fileId ? "No image" : "Image failed to load"}
          </p>
          {fileId && (
            <button
              onClick={handleRetry}
              className="text-xs text-blue-600 hover:text-blue-800 underline"
            >
              Retry
            </button>
          )}
        </div>
      </div>
    );
  }

  // Success state
  return (
    <img
      src={imageUrl}
      alt={alt}
      className={className}
      onError={handleImageError}
      onLoad={handleImageLoad}
    />
  );
};

export default ImageWithFallback;
