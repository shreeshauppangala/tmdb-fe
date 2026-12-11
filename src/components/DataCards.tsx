import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Chip, Skeleton, styled, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

import { getTmdbImageUrl } from 'api/tmdb';
import { MediaListItem, MediaType } from 'constants/interface';

interface DataCardsProps {
  data?: MediaListItem[];
  isLoading: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  isSearch?: boolean;
  defaultMediaType?: 'movie' | 'tv';
  sectionId?: string;
  sectionTitle: string;
  prioritizeFirstImage?: boolean;
}

const CarouselHeader = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.spacing(2),
  marginBottom: theme.spacing(1.5),
}));

const NavButtonGroup = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(1),
}));

const NavIconButton = styled('button')(() => ({
  display: 'inline-grid',
  placeItems: 'center',
  minWidth: 38,
  minHeight: 38,
  padding: 0,
  borderRadius: 999,
  border: '1px solid var(--border-subtle)',
  backgroundColor: 'var(--surface-card)',
  color: 'var(--text-primary)',
  cursor: 'pointer',
  touchAction: 'manipulation',
  transition:
    'background-color 150ms ease-out, border-color 150ms ease-out, transform 150ms ease-out',
  '&:hover:not(:disabled)': {
    backgroundColor: 'var(--surface-elevated)',
    borderColor: 'var(--accent-color)',
  },
  '&:active:not(:disabled)': {
    transform: 'scale(0.95)',
  },
  '&:disabled': {
    opacity: 0.35,
    cursor: 'not-allowed',
  },
}));

const CardLink = styled(RouterLink)(() => ({
  flex: '0 0 176px',
  scrollSnapAlign: 'start',
  textDecoration: 'none',
  color: 'inherit',
  borderRadius: 14,
  display: 'block',
  '@media (min-width: 600px)': {
    flexBasis: '204px',
  },
  '&:hover .media-card': {
    transform: 'translateY(-4px)',
    borderColor: 'var(--accent-color)',
    boxShadow: '0 16px 32px rgba(2, 6, 23, 0.28), 0 4px 12px rgba(56, 189, 248, 0.14)',
  },
  '&:hover .poster-img': {
    transform: 'scale(1.04)',
  },
  '&:active .media-card': {
    transform: 'scale(0.985)',
  },
}));

const MediaCardArticle = styled('article')(() => ({
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  borderRadius: 14,
  overflow: 'hidden',
  backgroundColor: 'var(--surface-card)',
  border: '1px solid var(--border-subtle)',
  boxShadow: '0 4px 14px rgba(2, 6, 23, 0.1)',
  transition: 'transform 180ms ease-out, box-shadow 180ms ease-out, border-color 180ms ease-out',
  '@media (prefers-reduced-motion: reduce)': {
    transition: 'none',
  },
}));

const PosterFrame = styled(Box)(() => ({
  position: 'relative',
  width: '100%',
  aspectRatio: '2 / 3',
  overflow: 'hidden',
  backgroundColor: 'var(--surface-elevated)',
}));

const PosterImage = styled('img')(() => ({
  display: 'block',
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  transition: 'transform 260ms ease-out',
  '@media (prefers-reduced-motion: reduce)': {
    transition: 'none',
  },
}));

const PosterFallback = styled(Box)(() => ({
  display: 'grid',
  placeItems: 'center',
  width: '100%',
  height: '100%',
  backgroundColor: 'var(--surface-elevated)',
  color: 'var(--text-muted)',
  padding: '1rem',
  textAlign: 'center',
}));

const CardBody = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(0.5),
  padding: theme.spacing(1.5),
  flexGrow: 1,
}));

const CardTitle = styled(Typography)(() => ({
  fontWeight: 700,
  fontSize: '0.95rem',
  lineHeight: 1.32,
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
}));

const SKELETON_COUNT = 8;
const SKELETON_KEYS = Array.from({ length: SKELETON_COUNT }, (_, idx) => `skeleton-${idx}`);

const formatMediaBadge = (type: MediaType): string => {
  if (type === 'tv') return 'TV';
  if (type === 'person') return 'Person';
  return 'Movie';
};

const extractYear = (item: MediaListItem): string | null => {
  const raw = item.release_date || item.first_air_date;
  if (!raw || raw.length < 4) return null;
  return raw.slice(0, 4);
};

