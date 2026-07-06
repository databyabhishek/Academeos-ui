import { useEffectiveFlag } from '../hooks/useFeatureFlags';
import { Navigate } from 'react-router-dom';

export function FeatureProtectedRoute({ featureKey, children }) {
  const { data: enabled, isLoading } = useEffectiveFlag(featureKey);

  if (isLoading) {
    // Show a loading spinner (or skeleton)
    return <div className="flex items-center justify-center h-96">Loading...</div>;
  }

  if (!enabled) {
    // Redirect to dashboard (or show a "Feature not available" page)
    return <Navigate to="/" replace />;
  }

  return children;
}