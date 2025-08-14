/**
 * Image optimization utilities for better performance
 */

// Default image sizes
const DEFAULT_SIZES = {
  thumbnail: 150,
  small: 400,
  medium: 800,
  large: 1200,
  xl: 1600
};

// Quality settings for different use cases
const QUALITY_PRESETS = {
  thumbnail: 0.7,
  small: 0.75,
  medium: 0.8,
  large: 0.85,
  xl: 0.9
};

/**
 * Generate optimized image URL with size parameters
 * @param {string} imageUrl - Original image URL
 * @param {Object} options - Optimization options
 * @param {number} options.width - Target width
 * @param {number} options.height - Target height
 * @param {number} options.quality - Image quality (0-1)
 * @param {string} options.format - Output format
 * @returns {string} Optimized image URL
 */
export const getOptimizedImageUrl = (imageUrl, options = {}) => {
  if (!imageUrl) return null;

  const {
    width,
    height,
    quality = 0.8,
    format = 'auto'
  } = options;

  // If it's a blob URL, return as-is (for local previews)
  if (imageUrl.startsWith('blob:')) {
    return imageUrl;
  }

  // For external URLs, add transformation parameters
  if (width || height || quality !== 0.8 || format !== 'auto') {
    const params = new URLSearchParams();
    if (width) params.append('w', width);
    if (height) params.append('h', height);
    if (quality !== 0.8) params.append('q', Math.round(quality * 100));
    if (format !== 'auto') params.append('f', format);
    
    const separator = imageUrl.includes('?') ? '&' : '?';
    return `${imageUrl}${separator}${params.toString()}`;
  }

  return imageUrl;
};

/**
 * Generate responsive image URLs for different screen sizes
 * @param {string} imageUrl - Original image URL
 * @param {Object} customSizes - Custom size overrides
 * @returns {Object} Object with different size URLs
 */
export const getResponsiveImageUrls = (imageUrl, customSizes = {}) => {
  const sizes = { ...DEFAULT_SIZES, ...customSizes };
  const urls = {};

  Object.entries(sizes).forEach(([size, dimension]) => {
    urls[size] = getOptimizedImageUrl(imageUrl, {
      width: dimension,
      height: dimension,
      quality: QUALITY_PRESETS[size] || 0.8
    });
  });

  urls.original = imageUrl;
  return urls;
};

/**
 * Generate thumbnail URL
 * @param {string} imageUrl - Original image URL
 * @param {number} size - Thumbnail size
 * @returns {string} Thumbnail URL
 */
export const getThumbnailUrl = (imageUrl, size = DEFAULT_SIZES.thumbnail) => {
  return getOptimizedImageUrl(imageUrl, {
    width: size,
    height: size,
    quality: QUALITY_PRESETS.thumbnail
  });
};

/**
 * Generate medium-sized image URL
 * @param {string} imageUrl - Original image URL
 * @param {number} size - Medium size
 * @returns {string} Medium image URL
 */
export const getMediumImageUrl = (imageUrl, size = DEFAULT_SIZES.medium) => {
  return getOptimizedImageUrl(imageUrl, {
    width: size,
    height: size,
    quality: QUALITY_PRESETS.medium
  });
};

/**
 * Generate large image URL
 * @param {string} imageUrl - Original image URL
 * @param {number} size - Large size
 * @returns {string} Large image URL
 */
export const getLargeImageUrl = (imageUrl, size = DEFAULT_SIZES.large) => {
  return getOptimizedImageUrl(imageUrl, {
    width: size,
    height: size,
    quality: QUALITY_PRESETS.large
  });
};

/**
 * Check if image URL is valid
 * @param {string} url - Image URL to validate
 * @returns {Promise<boolean>} Whether the URL is valid
 */
export const validateImageUrl = (url) => {
  return new Promise((resolve) => {
    if (!url) {
      resolve(false);
      return;
    }

    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = url;
  });
};

/**
 * Get image dimensions from URL
 * @param {string} url - Image URL
 * @returns {Promise<Object>} Image dimensions
 */
export const getImageDimensions = (url) => {
  return new Promise((resolve, reject) => {
    if (!url) {
      reject(new Error('No URL provided'));
      return;
    }

    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight,
        aspectRatio: img.naturalWidth / img.naturalHeight
      });
    };
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = url;
  });
};

/**
 * Generate srcset for responsive images
 * @param {string} imageUrl - Base image URL
 * @param {Array} sizes - Array of size objects with width and descriptor
 * @returns {string} Srcset string
 */
export const generateSrcset = (imageUrl, sizes = [
  { width: 400, descriptor: '400w' },
  { width: 800, descriptor: '800w' },
  { width: 1200, descriptor: '1200w' }
]) => {
  return sizes
    .map(({ width, descriptor }) => {
      const optimizedUrl = getOptimizedImageUrl(imageUrl, { width });
      return `${optimizedUrl} ${descriptor}`;
    })
    .join(', ');
};

/**
 * Generate sizes attribute for responsive images
 * @param {Array} breakpoints - Array of breakpoint objects
 * @returns {string} Sizes attribute string
 */
export const generateSizes = (breakpoints = [
  { media: '(max-width: 640px)', size: '100vw' },
  { media: '(max-width: 1024px)', size: '50vw' },
  { media: '(min-width: 1025px)', size: '33vw' }
]) => {
  return breakpoints
    .map(({ media, size }) => `${media} ${size}`)
    .join(', ');
};

export default {
  getOptimizedImageUrl,
  getResponsiveImageUrls,
  getThumbnailUrl,
  getMediumImageUrl,
  getLargeImageUrl,
  validateImageUrl,
  getImageDimensions,
  generateSrcset,
  generateSizes,
  DEFAULT_SIZES,
  QUALITY_PRESETS
};
