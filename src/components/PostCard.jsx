/* eslint-disable react/prop-types */

import { Link } from "react-router-dom";
import ImageWithFallback from "./ImageWithFallback";
import imageService from "@/services/imageService.js";

const PostCard = ({ $id, title, featuredImage, content }) => {
  const truncateContent = (text, maxLength = 100) => {
    if (!text) return "";
    const strippedText = text.replace(/<[^>]*>/g, "");
    return strippedText.length > maxLength
      ? strippedText.substring(0, maxLength) + "..."
      : strippedText;
  };

  // Generate optimized image URL for the card
  const getOptimizedImageUrl = () => {
    if (!featuredImage) return null;
    
    // If it's a URL string, optimize it for card display
    if (typeof featuredImage === 'string') {
      return imageService.getOptimizedUrl(featuredImage, {
        width: 400,
        height: 300,
        quality: 'auto'
      });
    }
    
    return featuredImage;
  };

  return (
    <Link to={`/post/${$id}`}>
      <div className="w-full bg-white rounded-xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden group">
        <div className="w-full aspect-video mb-4 relative overflow-hidden">
          <ImageWithFallback
            fileId={getOptimizedImageUrl()}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
            fallbackIcon={
              <svg className="w-12 h-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            }
            preprocess={false}
            maxWidth={400}
            maxHeight={300}
          />
        </div>
        <div className="p-4">
          <h2 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors duration-200">
            {title}
          </h2>
          {content && (
            <p className="text-gray-600 text-sm line-clamp-3">
              {truncateContent(content)}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
};

export default PostCard;
