import { useQuery } from '@tanstack/react-query';

import { fetchTrending } from 'api/tmdb';
import { DataCards } from 'components';
import { MovieShowApiResult, TvShowResult } from 'constants/interface';

interface CardsProps {
  type: 'movie' | 'tv';
}

const SECTION_META: Record<CardsProps['type'], { title: string; id: string }> = {
  movie: { title: 'Trending Movies', id: 'trending-movies' },
  tv: { title: 'Trending TV Shows', id: 'trending-tv' },
};

const Cards = ({ type }: CardsProps) => {
  const { data, isLoading, isError, error, refetch } = useQuery<
    MovieShowApiResult | TvShowResult,
    Error
  >({
    queryKey: ['trending', type],
    queryFn: () => fetchTrending(type),
  });

  return (
    <DataCards
      data={data?.results}
      isLoading={isLoading}
      isError={isError}
      errorMessage={error?.message}
      onRetry={() => {
        refetch();
      }}
      defaultMediaType={type}
      sectionId={SECTION_META[type].id}
      sectionTitle={SECTION_META[type].title}
      prioritizeFirstImage={type === 'movie'}
    />
  );
};

export default Cards;
