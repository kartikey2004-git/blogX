import conf from "@/conf/conf.js";
import { Client, ID, Databases, Storage, Query } from "appwrite";

export class Service {
  client = new Client();
  databases;
  bucket;

  constructor() {
    this.client
      .setEndpoint(conf.appwriteUrl)
      .setProject(conf.appwriteProjectId);
    this.databases = new Databases(this.client);
    this.bucket = new Storage(this.client);
  }

  async createPost({ title, slug, content, featuredImage, status, userId }) {
    try {
      if (!title || !slug || !content || !featuredImage || !status || !userId) {
        throw new Error("All required fields must be provided");
      }

      return await this.databases.createDocument(
        conf.appwriteDatabaseId,
        conf.appwriteCollectionId,
        slug,
        {
          title,
          content,
          featuredImage,
          status,
          userId,
        }
      );
    } catch (error) {
      console.error("Appwrite service :: createPost :: error", error);
      
      if (error.code === 409) {
        throw new Error("A post with this slug already exists");
      } else if (error.code === 400) {
        throw new Error("Invalid data provided");
      } else if (error.code === 401) {
        throw new Error("Unauthorized. Please log in again");
      } else if (error.message) {
        throw new Error(error.message);
      } else {
        throw new Error("Failed to create post. Please try again.");
      }
    }
  }

  async updatePost(slug, { title, content, featuredImage, status }) {
    try {
      if (!title || !content || !status) {
        throw new Error("Title, content, and status are required");
      }

      return await this.databases.updateDocument(
        conf.appwriteDatabaseId,
        conf.appwriteCollectionId,
        slug,
        {
          title,
          content,
          featuredImage,
          status,
        }
      );
    } catch (error) {
      console.error("Appwrite service :: updatePost :: error", error);
      
      if (error.code === 404) {
        throw new Error("Post not found");
      } else if (error.code === 401) {
        throw new Error("Unauthorized. Please log in again");
      } else if (error.message) {
        throw new Error(error.message);
      } else {
        throw new Error("Failed to update post. Please try again.");
      }
    }
  }

  async deletePost(slug) {
    try {
      await this.databases.deleteDocument(
        conf.appwriteDatabaseId,
        conf.appwriteCollectionId,
        slug
      );
      return true;
    } catch (error) {
      console.error("Appwrite service :: deletePost :: error", error);
      
      if (error.code === 404) {
        throw new Error("Post not found");
      } else if (error.code === 401) {
        throw new Error("Unauthorized. Please log in again");
      } else if (error.message) {
        throw new Error(error.message);
      } else {
        throw new Error("Failed to delete post. Please try again.");
      }
    }
  }

  async getPost(slug) {
    try {
      if (!slug) {
        throw new Error("Post slug is required");
      }

      return await this.databases.getDocument(
        conf.appwriteDatabaseId,
        conf.appwriteCollectionId,
        slug
      );
    } catch (error) {
      console.error("Appwrite service :: getPost :: error", error);
      
      if (error.code === 404) {
        throw new Error("Post not found");
      } else if (error.message) {
        throw new Error(error.message);
      } else {
        throw new Error("Failed to fetch post. Please try again.");
      }
    }
  }

  async getPosts(queries = [Query.equal("status", "active")]) {
    try {
      return await this.databases.listDocuments(
        conf.appwriteDatabaseId,
        conf.appwriteCollectionId,
        queries
      );
    } catch (error) {
      console.error("Appwrite service :: getPosts :: error", error);
      
      if (error.code === 401) {
        throw new Error("Unauthorized. Please log in again");
      } else if (error.message) {
        throw new Error(error.message);
      } else {
        throw new Error("Failed to fetch posts. Please try again.");
      }
    }
  }

  // file upload service
  async uploadFile(file) {
    try {
      if (!file) {
        throw new Error("No file provided");
      }

      // Validate file size (5MB limit)
      const maxSize = 5 * 1024 * 1024;
      if (file.size > maxSize) {
        throw new Error("File size must be less than 5MB");
      }

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        throw new Error("Only image files are allowed (JPEG, PNG, GIF, WebP)");
      }

      return await this.bucket.createFile(
        conf.appwriteBucketId,
        ID.unique(),
        file
      );
    } catch (error) {
      console.error("Appwrite service :: uploadFile :: error", error);
      
      if (error.code === 413) {
        throw new Error("File too large. Maximum size is 5MB");
      } else if (error.code === 400) {
        throw new Error("Invalid file type. Only images are allowed");
      } else if (error.message) {
        throw new Error(error.message);
      } else {
        throw new Error("Failed to upload file. Please try again.");
      }
    }
  }

  async deleteFile(fileId) {
    try {
      if (!fileId) {
        console.warn("No file ID provided for deletion");
        return true;
      }

      await this.bucket.deleteFile(conf.appwriteBucketId, fileId);
      return true;
    } catch (error) {
      console.error("Appwrite service :: deleteFile :: error", error);
      
      if (error.code === 404) {
        console.warn("File not found for deletion");
        return true; // File doesn't exist, consider it deleted
      } else {
        console.error("Failed to delete file:", error);
        return false;
      }
    }
  }

  getFilePreview(fileId) {
    if (!fileId) {
      console.warn("getFilePreview: No fileId provided");
      return null;
    }
    
    try {
      // Try to get the file preview (may fail on free plans)
      const previewUrl = this.bucket.getFilePreview(conf.appwriteBucketId, fileId);
      console.log("getFilePreview:", { fileId, bucketId: conf.appwriteBucketId, previewUrl });
      return previewUrl;
    } catch (error) {
      console.error("Appwrite service :: getFilePreview :: error", error);
      
      // If image transformations are blocked, try to get the file directly
      if (error.code === 403 && error.type === 'storage_image_transformations_blocked') {
        console.warn("Image transformations blocked. Trying direct file access...");
        try {
          // Use getFileView instead, which doesn't require transformations
          const directUrl = this.bucket.getFileView(conf.appwriteBucketId, fileId);
          console.log("Using direct file access:", directUrl);
          return directUrl;
        } catch (directError) {
          console.error("Direct file access also failed:", directError);
          return null;
        }
      }
      
      console.error("getFilePreview failed for fileId:", fileId, "bucketId:", conf.appwriteBucketId);
      return null;
    }
  }
}

const service = new Service();
export default service;
