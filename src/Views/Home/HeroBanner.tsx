import { ReactNode } from 'react';
import { Box, Button, Chip, Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { Link as RouterLink } from 'react-router-dom';

import { fetchTrending, getTmdbImageUrl } from 'api/tmdb';
import { MovieShowApiResult, TvShowResult } from 'constants/interface';

interface HeroBannerProps {
  searchSlot: ReactNode;
}

const HeroBanner = ({ searchSlot }: HeroBannerProps) => {
  const { data, isLoading } = useQuery<MovieShowApiResult | TvShowResult, Error>({
    queryKey: ['trending', 'movie'],
    queryFn: () => fetchTrending('movie'),
  });

  const featured = data?.results?.[0];
  const backdropUrl = getTmdbImageUrl(featured?.backdrop_path || featured?.poster_path, 'w1280');
  const featuredTitle =
    featured && 'title' in featured ? featured.title : 'Discover Movies & TV Shows';
  const featuredYear =
    featured && 'release_date' in featured && featured.release_date
      ? featured.release_date.slice(0, 4)
      : null;
  const featuredRating =
    featured && typeof featured.vote_average === 'number' && featured.vote_average > 0
      ? featured.vote_average.toFixed(1)
      : null;

  return (
    <Box
      component='section'
      aria-label='Featured Spotlight'
      sx={{
        position: 'relative',
        width: '100%',
        overflow: 'hidden',
        backgroundColor: '#090d16',
        borderBottom: '1px solid var(--border-subtle)',
      }}
    >
      {backdropUrl ? (
        <img
          src={backdropUrl}
          alt=''
          aria-hidden='true'
          fetchPriority='high'
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 25%',
            opacity: 0.55,
            pointerEvents: 'none',
          }}
        />
      ) : null}

      <Box
        aria-hidden='true'
        sx={{
          position: 'absolute',
          inset: 0,
          background: [
            'linear-gradient(90deg var(--in-oklab), rgba(8, 12, 22, 0.94) 0%,',
            'rgba(8, 12, 22, 0.72) 52%, rgba(8, 12, 22, 0.34) 100%),',
            'linear-gradient(180deg var(--in-oklab), rgba(8, 12, 22, 0.25) 0%,',
            'rgba(8, 12, 22, 0.96) 100%)',
          ].join(' '),
          pointerEvents: 'none',
        }}
      />

      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          px: 'clamp(1rem, 2.5vw, 2.5rem)',
          pt: { xs: 4, sm: 6, md: 7 },
          pb: { xs: 4, sm: 5 },
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr)',
          gap: { xs: 3, sm: 4 },
        }}
      >
        <Box sx={{ maxWidth: 760, display: 'grid', gap: 1.5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.25 }}>
            <Chip
              label='TRENDING #1 TODAY'
              size='small'
              sx={{
                bgcolor: 'rgba(56, 189, 248, 0.2)',
                color: '#7dd3fc',
                border: '1px solid rgba(125, 211, 252, 0.35)',
                fontWeight: 800,
                letterSpacing: '0.06em',
                fontSize: '0.7rem',
              }}
            />
            {featuredYear ? (
              <Typography variant='caption' sx={{ color: '#cbd5e1', fontWeight: 600 }}>
                {featuredYear}
              </Typography>
            ) : null}
            {featuredRating ? (
              <Typography variant='caption' sx={{ color: '#fbbf24', fontWeight: 700 }}>
                ★ {featuredRating}
              </Typography>
            ) : null}
          </Box>

          {isLoading ? (
            <>
              <Skeleton
                variant='text'
                width='65%'
                height={54}
                sx={{ bgcolor: 'rgba(255,255,255,0.12)' }}
              />
              <Skeleton
                variant='text'
                width='90%'
                height={26}
                sx={{ bgcolor: 'rgba(255,255,255,0.1)' }}
              />
            </>
          ) : (
            <>
              <Typography
                component='h1'
                sx={{
                  fontSize: { xs: '1.85rem', sm: '2.65rem', md: '3.1rem' },
                  fontWeight: 800,
                  lineHeight: 1.1,
                  letterSpacing: '-0.025em',
                  color: '#ffffff',
                }}
              >
                {featuredTitle}
              </Typography>
              <Typography
                variant='body1'
                sx={{
                  color: '#cbd5e1',
                  lineHeight: 1.6,
                  maxWidth: '62ch',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {featured?.overview ||
                  'Browse today’s trending movies, TV shows, and people on TMDB.'}
              </Typography>
            </>
          )}

          {featured ? (
            <Box sx={{ pt: 0.5 }}>
              <Button
                component={RouterLink}
                to={`/movie/${featured.id}`}
                variant='contained'
                sx={{
                  borderRadius: 999,
                  px: 3,
                  py: 1,
                  fontWeight: 700,
                  textTransform: 'none',
                  boxShadow: '0 8px 24px rgba(56, 189, 248, 0.35)',
                }}
              >
                View Details →
              </Button>
            </Box>
          ) : null}
        </Box>

        <Box sx={{ width: '100%' }}>{searchSlot}</Box>
      </Box>
    </Box>
  );
};

export default HeroBanner;
