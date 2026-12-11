import { useEffect, useState } from 'react';
import { Alert, Avatar, Box, Button, Chip, Skeleton, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';

import { fetchMediaDetails, getTmdbImageUrl, isValidMediaType } from 'api/tmdb';
import { DataCards } from 'components';
import {
  MediaDetails,
  MediaListItem,
  MovieDetails,
  PersonDetails,
  TVShowDetails,
  VideoItem,
} from 'constants/interface';

import {
  CreditsSection,
  FactItem,
  HeroSnapshotCard,
  TvEpisodesAndSeasons,
  VideoPlayerDialog,
  VideosSection,
} from './DetailSections';

const isPersonDetails = (
  type: string | undefined,
  details: MediaDetails | undefined,
): details is PersonDetails => type === 'person' && Boolean(details);

const isMovieDetails = (
  type: string | undefined,
  details: MediaDetails | undefined,
): details is MovieDetails => type === 'movie' && Boolean(details);

const isTvDetails = (
  type: string | undefined,
  details: MediaDetails | undefined,
): details is TVShowDetails => type === 'tv' && Boolean(details);

const formatDate = (rawDate: string | null | undefined): string | null => {
  if (!rawDate) return null;
  const parsed = dayjs(rawDate);
  return parsed.isValid() ? parsed.format('DD MMMM YYYY') : null;
};

const formatShortDate = (rawDate: string | null | undefined): string | null => {
  if (!rawDate) return null;
  const parsed = dayjs(rawDate);
  return parsed.isValid() ? parsed.format('DD MMM YYYY') : null;
};

const formatRuntime = (minutes: number | null | undefined): string | null => {
  if (typeof minutes !== 'number' || minutes <= 0) return null;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins} min`;
  return mins === 0 ? `${hours}h` : `${hours}h ${mins}m`;
};

const formatCurrency = (amount: number | undefined): string => {
  if (typeof amount !== 'number' || amount <= 0) return 'Not disclosed';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatGender = (gender: number): string => {
  if (gender === 1) return 'Female';
  if (gender === 2) return 'Male';
  if (gender === 3) return 'Non-binary';
  return 'Not specified';
};

const computeAge = (
  birthday: string | null | undefined,
  deathday: string | null | undefined,
): string | null => {
  if (!birthday) return null;
  const birth = dayjs(birthday);
  if (!birth.isValid()) return null;
  const end = deathday && dayjs(deathday).isValid() ? dayjs(deathday) : dayjs();
  const years = end.diff(birth, 'year');
  return years > 0 ? `${years} yrs` : null;
};

const deduplicateCredits = (person: PersonDetails): MediaListItem[] => {
  const combined = [
    ...(person.combined_credits?.cast ?? []),
    ...(person.combined_credits?.crew ?? []),
  ];
  const seen = new Set<string>();
  return combined
    .filter((item) => {
      const key = `${item.media_type || 'movie'}-${item.id}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
    .slice(0, 20);
};

