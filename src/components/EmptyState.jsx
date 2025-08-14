/* eslint-disable react/prop-types */

const EmptyState = ({ icon, title, description, action, className = "" }) => {
  return (
    <div className={`text-center py-16 ${className}`}>
      {icon && (
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
          {icon}
        </div>
      )}
      <h2 className="text-2xl font-semibold text-gray-900 mb-2">{title}</h2>
      {description && (
        <p className="text-gray-600 mb-8 max-w-md mx-auto">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
};

export default EmptyState;
