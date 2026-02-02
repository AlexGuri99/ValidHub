import React, { useState } from "react";

interface StarRatingProps {
  rating: number;
  size?: string;
  onRate?: (rating: number) => void;
  onHover?: (rating: number) => void;
}

export default function StarRating({ rating, size = "w-4 h-4", onRate }: StarRatingProps) {
  const [hoverRating, setHoverRating] = useState(0);
  const isInteractive = !!onRate;

  return (
    <div className="flex gap-1" data-testid="star-rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type={isInteractive ? "button" : "submit"}
          disabled={!isInteractive}
          onClick={() => isInteractive && onRate(star)}
          onMouseEnter={() => isInteractive && setHoverRating(star)}
          onMouseLeave={() => isInteractive && setHoverRating(0)}
          className={`focus:outline-none transition-transform ${isInteractive ? "cursor-pointer hover:scale-110 active:scale-95" : "cursor-default"}`}
        >
          <svg
            data-testid={star <= (hoverRating || rating) ? "star-filled" : "star-empty"}
            className={`${size} ${star <= (hoverRating || rating) ? "text-yellow-400 fill-current" : "text-slate-200 fill-current"}`}
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        </button>
      ))}
    </div>
  );
}