const buildFacts = (type: string | undefined, data: MediaDetails): FactItem[] => {
  if (isMovieDetails(type, data)) {
    const netProfit =
      data.budget > 0 && data.revenue > 0 ? formatCurrency(data.revenue - data.budget) : '';
    return [
      { label: 'Status', value: data.status || 'Unknown' },
      { label: 'Language', value: data.original_language?.toUpperCase() || '' },
      { label: 'Budget', value: formatCurrency(data.budget) },
      { label: 'Revenue', value: formatCurrency(data.revenue) },
      { label: 'Net Box Office', value: netProfit },
      { label: 'Popularity', value: data.popularity ? data.popularity.toFixed(1) : '' },
      {
        label: 'Spoken Languages',
        value:
          data.spoken_languages?.map((lang) => lang.english_name || lang.name).join(', ') || '',
      },
      {
        label: 'Countries',
        value: data.production_countries?.map((c) => c.name).join(', ') || '',
      },
    ];
  }

  if (isTvDetails(type, data)) {
    const latestEp = data.last_episode_to_air
      ? `S${data.last_episode_to_air.season_number} · E${data.last_episode_to_air.episode_number}`
      : '';
    return [
      { label: 'Status', value: data.status || 'Unknown' },
      { label: 'Series Type', value: data.type || '' },
      { label: 'In Production', value: data.in_production ? 'Yes' : 'No' },
      { label: 'Last Air Date', value: formatShortDate(data.last_air_date) || '' },
      { label: 'Latest Episode', value: latestEp },
      { label: 'Origin Country', value: data.origin_country?.join(', ') || '' },
      {
        label: 'Spoken Languages',
        value:
          data.spoken_languages?.map((lang) => lang.english_name || lang.name).join(', ') || '',
      },
      { label: 'Popularity', value: data.popularity ? data.popularity.toFixed(1) : '' },
    ];
  }

  if (isPersonDetails(type, data)) {
    const age = computeAge(data.birthday, data.deathday);
    const birthdayLabel = formatShortDate(data.birthday);
    const totalCast = data.combined_credits?.cast?.length ?? 0;
    const totalCrew = data.combined_credits?.crew?.length ?? 0;

    return [
      { label: 'Department', value: data.known_for_department || '' },
      { label: 'Gender', value: formatGender(data.gender) },
      {
        label: 'Birthday',
        value: birthdayLabel ? (age ? `${birthdayLabel} (${age})` : birthdayLabel) : '',
      },
      { label: 'Died', value: formatShortDate(data.deathday) || '' },
      { label: 'Birthplace', value: data.place_of_birth || '' },
      { label: 'Popularity', value: data.popularity ? data.popularity.toFixed(1) : '' },
      {
        label: 'Total Credits',
        value: totalCast + totalCrew > 0 ? `${totalCast} Cast · ${totalCrew} Crew` : '',
      },
    ];
  }

  return [];
};

const pickFeaturedTrailer = (videos: VideoItem[] | undefined): VideoItem | null => {
  const youtube = (videos ?? []).filter((video) => video.site === 'YouTube' && Boolean(video.key));
  if (youtube.length === 0) return null;
  return (
    youtube.find((video) => video.type === 'Trailer' && video.official) ||
    youtube.find((video) => video.type === 'Trailer') ||
    youtube[0]
  );
};

