import { formatRating } from '../domain/format';

interface StarsProps {
  rating: number;
}

export function Stars({ rating }: StarsProps) {
  const filledStars = Math.round(rating);

  return (
    <div
      className="rating"
      role="img"
      aria-label={`Рейтинг ${formatRating(rating)} из 5`}
    >
      <span className="rating__stars" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => (
          <span
            key={index}
            className={index < filledStars ? 'rating__star' : 'rating__star rating__star--empty'}
          >
            ★
          </span>
        ))}
      </span>
      <span className="rating__value">{formatRating(rating)}</span>
    </div>
  );
}
