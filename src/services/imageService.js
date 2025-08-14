class ImageService {
  constructor() {
    this.maxFileSize = 5 * 1024 * 1024; // 5MB
    this.allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    this.thumbnailSize = 300;
    this.mediumSize = 800;
    this.largeSize = 1200;
  }

  // Validate file before upload
  validateFile(file) {
    if (!file) {
      throw new Error('No file provided');
    }

    if (!this.allowedTypes.includes(file.type)) {
      throw new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed.');
    }

    if (file.size > this.maxFileSize) {
      throw new Error('File size must be less than 5MB');
    }

    return true;
  }

  // Pre-process image (resize, compress) before upload
  async preprocessImage(file, options = {}) {
    this.validateFile(file);

    const {
      maxWidth = this.mediumSize,
      maxHeight = this.mediumSize,
      quality = 0.8,
      format = 'jpeg'
    } = options;

    return new Promise((resolve, reject) => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        // Calculate new dimensions maintaining aspect ratio
        let { width, height } = img;
        
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width *= ratio;
          height *= ratio;
        }

        // Set canvas dimensions
        canvas.width = width;
        canvas.height = height;

        // Draw and resize image
        ctx.drawImage(img, 0, 0, width, height);

        // Convert to blob with specified quality and format
        canvas.toBlob(
          (blob) => {
            if (blob) {
              // Create new file with processed image
              const processedFile = new File([blob], file.name, {
                type: `image/${format}`,
                lastModified: Date.now()
              });
              resolve(processedFile);
            } else {
              reject(new Error('Failed to process image'));
            }
          },
          `image/${format}`,
          quality
        );
      };

      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(file);
    });
  }

  // Generate multiple sizes for responsive images
  async generateResponsiveImages(file) {
    const sizes = [
      { name: 'thumbnail', size: this.thumbnailSize },
      { name: 'medium', size: this.mediumSize },
      { name: 'large', size: this.largeSize }
    ];

    const processedImages = {};

    for (const { name, size } of sizes) {
      processedImages[name] = await this.preprocessImage(file, {
        maxWidth: size,
        maxHeight: size,
        quality: name === 'thumbnail' ? 0.7 : 0.8
      });
    }

    return processedImages;
  }

  // Create object URL for immediate preview
  createPreviewUrl(file) {
    return URL.createObjectURL(file);
  }

  // Clean up object URLs to prevent memory leaks
  revokePreviewUrl(url) {
    if (url && url.startsWith('blob:')) {
      URL.revokeObjectURL(url);
    }
  }

  // Generate optimized image URL with transformations
  getOptimizedUrl(imageUrl, options = {}) {
    if (!imageUrl) return null;

    const {
      width,
      height,
      quality = 'auto',
      format = 'auto'
    } = options;

    // If it's a blob URL, return as-is (for local previews)
    if (imageUrl.startsWith('blob:')) {
      return imageUrl;
    }

    // For external URLs, you can add transformation parameters
    // This is useful if you're using a CDN that supports URL parameters
    if (width || height) {
      const params = new URLSearchParams();
      if (width) params.append('w', width);
      if (height) params.append('h', height);
      if (quality !== 'auto') params.append('q', quality);
      if (format !== 'auto') params.append('f', format);
      
      const separator = imageUrl.includes('?') ? '&' : '?';
      return `${imageUrl}${separator}${params.toString()}`;
    }

    return imageUrl;
  }

  // Generate thumbnail URL
  getThumbnailUrl(imageUrl, size = this.thumbnailSize) {
    return this.getOptimizedUrl(imageUrl, { width: size, height: size });
  }

  // Generate responsive image URLs for different screen sizes
  getResponsiveUrls(imageUrl) {
    return {
      thumbnail: this.getThumbnailUrl(imageUrl, 150),
      small: this.getOptimizedUrl(imageUrl, { width: 400, height: 300 }),
      medium: this.getOptimizedUrl(imageUrl, { width: 800, height: 600 }),
      large: this.getOptimizedUrl(imageUrl, { width: 1200, height: 900 }),
      original: imageUrl
    };
  }

  // Check if image URL is valid
  async validateImageUrl(url) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = url;
    });
  }

  // Get image dimensions
  async getImageDimensions(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        resolve({
          width: img.naturalWidth,
          height: img.naturalHeight,
          aspectRatio: img.naturalWidth / img.naturalHeight
        });
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = URL.createObjectURL(file);
    });
  }

  // Convert file to base64 (useful for storing in database)
  async fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
  }

  // Convert base64 to file
  base64ToFile(base64String, filename, mimeType) {
    const arr = base64String.split(',');
    const mime = mimeType || arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    
    return new File([u8arr], filename, { type: mime });
  }
}

const imageService = new ImageService();
export default imageService;
