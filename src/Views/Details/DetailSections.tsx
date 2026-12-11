import { useEffect, useRef, useState } from 'react';
import { Avatar, Box, Button, Chip, IconButton, Typography } from '@mui/material';
import dayjs from 'dayjs';
import { Link as RouterLink } from 'react-router-dom';

import { getTmdbImageUrl } from 'api/tmdb';
import {
  CastMember,
  CrewMember,
  TvEpisodeSummary,
  TVShowDetails,
  VideoItem,
} from 'constants/interface';

export interface FactItem {
  label: string;
  value: string;
}

export interface CompanyOrNetwork {
  id: number;
  logo_path: string | null;
  name: string;
  origin_country: string;
}

const SectionHeading = ({ title, badge }: { title: string; badge?: string | number }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 2 }}>
    <span
      aria-hidden='true'
      style={{
        width: 4,
        height: 22,
        borderRadius: 999,
        backgroundColor: 'var(--accent-color)',
        display: 'inline-block',
      }}
    />
    <Typography component='h2' variant='h5' sx={{ fontWeight: 800, letterSpacing: '-0.01em' }}>
      {title}
    </Typography>
    {badge !== undefined && badge !== 0 && badge !== '' ? (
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
        {badge}
      </Typography>
    ) : null}
  </Box>
);

const formatDateShort = (raw: string | null | undefined): string | null => {
  if (!raw) return null;
  const parsed = dayjs(raw);
  return parsed.isValid() ? parsed.format('DD MMM YYYY') : null;
};

const SnapshotEntities = ({ label, items }: { label: string; items: CompanyOrNetwork[] }) => (
  <Box>
    <Typography
      variant='caption'
      sx={{
        color: '#94a3b8',
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        display: 'block',
        mb: 0.75,
      }}
    >
      {label}
    </Typography>
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
      {items.slice(0, 6).map((item) => {
        const logoUrl = getTmdbImageUrl(item.logo_path, 'w185');
        return (
          <Box
            key={item.id}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.75,
              px: 1,
              py: 0.5,
              borderRadius: 1.5,
              bgcolor: 'rgba(255, 255, 255, 0.08)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
            }}
          >
            {logoUrl ? (
              <Box
                sx={{
                  bgcolor: '#ffffff',
                  borderRadius: 1,
                  px: 0.6,
                  py: 0.2,
                  display: 'grid',
                  placeItems: 'center',
                  height: 22,
                }}
              >
                <img
                  src={logoUrl}
                  alt={`${item.name} logo`}
                  loading='lazy'
                  style={{ maxHeight: 16, maxWidth: 52, objectFit: 'contain' }}
                />
              </Box>
            ) : null}
            <Typography variant='caption' sx={{ fontWeight: 600, color: '#f8fafc' }}>
              {item.name}
            </Typography>
          </Box>
        );
      })}
    </Box>
  </Box>
);

