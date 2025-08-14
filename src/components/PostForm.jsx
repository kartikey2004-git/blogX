/* eslint-disable react/prop-types */
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import appwriteService from "../appwrite/config.js";
import imageService from "@/services/imageService.js";
import { Input } from "./ui/input.jsx";
import RTE from "./RTE.jsx";
import { Button } from "./ui/button.jsx";
import LoadingSpinner from "./LoadingSpinner";
import ImageWithFallback from "./ImageWithFallback";

const PostForm = ({ post }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [imageProcessing, setImageProcessing] = useState(false);
  
  const { register, handleSubmit, watch, setValue, control, getValues, formState: { errors } } =
    useForm({
      defaultValues: {
        title: post?.title || "",
        slug: post?.$id || "",
        content: post?.content || "",
        status: post?.status || "active",
      },
    });

  const navigate = useNavigate();
  const userData = useSelector((state) => state.auth.userData);

  // Handle image selection and preprocessing
  const handleImageChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      setImageProcessing(true);
      
      // Validate file
      imageService.validateFile(file);
      
      // Create preview
      const previewUrl = imageService.createPreviewUrl(file);
      setImagePreview(previewUrl);
      setSelectedImage(file);
      
    } catch (error) {
      setError(error.message);
      setImagePreview(null);
      setSelectedImage(null);
    } finally {
      setImageProcessing(false);
    }
  };

  // Cleanup preview URLs on unmount
  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith('blob:')) {
        imageService.revokePreviewUrl(imagePreview);
      }
    };
  }, [imagePreview]);

  const submit = async (data) => {
    setIsSubmitting(true);
    setError("");
    
    try {
      if (post) {
        // Update existing post
        let fileId = post.featuredImage;
        
        if (selectedImage) {
          // Pre-process image before upload
          const processedImage = await imageService.preprocessImage(selectedImage, {
            maxWidth: 800,
            maxHeight: 600,
            quality: 0.8
          });

          const file = await appwriteService.uploadFile(processedImage);
          if (file) {
            fileId = file.$id;
            // Delete old image if it exists
            if (post.featuredImage) {
              await appwriteService.deleteFile(post.featuredImage);
            }
          }
        }

        const dbPost = await appwriteService.updatePost(post.$id, {
          title: data.title,
          content: data.content,
          status: data.status,
          featuredImage: fileId,
        });

        if (dbPost) {
          navigate(`/post/${dbPost.$id}`);
        } else {
          setError("Failed to update post. Please try again.");
        }
      } else {
        // Create new post
        if (!selectedImage) {
          setError("Please select a featured image.");
          setIsSubmitting(false);
          return;
        }

        // Pre-process image before upload
        const processedImage = await imageService.preprocessImage(selectedImage, {
          maxWidth: 800,
          maxHeight: 600,
          quality: 0.8
        });

        const file = await appwriteService.uploadFile(processedImage);
        if (file) {
          const dbPost = await appwriteService.createPost({
            title: data.title,
            slug: data.slug,
            content: data.content,
            status: data.status,
            featuredImage: file.$id,
            userId: userData.$id,
          });

          if (dbPost) {
            navigate(`/post/${dbPost.$id}`);
          } else {
            setError("Failed to create post. Please try again.");
          }
        } else {
          setError("Failed to upload image. Please try again.");
        }
      }
    } catch (error) {
      console.error("Error submitting post:", error);
      setError(error.message || "An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const slugTransform = useCallback((value) => {
    if (value && typeof value === "string")
      return value
        .trim()
        .toLowerCase()
        .replace(/[^a-zA-Z\d\s]+/g, "-")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");

    return "";
  }, []);

  useEffect(() => {
    const subscription = watch((value, { name }) => {
      if (name === "title") {
        setValue("slug", slugTransform(value.title), { shouldValidate: true });
      }
    });

    return () => subscription.unsubscribe();
  }, [watch, slugTransform, setValue]);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          {post ? "Edit Post" : "Create New Post"}
        </h1>
        <p className="text-gray-600">
          {post ? "Update your post content and settings" : "Share your thoughts with the world"}
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center">
            <svg className="w-5 h-5 text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <p className="text-red-600">{error}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(submit)} className="flex flex-col lg:flex-row gap-8">
        <div className="flex-1 space-y-6">
          <div>
            <Input
              label="Title"
              placeholder="Enter post title"
              className="text-lg"
              {...register("title", { 
                required: "Title is required",
                minLength: { value: 3, message: "Title must be at least 3 characters" }
              })}
            />
            {errors.title && (
              <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
            )}
          </div>

          <div>
            <Input
              label="Slug"
              placeholder="Post URL slug"
              className="text-sm"
              {...register("slug", { 
                required: "Slug is required",
                pattern: { value: /^[a-z0-9-]+$/, message: "Slug can only contain lowercase letters, numbers, and hyphens" }
              })}
              onInput={(e) => {
                setValue("slug", slugTransform(e.currentTarget.value), {
                  shouldValidate: true,
                });
              }}
            />
            {errors.slug && (
              <p className="mt-1 text-sm text-red-600">{errors.slug.message}</p>
            )}
          </div>

          <div>
            <RTE
              label="Content"
              name="content"
              control={control}
              defaultValue={getValues("content")}
              placeholder="Start writing your post..."
              minHeight="400px"
              maxHeight="800px"
              error={errors.content}
            />
            {errors.content && (
              <p className="mt-1 text-sm text-red-600">{errors.content.message}</p>
            )}
          </div>
        </div>

        <div className="w-full lg:w-80 space-y-6">
          <div>
            <Input
              label="Featured Image"
              type="file"
              accept="image/png, image/jpg, image/jpeg, image/gif, image/webp"
              onChange={handleImageChange}
              className="text-sm"
            />
            <p className="text-xs text-gray-500 mt-1">
              Images will be automatically optimized to 800x600px for best performance
            </p>
            {errors.image && (
              <p className="mt-1 text-sm text-red-600">{errors.image.message}</p>
            )}
          </div>

          {/* Image Preview */}
          {(imagePreview || (post && post.featuredImage)) && (
            <div className="w-full">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {post ? "Current Image" : "Image Preview"}
              </label>
              <div className="w-full h-48 rounded-lg border overflow-hidden">
                <ImageWithFallback
                  fileId={imagePreview || post.featuredImage}
                  alt={post?.title || "Image preview"}
                  className="w-full h-full object-cover"
                  preprocess={false}
                />
              </div>
              {imageProcessing && (
                <div className="mt-2 text-xs text-blue-600">
                  <LoadingSpinner size="sm" /> Processing image...
                </div>
              )}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              {...register("status", { required: "Status is required" })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="active">Published</option>
              <option value="inactive">Draft</option>
            </select>
            {errors.status && (
              <p className="mt-1 text-sm text-red-600">{errors.status.message}</p>
            )}
          </div>

          <Button
            type="submit"
            disabled={isSubmitting || imageProcessing}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400"
          >
            {isSubmitting ? (
              <div className="flex items-center gap-2">
                <LoadingSpinner size="sm" />
                {post ? "Updating..." : "Creating..."}
              </div>
            ) : (
              post ? "Update Post" : "Create Post"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default PostForm;