const Details = () => {
  const { type, id } = useParams<{ type: string; id: string }>();
  const navigate = useNavigate();
  const routeKey = `${type ?? ''}/${id ?? ''}`;
  const [selectedVideo, setSelectedVideo] = useState<{
    routeKey: string;
    video: VideoItem;
  } | null>(null);
  const activeVideo = selectedVideo?.routeKey === routeKey ? selectedVideo.video : null;

  const validType = isValidMediaType(type);
  const validId = Boolean(id && /^\d+$/.test(id));
  const canFetch = validType && validId;

  const { data, isLoading, isError, error, refetch } = useQuery<MediaDetails, Error>({
    queryKey: ['details', type, id],
    queryFn: () => fetchMediaDetails(type as 'movie' | 'tv' | 'person', id as string),
    enabled: canFetch,
  });

  const displayTitle = isMovieDetails(type, data)
    ? data.title
    : isTvDetails(type, data) || isPersonDetails(type, data)
      ? data.name
      : 'Details';

  useEffect(() => {
    if (data && displayTitle) {
      document.title = `${displayTitle} | TMDB Discovery`;
    } else {
      document.title = 'Details | TMDB Discovery';
    }
  }, [data, displayTitle]);

  if (!canFetch) {
    return (
      <Box sx={{ width: '100%', px: 'clamp(1rem, 2.5vw, 2.5rem)', py: 5 }}>
        <Alert severity='warning' sx={{ mb: 2 }}>
          The requested item could not be found. Please check the URL or return home.
        </Alert>
        <Button component={RouterLink} to='/' variant='contained'>
          Back to Home
        </Button>
      </Box>
    );
  }

  if (isLoading) {
    return (
      <Box
        sx={{ width: '100%', px: 'clamp(1rem, 2.5vw, 2.5rem)', py: 4 }}
        aria-busy='true'
        aria-label='Loading details'
      >
        <Skeleton variant='rounded' width={120} height={36} sx={{ mb: 3 }} />
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '240px 1fr', lg: '240px 1fr 350px' },
            gap: 4,
          }}
        >
          <Skeleton
            variant='rounded'
            sx={{ width: '100%', aspectRatio: '2 / 3', height: 'auto' }}
          />
          <Box sx={{ display: 'grid', gap: 2, alignContent: 'start' }}>
            <Skeleton variant='text' width='65%' height={52} />
            <Skeleton variant='text' width='40%' height={28} />
            <Skeleton variant='rounded' width='100%' height={140} />
          </Box>
          <Skeleton variant='rounded' width='100%' height={300} />
        </Box>
      </Box>
    );
  }

  if (isError || !data) {
    return (
      <Box sx={{ width: '100%', px: 'clamp(1rem, 2.5vw, 2.5rem)', py: 5 }}>
        <Alert
          severity='error'
          sx={{ mb: 2 }}
          action={
            <Button
              color='inherit'
              size='small'
              onClick={() => {
                refetch();
              }}
            >
              Retry
            </Button>
          }
        >
          {error?.message || 'Failed to load details from TMDB.'}
        </Alert>
        <Button component={RouterLink} to='/' variant='contained'>
          Back to Home
        </Button>
      </Box>
    );
  }

  const posterPath = isPersonDetails(type, data) ? data.profile_path : data.poster_path;
  const posterUrl = getTmdbImageUrl(posterPath, 'w500');
  const backdropUrl = !isPersonDetails(type, data)
    ? getTmdbImageUrl(data.backdrop_path || data.poster_path, 'w1280')
    : null;

  const formattedDate = isMovieDetails(type, data)
    ? formatDate(data.release_date)
    : isTvDetails(type, data)
      ? formatDate(data.first_air_date)
      : isPersonDetails(type, data)
        ? formatDate(data.birthday)
        : null;

  const runtimeLabel = isMovieDetails(type, data)
    ? formatRuntime(data.runtime)
    : isTvDetails(type, data)
      ? formatRuntime(data.episode_run_time?.[0])
      : null;

  const ratingLabel =
    !isPersonDetails(type, data) && typeof data.vote_average === 'number' && data.vote_average > 0
      ? `★ ${data.vote_average.toFixed(1)} / 10`
      : null;

  const genres = !isPersonDetails(type, data) ? (data.genres ?? []) : [];
  const tagline = !isPersonDetails(type, data) ? data.tagline : '';
  const overviewText = isPersonDetails(type, data) ? data.biography : data.overview;
  const { homepage } = data;
  const imdbId = isMovieDetails(type, data) || isPersonDetails(type, data) ? data.imdb_id : null;
  const imdbUrl = imdbId
    ? `https://www.imdb.com/${isPersonDetails(type, data) ? 'name' : 'title'}/${imdbId}`
    : null;

  const originalTitle = isMovieDetails(type, data)
    ? data.original_title
    : isTvDetails(type, data)
      ? data.original_name
      : null;

  const directors = isMovieDetails(type, data)
    ? (data.credits?.crew ?? []).filter((member) => member.job === 'Director')
    : [];

  const featuredTrailer = !isPersonDetails(type, data)
    ? pickFeaturedTrailer(data.videos?.results)
    : null;

  const facts = buildFacts(type, data);
  const personCredits = isPersonDetails(type, data) ? deduplicateCredits(data) : [];
  const recommendations = !isPersonDetails(type, data) ? (data.recommendations?.results ?? []) : [];

  return (
    <Box sx={{ width: '100%', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)' }}>
      <Box
        sx={{
          position: 'relative',
          color: '#f8fafc',
          backgroundColor: '#090d16',
          backgroundImage: backdropUrl
            ? [
                'linear-gradient(180deg var(--in-oklab), rgba(9, 13, 22, 0.72) 0%,',
                'rgba(9, 13, 22, 0.94) 76%, #090d16 100%),',
                `url(${backdropUrl})`,
              ].join(' ')
            : 'linear-gradient(180deg, #141b2d 0%, #090d16 100%)',
          backgroundSize: 'cover',
          backgroundPosition: 'center top',
          borderBottom: '1px solid var(--border-subtle)',
        }}
      >
        <Box sx={{ width: '100%', px: 'clamp(1rem, 2.5vw, 2.5rem)', py: { xs: 3, sm: 4 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
            <Button
              type='button'
              variant='outlined'
              size='small'
              onClick={() => navigate(-1)}
              sx={{
                color: '#f8fafc',
                borderColor: 'rgba(248, 250, 252, 0.35)',
                '&:hover': {
                  borderColor: '#f8fafc',
                  backgroundColor: 'rgba(248, 250, 252, 0.1)',
                },
              }}
            >
              ← Back
            </Button>
            <Button
              component={RouterLink}
              to='/'
              variant='text'
              size='small'
              sx={{ color: '#e2e8f0' }}
            >
              Home
            </Button>
          </Box>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'minmax(0, 1fr)',
                md: '240px minmax(0, 1fr)',
                lg: '240px minmax(0, 1fr) 360px',
              },
              gap: { xs: 3, md: 3.5, lg: 4 },
              alignItems: 'start',
            }}
          >
            <Box sx={{ display: 'grid', gap: 1.5, maxWidth: { xs: 240, md: '100%' } }}>
              <Box
                sx={{
                  borderRadius: '16px',
                  overflow: 'hidden',
                  boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)',
                  border: '1px solid rgba(255, 255, 255, 0.14)',
                  bgcolor: '#1e293b',
                }}
              >
                {posterUrl ? (
                  <img
                    src={posterUrl}
                    alt={`${displayTitle} ${isPersonDetails(type, data) ? 'portrait' : 'poster'}`}
                    width={240}
                    height={360}
                    fetchPriority='high'
                    style={{
                      display: 'block',
                      width: '100%',
                      height: 'auto',
                      aspectRatio: '2 / 3',
                      objectFit: 'cover',
                    }}
                  />
                ) : (
                  <Box
                    sx={{
                      aspectRatio: '2 / 3',
                      display: 'grid',
                      placeItems: 'center',
                      color: '#94a3b8',
                      p: 2,
                      textAlign: 'center',
                    }}
                  >
                    <Typography variant='body2'>No image available</Typography>
                  </Box>
                )}
              </Box>

              {featuredTrailer ? (
                <Button
                  type='button'
                  variant='contained'
                  fullWidth
                  onClick={() => setSelectedVideo({ routeKey, video: featuredTrailer })}
                  sx={{
                    borderRadius: 999,
                    fontWeight: 700,
                    textTransform: 'none',
                    py: 1,
                    boxShadow: '0 8px 20px rgba(56, 189, 248, 0.3)',
                  }}
                >
                  ▶ Watch {featuredTrailer.type}
                </Button>
              ) : null}
            </Box>

            <Box sx={{ display: 'grid', gap: 1.75, alignContent: 'start' }}>
              <Box>
                <Box
                  sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 1.25 }}
                >
                  <Chip
                    label={type === 'tv' ? 'TV Series' : type === 'person' ? 'Person' : 'Movie'}
                    size='small'
                    sx={{
                      bgcolor: 'rgba(56, 189, 248, 0.2)',
                      color: '#bae6fd',
                      fontWeight: 700,
                    }}
                  />
                  {data.adult ? (
                    <Chip
                      label='18+ Adult'
                      size='small'
                      sx={{ bgcolor: 'rgba(239, 68, 68, 0.25)', color: '#fecaca', fontWeight: 700 }}
                    />
                  ) : null}
                  {!isPersonDetails(type, data) && data.status ? (
                    <Chip
                      label={data.status}
                      size='small'
                      sx={{ bgcolor: 'rgba(255, 255, 255, 0.12)', color: '#e2e8f0' }}
                    />
                  ) : null}
                </Box>

                <Typography
                  component='h1'
                  variant='h3'
                  sx={{
                    fontSize: { xs: '1.85rem', sm: '2.45rem' },
                    fontWeight: 800,
                    color: '#ffffff',
                    lineHeight: 1.12,
                  }}
                >
                  {displayTitle}
                </Typography>

                {originalTitle && originalTitle !== displayTitle ? (
                  <Typography variant='body2' sx={{ color: '#94a3b8', mt: 0.5 }}>
                    Original title: {originalTitle}
                  </Typography>
                ) : null}

                {tagline ? (
                  <Typography
                    variant='subtitle1'
                    sx={{ color: '#cbd5e1', fontStyle: 'italic', mt: 0.5 }}
                  >
                    &ldquo;{tagline}&rdquo;
                  </Typography>
                ) : null}
              </Box>

              <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2 }}>
                {ratingLabel ? (
                  <Typography variant='subtitle1' sx={{ fontWeight: 700, color: '#fbbf24' }}>
                    {ratingLabel}
                    {!isPersonDetails(type, data) && data.vote_count > 0
                      ? ` (${data.vote_count.toLocaleString()} votes)`
                      : ''}
                  </Typography>
                ) : null}
                {formattedDate ? (
                  <Typography variant='body2' sx={{ color: '#e2e8f0' }}>
                    {isPersonDetails(type, data)
                      ? `Born ${formattedDate}`
                      : isTvDetails(type, data)
                        ? `First aired ${formattedDate}`
                        : `Released ${formattedDate}`}
                  </Typography>
                ) : null}
                {runtimeLabel ? (
                  <Typography variant='body2' sx={{ color: '#e2e8f0' }}>
                    {runtimeLabel}
                  </Typography>
                ) : null}
                {isTvDetails(type, data) && data.number_of_seasons > 0 ? (
                  <Typography variant='body2' sx={{ color: '#e2e8f0' }}>
                    {data.number_of_seasons} {data.number_of_seasons === 1 ? 'Season' : 'Seasons'}
                    {data.number_of_episodes > 0 ? ` · ${data.number_of_episodes} Episodes` : ''}
                  </Typography>
                ) : null}
                {isPersonDetails(type, data) && data.known_for_department ? (
                  <Typography variant='body2' sx={{ color: '#e2e8f0' }}>
                    Department: {data.known_for_department}
                  </Typography>
                ) : null}
              </Box>

              {genres.length > 0 ? (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {genres.map((genre) => (
                    <Chip
                      key={genre.id}
                      label={genre.name}
                      size='small'
                      sx={{
                        bgcolor: 'rgba(255, 255, 255, 0.12)',
                        color: '#f8fafc',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                      }}
                    />
                  ))}
                </Box>
              ) : null}

              <Box>
                <Typography
                  component='h2'
                  variant='subtitle1'
                  sx={{ fontWeight: 700, color: '#ffffff', mb: 0.5 }}
                >
                  {isPersonDetails(type, data) ? 'Biography' : 'Overview'}
                </Typography>
                <Typography
                  variant='body2'
                  sx={{ color: '#e2e8f0', lineHeight: 1.65, maxWidth: '68ch' }}
                >
                  {overviewText || 'No description available.'}
                </Typography>
              </Box>

              {directors.length > 0 ? (
                <Box>
                  <Typography
                    variant='caption'
                    sx={{ color: '#94a3b8', fontWeight: 700, display: 'block', mb: 0.75 }}
                  >
                    {directors.length === 1 ? 'DIRECTOR' : 'DIRECTORS'}
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {directors.map((director) => (
                      <Chip
                        key={director.credit_id || director.id}
                        component={RouterLink}
                        to={`/person/${director.id}`}
                        clickable
                        avatar={
                          <Avatar
                            src={getTmdbImageUrl(director.profile_path, 'w185') ?? undefined}
                            alt={director.name}
                          >
                            {director.name.slice(0, 1).toUpperCase()}
                          </Avatar>
                        }
                        label={director.name}
                        size='small'
                        sx={{
                          bgcolor: 'rgba(255, 255, 255, 0.14)',
                          color: '#ffffff',
                          '&:hover': { bgcolor: 'rgba(56, 189, 248, 0.28)' },
                        }}
                      />
                    ))}
                  </Box>
                </Box>
              ) : null}

              {isTvDetails(type, data) && data.created_by?.length > 0 ? (
                <Box>
                  <Typography
                    variant='caption'
                    sx={{ color: '#94a3b8', fontWeight: 700, display: 'block', mb: 0.75 }}
                  >
                    CREATED BY
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {data.created_by.map((creator) => (
                      <Chip
                        key={creator.id}
                        component={RouterLink}
                        to={`/person/${creator.id}`}
                        clickable
                        avatar={
                          <Avatar
                            src={getTmdbImageUrl(creator.profile_path, 'w185') ?? undefined}
                            alt={creator.name}
                          >
                            {creator.name.slice(0, 1).toUpperCase()}
                          </Avatar>
                        }
                        label={creator.name}
                        size='small'
                        sx={{
                          bgcolor: 'rgba(255, 255, 255, 0.14)',
                          color: '#ffffff',
                          '&:hover': { bgcolor: 'rgba(56, 189, 248, 0.28)' },
                        }}
                      />
                    ))}
                  </Box>
                </Box>
              ) : null}

              {isMovieDetails(type, data) && data.belongs_to_collection ? (
                <Box
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 1.25,
                    px: 1.75,
                    py: 0.75,
                    borderRadius: 2.5,
                    bgcolor: 'rgba(255, 255, 255, 0.08)',
                    border: '1px solid rgba(255, 255, 255, 0.14)',
                    width: 'fit-content',
                  }}
                >
                  <Typography variant='caption' sx={{ color: '#94a3b8', fontWeight: 700 }}>
                    COLLECTION:
                  </Typography>
                  <Typography variant='body2' sx={{ fontWeight: 700, color: '#f8fafc' }}>
                    {data.belongs_to_collection.name}
                  </Typography>
                </Box>
              ) : null}

              {homepage || imdbUrl ? (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.25, pt: 0.5 }}>
                  {homepage ? (
                    <Button
                      component='a'
                      href={homepage}
                      target='_blank'
                      rel='noopener noreferrer'
                      variant='outlined'
                      size='small'
                      sx={{
                        color: '#e2e8f0',
                        borderColor: 'rgba(226, 232, 240, 0.35)',
                        '&:hover': {
                          borderColor: '#ffffff',
                          backgroundColor: 'rgba(255, 255, 255, 0.08)',
                        },
                      }}
                    >
                      Official Website ↗
                    </Button>
                  ) : null}
                  {imdbUrl ? (
                    <Button
                      component='a'
                      href={imdbUrl}
                      target='_blank'
                      rel='noopener noreferrer'
                      variant='outlined'
                      size='small'
                      sx={{
                        color: '#fbbf24',
                        borderColor: 'rgba(251, 191, 36, 0.45)',
                        '&:hover': {
                          borderColor: '#fbbf24',
                          backgroundColor: 'rgba(251, 191, 36, 0.1)',
                        },
                      }}
                    >
                      IMDb ↗
                    </Button>
                  ) : null}
                </Box>
              ) : null}
            </Box>

            <Box sx={{ gridColumn: { md: '1 / -1', lg: 'auto' } }}>
              <HeroSnapshotCard
                facts={facts}
                networks={isTvDetails(type, data) ? data.networks : undefined}
                companies={!isPersonDetails(type, data) ? data.production_companies : undefined}
                alsoKnownAs={isPersonDetails(type, data) ? data.also_known_as : undefined}
              />
            </Box>
          </Box>
        </Box>
      </Box>

      <Box
        sx={{
          width: '100%',
          px: 'clamp(1rem, 2.5vw, 2.5rem)',
          py: { xs: 4, sm: 5 },
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr)',
          gap: { xs: 4, sm: 5 },
        }}
      >
        {isTvDetails(type, data) ? <TvEpisodesAndSeasons show={data} /> : null}

        {!isPersonDetails(type, data) ? (
          <>
            <CreditsSection cast={data.credits?.cast} crew={data.credits?.crew} />
            <VideosSection
              videos={data.videos?.results}
              onSelectVideo={(video) => setSelectedVideo({ routeKey, video })}
            />
            {recommendations.length > 0 ? (
              <DataCards
                data={recommendations}
                isLoading={false}
                isSearch
                defaultMediaType={type === 'tv' ? 'tv' : 'movie'}
                sectionTitle='Recommended Titles'
              />
            ) : null}
          </>
        ) : null}

        {isPersonDetails(type, data) && personCredits.length > 0 ? (
          <DataCards
            data={personCredits}
            isLoading={false}
            isSearch
            sectionTitle='Known For & Credits'
          />
        ) : null}
      </Box>

      <VideoPlayerDialog activeVideo={activeVideo} onClose={() => setSelectedVideo(null)} />
    </Box>
  );
};

export default Details;