export const HeroSnapshotCard = ({
  facts,
  networks,
  companies,
  alsoKnownAs,
}: {
  facts: FactItem[];
  networks?: CompanyOrNetwork[];
  companies?: CompanyOrNetwork[];
  alsoKnownAs?: string[];
}) => {
  const validFacts = facts.filter((item) => item.value.trim().length > 0);
  const hasNetworks = Boolean(networks && networks.length > 0);
  const hasCompanies = Boolean(companies && companies.length > 0);
  const hasAliases = Boolean(alsoKnownAs && alsoKnownAs.length > 0);

  if (validFacts.length === 0 && !hasNetworks && !hasCompanies && !hasAliases) {
    return null;
  }

  return (
    <Box
      component='aside'
      aria-label='At a Glance Details'
      sx={{
        p: 2.25,
        borderRadius: 3.5,
        bgcolor: 'rgba(15, 23, 42, 0.72)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid rgba(148, 163, 184, 0.22)',
        boxShadow: '0 16px 40px rgba(0, 0, 0, 0.35)',
        display: 'grid',
        gap: 2,
      }}
    >
      <Typography
        variant='overline'
        sx={{ color: '#7dd3fc', fontWeight: 800, letterSpacing: '0.08em', lineHeight: 1 }}
      >
        AT A GLANCE
      </Typography>

      {validFacts.length > 0 ? (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 1.5,
          }}
        >
          {validFacts.map((fact) => (
            <Box key={fact.label} sx={{ minWidth: 0 }}>
              <Typography
                variant='caption'
                sx={{
                  color: '#94a3b8',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  fontSize: '0.67rem',
                  display: 'block',
                }}
              >
                {fact.label}
              </Typography>
              <Typography
                variant='body2'
                sx={{
                  fontWeight: 600,
                  color: '#f8fafc',
                  wordBreak: 'break-word',
                  lineHeight: 1.35,
                }}
              >
                {fact.value}
              </Typography>
            </Box>
          ))}
        </Box>
      ) : null}

      {hasNetworks && networks ? <SnapshotEntities label='Networks' items={networks} /> : null}

      {hasCompanies && companies ? <SnapshotEntities label='Production' items={companies} /> : null}

      {hasAliases && alsoKnownAs ? (
        <Box>
          <Typography
            variant='caption'
            sx={{
              color: '#94a3b8',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              display: 'block',
              mb: 0.75,
            }}
          >
            Also Known As
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
            {alsoKnownAs.slice(0, 6).map((alias) => (
              <Chip
                key={alias}
                label={alias}
                size='small'
                sx={{
                  height: 22,
                  bgcolor: 'rgba(255, 255, 255, 0.08)',
                  color: '#e2e8f0',
                  border: '1px solid rgba(255, 255, 255, 0.14)',
                }}
              />
            ))}
          </Box>
        </Box>
      ) : null}
    </Box>
  );
};

const EpisodeCard = ({ label, episode }: { label: string; episode: TvEpisodeSummary }) => {
  const stillUrl = getTmdbImageUrl(episode.still_path, 'w500');
  const airDate = formatDateShort(episode.air_date);

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: stillUrl ? '210px 1fr' : '1fr' },
        gap: 2,
        p: 2,
        borderRadius: 3,
        bgcolor: 'var(--surface-card)',
        border: '1px solid var(--border-subtle)',
      }}
    >
      {stillUrl ? (
        <img
          src={stillUrl}
          alt={`${episode.name} still`}
          loading='lazy'
          style={{
            width: '100%',
            aspectRatio: '16 / 9',
            objectFit: 'cover',
            borderRadius: 10,
            display: 'block',
          }}
        />
      ) : null}
      <Box sx={{ display: 'grid', gap: 0.75, alignContent: 'start' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
          <Chip label={label} size='small' color='primary' variant='outlined' />
          <Typography variant='caption' sx={{ fontWeight: 700, color: 'text.secondary' }}>
            S{episode.season_number} · E{episode.episode_number}
          </Typography>
          {airDate ? (
            <Typography variant='caption' color='text.secondary'>
              {airDate}
            </Typography>
          ) : null}
          {episode.runtime ? (
            <Typography variant='caption' color='text.secondary'>
              {episode.runtime} min
            </Typography>
          ) : null}
          {episode.vote_average > 0 ? (
            <Typography variant='caption' sx={{ fontWeight: 700, color: 'secondary.main' }}>
              ★ {episode.vote_average.toFixed(1)}
            </Typography>
          ) : null}
        </Box>
        <Typography variant='subtitle1' sx={{ fontWeight: 700 }}>
          {episode.name}
        </Typography>
        {episode.overview ? (
          <Typography variant='body2' color='text.secondary' sx={{ lineHeight: 1.6 }}>
            {episode.overview}
          </Typography>
        ) : null}
      </Box>
    </Box>
  );
};

