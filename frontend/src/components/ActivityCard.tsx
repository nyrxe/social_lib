'use client';

import Link from 'next/link';
import { formatRelativeTime } from '@/src/lib/utils';

export interface Activity {
  id: string;
  type: 'RATING' | 'REVIEW';
  createdAt: string;
  user: {
    id: string;
    username: string;
    avatarUrl: string | null;
  };
  content: {
    id: string;
    type: 'MOVIE' | 'BOOK';
    title: string;
    posterUrl: string | null;
    year: number | null;
  };
  rating: {
    id: string;
    score: number;
  } | null;
  review: {
    id: string;
    body: string;
  } | null;
}

interface ActivityCardProps {
  activity: Activity;
}

export default function ActivityCard({ activity }: ActivityCardProps) {
  const { user, content, type, rating, review, createdAt } = activity;
  const isRating = type === 'RATING';
  const isReview = type === 'REVIEW';

  // Truncate review body to ~180 characters
  const reviewPreview =
    review && review.body.length > 180
      ? `${review.body.substring(0, 180)}...`
      : review?.body || '';

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-4">
      {/* Header */}
      <div className="flex items-center space-x-3 mb-4">
        <Link href={`/profile/${user.id}`}>
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.username}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
              <span className="text-gray-600 text-sm font-medium">
                {user.username.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
        </Link>
        <div className="flex-1">
          <Link
            href={`/profile/${user.id}`}
            className="font-semibold text-gray-900 hover:text-blue-600"
          >
            {user.username}
          </Link>
          <p className="text-sm text-gray-500">
            {isRating && `rated a ${content.type.toLowerCase()}`}
            {isReview && `reviewed a ${content.type.toLowerCase()}`}
            {' · '}
            {formatRelativeTime(createdAt)}
          </p>
        </div>
      </div>

      {/* Body */}
      <div className="flex space-x-4">
        {/* Content Poster */}
        <Link href={`/contents/${content.id}`}>
          {content.posterUrl ? (
            <img
              src={content.posterUrl}
              alt={content.title}
              className="w-24 h-36 object-cover rounded-md flex-shrink-0"
            />
          ) : (
            <div className="w-24 h-36 bg-gray-200 rounded-md flex items-center justify-center flex-shrink-0">
              <span className="text-gray-400 text-xs text-center px-2">
                No poster
              </span>
            </div>
          )}
        </Link>

        {/* Content Info */}
        <div className="flex-1">
          <Link href={`/contents/${content.id}`}>
            <h3 className="text-lg font-semibold text-gray-900 hover:text-blue-600 mb-1">
              {content.title}
            </h3>
          </Link>
          <div className="flex items-center space-x-2 mb-2">
            {content.year && (
              <span className="text-sm text-gray-600">{content.year}</span>
            )}
            <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded">
              {content.type}
            </span>
          </div>

          {/* Rating Display */}
          {isRating && rating && (
            <div className="mt-3">
              <div className="flex items-center space-x-2">
                <span className="text-2xl font-bold text-yellow-500">
                  {rating.score}
                </span>
                <span className="text-gray-500">/ 10</span>
                <div className="flex space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <span
                      key={i}
                      className={`text-lg ${
                        i < Math.floor(rating.score / 2)
                          ? 'text-yellow-400'
                          : 'text-gray-300'
                      }`}
                    >
                      ★
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Review Display */}
          {isReview && review && (
            <div className="mt-3">
              <p className="text-gray-700 leading-relaxed">{reviewPreview}</p>
              {review.body.length > 180 && (
                <Link
                  href={`/contents/${content.id}#review-${review.id}`}
                  className="text-blue-600 hover:underline text-sm mt-1 inline-block"
                >
                  read more
                </Link>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer - Placeholder buttons */}
      <div className="mt-4 pt-4 border-t border-gray-200 flex items-center space-x-4">
        <button className="text-gray-500 hover:text-blue-600 text-sm flex items-center space-x-1">
          <span>👍</span>
          <span>Like</span>
        </button>
        <button className="text-gray-500 hover:text-blue-600 text-sm flex items-center space-x-1">
          <span>💬</span>
          <span>Comment</span>
        </button>
      </div>
    </div>
  );
}