const DataCards = ({
  data,
  isLoading,
  isError = false,
  errorMessage,
  onRetry,
  isSearch = false,
  defaultMediaType = 'movie',
  sectionId,
  sectionTitle,
  prioritizeFirstImage = false,
}: DataCardsProps) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const prevBtnRef = useRef<HTMLButtonElement | null>(null);
  const nextBtnRef = useRef<HTMLButtonElement | null>(null);
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const items = data ?? [];

  const updateScrollButtons = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const { scrollLeft, scrollWidth, clientWidth } = track;
    const nextCanPrev = scrollLeft > 4;
    const nextCanNext = scrollLeft + clientWidth < scrollWidth - 4;

    if (!nextCanPrev && document.activeElement === prevBtnRef.current && nextCanNext) {
      nextBtnRef.current?.focus();
    } else if (!nextCanNext && document.activeElement === nextBtnRef.current && nextCanPrev) {
      prevBtnRef.current?.focus();
    }

    setCanScrollPrev(nextCanPrev);
    setCanScrollNext(nextCanNext);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener('resize', updateScrollButtons);
    return () => window.removeEventListener('resize', updateScrollButtons);
  }, [items.length, isLoading, updateScrollButtons]);

  const scrollTrackBy = (direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const step = Math.max(track.clientWidth * 0.8, 220);
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (typeof track.scrollBy === 'function') {
      track.scrollBy({
        left: direction * step,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    }
  };

  const statusText = isLoading
    ? `Loading ${sectionTitle}...`
    : isError
      ? `Failed to load ${sectionTitle}.`
      : '';

  if (isError) {
    return (
      <Box
        component='section'
        id={sectionId}
        aria-label={sectionTitle}
        sx={{ minWidth: 0, width: '100%' }}
      >
        <Typography component='h2' variant='h5' sx={{ fontWeight: 700, mb: 1.5 }}>
          {sectionTitle}
        </Typography>
        <Alert
          severity='error'
          action={
            onRetry ? (
              <Button color='inherit' size='small' onClick={onRetry}>
                Retry
              </Button>
            ) : undefined
          }
        >
          {errorMessage || `Could not load ${sectionTitle.toLowerCase()}. Please try again.`}
        </Alert>
      </Box>
    );
  }

  return (
    <Box
      component='section'
      id={sectionId}
      aria-roledescription='carousel'
      aria-label={sectionTitle}
      sx={{ minWidth: 0, width: '100%', scrollMarginTop: '72px' }}
    >
      <CarouselHeader>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
          <span
            aria-hidden='true'
            style={{
              width: 4,
              height: 24,
              borderRadius: 999,
              backgroundColor: 'var(--accent-color)',
              display: 'inline-block',
            }}
          />
          <Typography
            component='h2'
            variant='h5'
            sx={{ fontWeight: 800, letterSpacing: '-0.01em' }}
          >
            {sectionTitle}
          </Typography>
          {!isLoading && items.length > 0 ? (
            <Typography
              variant='caption'
              sx={{
                px: 1,
                py: 0.25,
                borderRadius: 999,
                bgcolor: 'var(--surface-elevated)',
                color: 'var(--text-muted)',
                fontWeight: 600,
              }}
            >
              {items.length}
            </Typography>
          ) : null}
        </Box>

        {!isLoading && items.length > 0 ? (
          <NavButtonGroup>
            <NavIconButton
              ref={prevBtnRef}
              type='button'
              aria-label={`Previous ${sectionTitle}`}
              disabled={!canScrollPrev}
              onClick={() => scrollTrackBy(-1)}
            >
              <svg width='18' height='18' viewBox='0 0 24 24' fill='none' aria-hidden='true'>
                <path
                  d='M15 18l-6-6 6-6'
                  stroke='currentColor'
                  strokeWidth='2.2'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                />
              </svg>
            </NavIconButton>
            <NavIconButton
              ref={nextBtnRef}
              type='button'
              aria-label={`Next ${sectionTitle}`}
              disabled={!canScrollNext}
              onClick={() => scrollTrackBy(1)}
            >
              <svg width='18' height='18' viewBox='0 0 24 24' fill='none' aria-hidden='true'>
                <path
                  d='M9 6l6 6-6 6'
                  stroke='currentColor'
                  strokeWidth='2.2'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                />
              </svg>
            </NavIconButton>
          </NavButtonGroup>
        ) : null}
      </CarouselHeader>

      <p className='visually-hidden' role='status' aria-live='polite'>
        {statusText}
      </p>

      {isLoading ? (
        <div
          className='carousel-track'
          aria-busy='true'
          aria-hidden='true'
          style={{ overflow: 'hidden' }}
        >
          {SKELETON_KEYS.map((key) => (
            <Box
              key={key}
              sx={{
                flex: { xs: '0 0 176px', sm: '0 0 204px' },
                borderRadius: '14px',
                overflow: 'hidden',
                border: '1px solid var(--border-subtle)',
                bgcolor: 'var(--surface-card)',
              }}
            >
              <Skeleton
                variant='rectangular'
                sx={{ width: '100%', aspectRatio: '2 / 3', height: 'auto' }}
              />
              <Box sx={{ p: 1.5 }}>
                <Skeleton variant='text' width='85%' height={22} />
                <Skeleton variant='text' width='45%' height={18} />
              </Box>
            </Box>
          ))}
        </div>
      ) : items.length === 0 ? (
        <Typography sx={{ color: 'text.secondary', py: 2 }}>
          No items available to display.
        </Typography>
      ) : (
        <div
          ref={trackRef}
          className='carousel-track'
          role='group'
          aria-label={`${sectionTitle} list`}
          onScroll={updateScrollButtons}
        >
          {items.map((media, index) => {
            const mediaType: MediaType = media.media_type || defaultMediaType;
            const title = media.title || media.name || 'Untitled';
            const imagePath = mediaType === 'person' ? media.profile_path : media.poster_path;
            const imageUrl = getTmdbImageUrl(imagePath, 'w342');
            const year = extractYear(media);
            const rating =
              typeof media.vote_average === 'number' && media.vote_average > 0
                ? media.vote_average.toFixed(1)
                : null;
            const isHeroCandidate = prioritizeFirstImage && index === 0;
            const imgPriorityProps = isHeroCandidate
              ? { fetchPriority: 'high' as const }
              : { loading: 'lazy' as const };

            return (
              <CardLink
                key={`${mediaType}-${media.id}`}
                to={`/${mediaType}/${media.id}`}
                aria-label={`${title} (${formatMediaBadge(mediaType)})`}
              >
                <MediaCardArticle className='media-card'>
                  <PosterFrame>
                    {imageUrl ? (
                      <PosterImage
                        className='poster-img'
                        src={imageUrl}
                        alt={`${title} ${mediaType === 'person' ? 'portrait' : 'poster'}`}
                        width={204}
                        height={306}
                        style={
                          mediaType === 'person' ? { objectPosition: 'center top' } : undefined
                        }
                        {...imgPriorityProps}
                      />
                    ) : (
                      <PosterFallback>
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            gap: 1,
                          }}
                        >
                          <svg
                            width='36'
                            height='36'
                            viewBox='0 0 24 24'
                            fill='none'
                            aria-hidden='true'
                          >
                            <rect
                              x='3'
                              y='5'
                              width='18'
                              height='14'
                              rx='2'
                              stroke='currentColor'
                              strokeWidth='1.75'
                            />
                            <circle cx='8.5' cy='10.5' r='1.5' fill='currentColor' />
                            <path
                              d='M21 16l-5-5-4 4-2-2-7 6'
                              stroke='currentColor'
                              strokeWidth='1.75'
                              strokeLinecap='round'
                              strokeLinejoin='round'
                            />
                          </svg>
                          <Typography variant='caption' color='text.secondary'>
                            No image
                          </Typography>
                        </Box>
                      </PosterFallback>
                    )}

                    {isSearch ? (
                      <Chip
                        label={formatMediaBadge(mediaType)}
                        size='small'
                        sx={{
                          position: 'absolute',
                          top: 10,
                          left: 10,
                          height: 22,
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          color: '#ffffff',
                          bgcolor: 'rgba(15, 23, 42, 0.78)',
                          backdropFilter: 'blur(8px)',
                          border: '1px solid rgba(255, 255, 255, 0.16)',
                        }}
                      />
                    ) : null}

                    {rating ? (
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 10,
                          right: 10,
                          px: 0.9,
                          py: 0.3,
                          borderRadius: 999,
                          bgcolor: 'rgba(15, 23, 42, 0.82)',
                          backdropFilter: 'blur(8px)',
                          border: '1px solid rgba(255, 255, 255, 0.14)',
                          color: '#fbbf24',
                          fontSize: '0.72rem',
                          fontWeight: 800,
                          lineHeight: 1.2,
                        }}
                      >
                        ★ {rating}
                      </Box>
                    ) : null}
                  </PosterFrame>

                  <CardBody>
                    <CardTitle>{title}</CardTitle>
                    {year ? (
                      <Typography variant='caption' color='text.secondary'>
                        {year}
                      </Typography>
                    ) : mediaType === 'person' && media.known_for_department ? (
                      <Typography variant='caption' color='text.secondary'>
                        {media.known_for_department}
                      </Typography>
                    ) : null}
                  </CardBody>
                </MediaCardArticle>
              </CardLink>
            );
          })}
        </div>
      )}
    </Box>
  );
};

export default DataCards;