export const TvEpisodesAndSeasons = ({ show }: { show: TVShowDetails }) => {
  const { last_episode_to_air: lastEp, next_episode_to_air: nextEp, seasons } = show;
  if (!lastEp && !nextEp && (!seasons || seasons.length === 0)) {
    return null;
  }

  return (
    <Box sx={{ display: 'grid', gap: 4 }}>
      {lastEp || nextEp ? (
        <Box component='section' aria-label='Latest and Upcoming Episodes'>
          <SectionHeading title='Episodes Spotlight' />
          <Box
            sx={{
              display: 'grid',
              gap: 2,
              gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, minmax(0, 1fr))' },
            }}
          >
            {lastEp ? <EpisodeCard label='Last Episode' episode={lastEp} /> : null}
            {nextEp ? <EpisodeCard label='Next Episode' episode={nextEp} /> : null}
          </Box>
        </Box>
      ) : null}

      {seasons && seasons.length > 0 ? (
        <Box component='section' aria-label='Seasons'>
          <SectionHeading title='Seasons' badge={seasons.length} />
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: 2,
            }}
          >
            {seasons.map((season) => {
              const posterUrl = getTmdbImageUrl(season.poster_path, 'w185');
              const airYear = season.air_date ? season.air_date.slice(0, 4) : null;
              return (
                <Box
                  key={season.id}
                  sx={{
                    display: 'flex',
                    gap: 1.75,
                    p: 1.75,
                    borderRadius: 3,
                    bgcolor: 'var(--surface-card)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  {posterUrl ? (
                    <img
                      src={posterUrl}
                      alt={`${season.name} poster`}
                      loading='lazy'
                      width={76}
                      height={114}
                      style={{
                        width: 76,
                        height: 114,
                        objectFit: 'cover',
                        borderRadius: 8,
                        flexShrink: 0,
                      }}
                    />
                  ) : null}
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, minWidth: 0 }}>
                    <Typography variant='subtitle2' sx={{ fontWeight: 700 }}>
                      {season.name}
                    </Typography>
                    <Typography variant='caption' color='text.secondary'>
                      {season.episode_count} {season.episode_count === 1 ? 'Episode' : 'Episodes'}
                      {airYear ? ` · ${airYear}` : ''}
                      {season.vote_average > 0 ? ` · ★ ${season.vote_average.toFixed(1)}` : ''}
                    </Typography>
                    {season.overview ? (
                      <Typography
                        variant='caption'
                        color='text.secondary'
                        sx={{
                          display: '-webkit-box',
                          WebkitLineClamp: 3,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          lineHeight: 1.45,
                        }}
                      >
                        {season.overview}
                      </Typography>
                    ) : null}
                  </Box>
                </Box>
              );
            })}
          </Box>
        </Box>
      ) : null}
    </Box>
  );
};

interface PersonRowItem {
  key: string;
  id: number;
  name: string;
  subtitle: string;
  profilePath: string | null;
}

const getInitials = (name: string): string =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || '?';

const COLLAPSE_THRESHOLD = 48;

