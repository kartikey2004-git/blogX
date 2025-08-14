const conf = {
  appwriteUrl: String(import.meta.env.VITE_APPWRITE_URL),
  appwriteProjectId: String(import.meta.env.VITE_APPWRITE_PROJECT_ID),
  appwriteDatabaseId: String(import.meta.env.VITE_APPWRITE_DATABASE_ID),
  appwriteCollectionId: String(import.meta.env.VITE_APPWRITE_COLLECTION_ID),
  appwriteBucketId: String(import.meta.env.VITE_APPWRITE_BUCKET_ID),
};

// Debug configuration in development
if (import.meta.env.DEV) {
  console.log("Appwrite Configuration:", {
    appwriteUrl: conf.appwriteUrl,
    appwriteProjectId: conf.appwriteProjectId,
    appwriteDatabaseId: conf.appwriteDatabaseId,
    appwriteCollectionId: conf.appwriteCollectionId,
    appwriteBucketId: conf.appwriteBucketId,
  });
  
  // Check for missing environment variables
  const missingVars = [];
  if (!conf.appwriteUrl || conf.appwriteUrl === 'undefined') missingVars.push('VITE_APPWRITE_URL');
  if (!conf.appwriteProjectId || conf.appwriteProjectId === 'undefined') missingVars.push('VITE_APPWRITE_PROJECT_ID');
  if (!conf.appwriteDatabaseId || conf.appwriteDatabaseId === 'undefined') missingVars.push('VITE_APPWRITE_DATABASE_ID');
  if (!conf.appwriteCollectionId || conf.appwriteCollectionId === 'undefined') missingVars.push('VITE_APPWRITE_COLLECTION_ID');
  if (!conf.appwriteBucketId || conf.appwriteBucketId === 'undefined') missingVars.push('VITE_APPWRITE_BUCKET_ID');
  
  if (missingVars.length > 0) {
    console.error("❌ Missing environment variables:", missingVars);
    console.error("Please create a .env file based on env.example and fill in your Appwrite credentials");
  } else {
    console.log("✅ All environment variables are configured");
  }
}

export default conf;
