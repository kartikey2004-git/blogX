import conf from "@/conf/conf.js";

const ConfigStatus = () => {
  const configStatus = {
    appwriteUrl: conf.appwriteUrl && conf.appwriteUrl !== 'undefined',
    appwriteProjectId: conf.appwriteProjectId && conf.appwriteProjectId !== 'undefined',
    appwriteDatabaseId: conf.appwriteDatabaseId && conf.appwriteDatabaseId !== 'undefined',
    appwriteCollectionId: conf.appwriteCollectionId && conf.appwriteCollectionId !== 'undefined',
    appwriteBucketId: conf.appwriteBucketId && conf.appwriteBucketId !== 'undefined',
  };

  const allConfigured = Object.values(configStatus).every(Boolean);

  if (allConfigured) {
    return null; // Don't show anything if all is configured
  }

  return (
    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
      <div className="flex items-start">
        <svg className="w-5 h-5 text-yellow-400 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
        </svg>
        <div>
          <h3 className="text-sm font-medium text-yellow-800">
            Configuration Required
          </h3>
          <div className="mt-2 text-sm text-yellow-700">
            <p className="mb-2">
              Some Appwrite configuration is missing. Please create a <code className="bg-yellow-100 px-1 rounded">.env</code> file with your Appwrite credentials.
            </p>
            <div className="space-y-1 text-xs">
              {!configStatus.appwriteUrl && <div>❌ VITE_APPWRITE_URL</div>}
              {!configStatus.appwriteProjectId && <div>❌ VITE_APPWRITE_PROJECT_ID</div>}
              {!configStatus.appwriteDatabaseId && <div>❌ VITE_APPWRITE_DATABASE_ID</div>}
              {!configStatus.appwriteCollectionId && <div>❌ VITE_APPWRITE_COLLECTION_ID</div>}
              {!configStatus.appwriteBucketId && <div>❌ VITE_APPWRITE_BUCKET_ID</div>}
            </div>
            <p className="mt-2">
              Copy <code className="bg-yellow-100 px-1 rounded">env.example</code> to <code className="bg-yellow-100 px-1 rounded">.env</code> and fill in your values.
            </p>
            <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded text-xs text-blue-800">
              <p className="font-medium mb-1">💡 Note about Image Loading:</p>
              <p>If you&apos;re on a free Appwrite plan, image transformations may be blocked. The app will automatically fall back to direct file access.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfigStatus;