const PersonAvatarGrid = ({
  title,
  ariaLabel,
  items,
}: {
  title: string;
  ariaLabel: string;
  items: PersonRowItem[];
}) => {
  const [expanded, setExpanded] = useState(false);
  const canCollapse = items.length > COLLAPSE_THRESHOLD;
  const visibleItems = canCollapse && !expanded ? items.slice(0, COLLAPSE_THRESHOLD) : items;
  const badgeLabel =
    canCollapse && !expanded ? `${visibleItems.length} of ${items.length}` : items.length;

  return (
    <Box component='section' aria-label={ariaLabel}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          flexWrap: 'wrap',
        }}
      >
        <SectionHeading title={title} badge={badgeLabel} />
        {canCollapse ? (
          <Button
            type='button'
            size='small'
            variant='text'
            onClick={() => setExpanded((prev) => !prev)}
            sx={{ mb: 2, textTransform: 'none', fontWeight: 700 }}
          >
            {expanded ? 'Show fewer' : `Show all ${items.length}`}
          </Button>
        ) : null}
      </Box>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: 1.25,
        }}
      >
        {visibleItems.map((person) => {
          const photoUrl = getTmdbImageUrl(person.profilePath, 'w185') ?? undefined;
          return (
            <Box
              key={person.key}
              component={RouterLink}
              to={`/person/${person.id}`}
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                px: 1.5,
                py: 1,
                borderRadius: 3,
                bgcolor: 'var(--surface-card)',
                border: '1px solid var(--border-subtle)',
                textDecoration: 'none',
                color: 'inherit',
                minWidth: 0,
                transition: 'transform 150ms ease-out, border-color 150ms ease-out',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  borderColor: 'var(--accent-color)',
                },
              }}
            >
              <Avatar
                src={photoUrl}
                alt={person.name}
                slotProps={{ img: { loading: 'lazy' } }}
                sx={{
                  width: 44,
                  height: 44,
                  flexShrink: 0,
                  bgcolor: 'var(--surface-elevated)',
                  color: 'var(--text-primary)',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  border: '1px solid var(--border-subtle)',
                  '& img': {
                    objectPosition: 'center top',
                  },
                }}
              >
                {getInitials(person.name)}
              </Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant='body2' noWrap sx={{ fontWeight: 700 }}>
                  {person.name}
                </Typography>
                {person.subtitle ? (
                  <Typography
                    variant='caption'
                    color='text.secondary'
                    noWrap
                    sx={{ display: 'block' }}
                  >
                    {person.subtitle}
                  </Typography>
                ) : null}
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export const CreditsSection = ({ cast, crew }: { cast?: CastMember[]; crew?: CrewMember[] }) => {
  const topCastItems: PersonRowItem[] = (cast ?? []).map((person) => ({
    key: person.credit_id || `cast-${person.id}-${person.character}`,
    id: person.id,
    name: person.name,
    subtitle: person.character,
    profilePath: person.profile_path,
  }));

  const keyCrewItems: PersonRowItem[] = (crew ?? [])
    .filter((member) =>
      ['Director', 'Screenplay', 'Writer', 'Creator', 'Producer', 'Executive Producer'].includes(
        member.job,
      ),
    )
    .map((member) => ({
      key: member.credit_id || `crew-${member.id}-${member.job}`,
      id: member.id,
      name: member.name,
      subtitle: member.job,
      profilePath: member.profile_path,
    }));

  if (topCastItems.length === 0 && keyCrewItems.length === 0) return null;

  return (
    <Box sx={{ display: 'grid', gap: 4 }}>
      {topCastItems.length > 0 ? (
        <PersonAvatarGrid
          title='Top Billed Cast'
          ariaLabel='Top Billed Cast'
          items={topCastItems}
        />
      ) : null}

      {keyCrewItems.length > 0 ? (
        <PersonAvatarGrid title='Key Crew' ariaLabel='Featured Crew' items={keyCrewItems} />
      ) : null}
    </Box>
  );
};

export const VideosSection = ({
  videos,
  onSelectVideo,
}: {
  videos?: VideoItem[];
  onSelectVideo: (video: VideoItem) => void;
}) => {
  const youtubeVideos = (videos ?? [])
    .filter((video) => video.site === 'YouTube' && Boolean(video.key))
    .slice(0, 8);

  if (youtubeVideos.length === 0) return null;

  return (
    <Box component='section' aria-label='Videos and Trailers'>
      <SectionHeading title='Trailers & Videos' badge={youtubeVideos.length} />
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
          gap: 2,
        }}
      >
        {youtubeVideos.map((video) => {
          const published = formatDateShort(video.published_at);
          return (
            <Box
              key={video.id}
              component='button'
              type='button'
              onClick={() => onSelectVideo(video)}
              aria-label={`Play ${video.name}`}
              sx={{
                display: 'flex',
                flexDirection: 'column',
                p: 0,
                textAlign: 'left',
                font: 'inherit',
                cursor: 'pointer',
                borderRadius: 3,
                overflow: 'hidden',
                bgcolor: 'var(--surface-card)',
                border: '1px solid var(--border-subtle)',
                color: 'inherit',
                transition: 'transform 160ms ease-out, border-color 160ms ease-out',
                '&:hover': {
                  transform: 'translateY(-3px)',
                  borderColor: 'var(--accent-color)',
                },
              }}
            >
              <Box
                sx={{
                  position: 'relative',
                  width: '100%',
                  aspectRatio: '16 / 9',
                  bgcolor: '#0b0f19',
                }}
              >
                <img
                  src={`https://img.youtube.com/vi/${video.key}/hqdefault.jpg`}
                  alt=''
                  loading='lazy'
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
                <Box
                  aria-hidden='true'
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    display: 'grid',
                    placeItems: 'center',
                    background: 'rgba(0, 0, 0, 0.25)',
                  }}
                >
                  <Box
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: '50%',
                      bgcolor: 'rgba(15, 23, 42, 0.85)',
                      color: '#ffffff',
                      display: 'grid',
                      placeItems: 'center',
                      border: '2px solid rgba(255,255,255,0.75)',
                      fontSize: '1.1rem',
                    }}
                  >
                    ▶
                  </Box>
                </Box>
              </Box>
              <Box sx={{ p: 1.5, display: 'grid', gap: 0.5, width: '100%' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, flexWrap: 'wrap' }}>
                  <Chip label={video.type} size='small' variant='outlined' sx={{ height: 22 }} />
                  {video.official ? (
                    <Chip label='Official' size='small' color='primary' sx={{ height: 22 }} />
                  ) : null}
                </Box>
                <Typography variant='body2' sx={{ fontWeight: 700 }}>
                  {video.name}
                </Typography>
                {published ? (
                  <Typography variant='caption' color='text.secondary'>
                    {published}
                  </Typography>
                ) : null}
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export const VideoPlayerDialog = ({
  activeVideo,
  onClose,
}: {
  activeVideo: VideoItem | null;
  onClose: () => void;
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    if (activeVideo) {
      if (typeof dialog.showModal === 'function') {
        if (!dialog.open) {
          dialog.showModal();
        }
      } else {
        dialog.setAttribute('open', '');
      }
    } else if (typeof dialog.close === 'function') {
      if (dialog.open) {
        dialog.close();
      }
    } else {
      dialog.removeAttribute('open');
    }

    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target === dialog) {
        if (typeof dialog.close === 'function') {
          dialog.close();
        } else {
          dialog.removeAttribute('open');
          onClose();
        }
      }
    };

    dialog.addEventListener('click', handleBackdropClick);
    return () => dialog.removeEventListener('click', handleBackdropClick);
  }, [activeVideo, onClose]);

  return (
    <dialog
      ref={dialogRef}
      className='video-dialog'
      aria-label={activeVideo ? activeVideo.name : 'Video player'}
      onClose={onClose}
    >
      {activeVideo ? (
        <Box>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
              px: 2.25,
              py: 1.5,
              borderBottom: '1px solid rgba(148, 163, 184, 0.2)',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
              <Chip
                label={activeVideo.type}
                size='small'
                sx={{ bgcolor: 'rgba(56, 189, 248, 0.2)', color: '#7dd3fc', fontWeight: 700 }}
              />
              <Typography variant='subtitle1' noWrap sx={{ fontWeight: 700, color: '#ffffff' }}>
                {activeVideo.name}
              </Typography>
            </Box>
            <IconButton
              type='button'
              aria-label='Close video player'
              onClick={onClose}
              sx={{ color: '#e2e8f0', minWidth: 36, minHeight: 36 }}
            >
              <svg width='20' height='20' viewBox='0 0 24 24' fill='none' aria-hidden='true'>
                <path
                  d='M18 6L6 18M6 6l12 12'
                  stroke='currentColor'
                  strokeWidth='2'
                  strokeLinecap='round'
                />
              </svg>
            </IconButton>
          </Box>
          <Box
            sx={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', bgcolor: '#000000' }}
          >
            <iframe
              title={activeVideo.name}
              src={`https://www.youtube.com/embed/${activeVideo.key}?autoplay=1&rel=0`}
              allow='accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share'
              referrerPolicy='strict-origin-when-cross-origin'
              allowFullScreen
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                border: 0,
              }}
            />
          </Box>
        </Box>
      ) : null}
    </dialog>
  );
};
