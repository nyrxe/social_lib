'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/src/context/AuthContext';
import { apiClient } from '@/src/lib/apiClient';
import Navbar from '@/src/components/Navbar';
import ActivityCard, { Activity } from '@/src/components/ActivityCard';

export default function FeedPage() {
  const { user, token, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);

  // Redirect if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login');
    }
  }, [user, authLoading, router]);

  // Fetch feed on mount and when page changes
  useEffect(() => {
    if (!user || !token || authLoading) return;

    const fetchFeed = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await apiClient.get<Activity[]>(
          `/api/feed?page=${page}&limit=15`,
          token
        );

        if (page === 1) {
          setActivities(data);
        } else {
          setActivities((prev) => [...prev, ...data]);
        }

        // If we got fewer items than limit, no more pages
        setHasMore(data.length === 15);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load feed');
      } finally {
        setIsLoading(false);
      }
    };

    fetchFeed();
  }, [user, token, page, authLoading]);

  const handleLoadMore = () => {
    setPage((prev) => prev + 1);
  };

  // Show loading state while auth is loading
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="text-center text-gray-500">Loading...</div>
        </div>
      </div>
    );
  }

  // Don't render if not logged in (will redirect)
  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Feed</h1>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md mb-4">
            {error}
          </div>
        )}

        {activities.length === 0 && !isLoading && !error && (
          <div className="text-center py-12 text-gray-500">
            <p className="text-lg mb-2">No activities yet</p>
            <p className="text-sm">
              Start following users or add content to your library to see activity
              here!
            </p>
          </div>
        )}

        <div>
          {activities.map((activity) => (
            <ActivityCard key={activity.id} activity={activity} />
          ))}
        </div>

        {isLoading && (
          <div className="text-center py-8 text-gray-500">Loading...</div>
        )}

        {hasMore && !isLoading && activities.length > 0 && (
          <div className="text-center py-8">
            <button
              onClick={handleLoadMore}
              className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Load More
            </button>
          </div>
        )}

        {!hasMore && activities.length > 0 && (
          <div className="text-center py-8 text-gray-500 text-sm">
            No more activities to load
          </div>
        )}
      </main>
    </div>
  );
}
