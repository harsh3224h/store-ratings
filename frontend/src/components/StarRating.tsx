import React, { useState } from "react";

interface StarRatingProps {
  rating: number;
  interactive?: boolean;
  onRate?: (rating: number) => void;
  size?: "sm" | "md" | "lg";
}

export const StarRating: React.FC<StarRatingProps> = ({
  rating,
  interactive = false,
  onRate,
  size = "md",
}) => {
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  const starSizes = {
    sm: "text-lg",
    md: "text-2xl",
    lg: "text-3xl",
  };

  const activeRating = hoverRating !== null ? hoverRating : rating;

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const isFilled = star <= Math.floor(activeRating);
        const isHalf = !isFilled && star === Math.ceil(activeRating) && activeRating % 1 !== 0;

        return (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onRate && onRate(star)}
            onMouseEnter={() => interactive && setHoverRating(star)}
            onMouseLeave={() => interactive && setHoverRating(null)}
            className={`${starSizes[size]} transition-transform ${
              interactive
                ? "cursor-pointer hover:scale-125 focus:outline-none"
                : "cursor-default"
            } ${
              isFilled || isHalf ? "text-amber-500" : "text-gray-300"
            }`}
            title={`${star} Star${star > 1 ? "s" : ""}`}
          >
            ★
          </button>
        );
      })}
    </div>
  );
};

export default StarRating;
