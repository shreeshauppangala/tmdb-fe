import { QueryClient } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, expect, MockedFunction, test, vi } from 'vitest';

import * as tmdbApi from 'api/tmdb';

import App from './App';

vi.mock('api/tmdb', async () => {
  const actual = await vi.importActual<typeof import('api/tmdb')>('api/tmdb');
  return {
    ...actual,
    fetchTrending: vi.fn(),
    searchMulti: vi.fn(),
    fetchMediaDetails: vi.fn(),
  };
});

const mockedFetchTrending = tmdbApi.fetchTrending as MockedFunction<typeof tmdbApi.fetchTrending>;
const mockedSearchMulti = tmdbApi.searchMulti as MockedFunction<typeof tmdbApi.searchMulti>;
const mockedFetchDetails = tmdbApi.fetchMediaDetails as MockedFunction<
  typeof tmdbApi.fetchMediaDetails
>;

const createTestClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

beforeEach(() => {
  vi.clearAllMocks();
  window.history.pushState({}, '', '/');

  mockedFetchTrending.mockImplementation(async (type: 'movie' | 'tv') => {
    if (type === 'movie') {
      return {
        page: 1,
        total_pages: 1,
        total_results: 1,
        results: [
          {
            adult: false,
            backdrop_path: '/backdrop.jpg',
            id: 101,
            title: 'Dune: Part Two',
            original_language: 'en',
            original_title: 'Dune: Part Two',
            overview: 'Paul Atreides unites with the Fremen.',
            poster_path: '/dune.jpg',
            media_type: 'movie',
            genre_ids: [878],
            popularity: 100,
            release_date: '2024-02-27',
            video: false,
            vote_average: 8.3,
            vote_count: 4200,
          },
        ],
      };
    }

    return {
      page: 1,
      total_pages: 1,
      total_results: 1,
      results: [
        {
          adult: false,
          backdrop_path: '/tv-backdrop.jpg',
          id: 202,
          name: 'Shogun',
          original_language: 'en',
          original_name: 'Shogun',
          overview: 'Lord Yoshii Toranaga fights for his life.',
          poster_path: '/shogun.jpg',
          media_type: 'tv',
          genre_ids: [18],
          popularity: 95,
          first_air_date: '2024-02-27',
          vote_average: 8.7,
          vote_count: 1100,
          origin_country: ['US'],
        },
      ],
    };
  });

  mockedSearchMulti.mockResolvedValue({
    page: 1,
    total_pages: 1,
    total_results: 2,
    results: [
      {
        id: 555,
        media_type: 'movie',
        title: 'Inception',
        poster_path: '/inception.jpg',
        release_date: '2010-07-15',
        vote_average: 8.4,
      },
      {
        id: 777,
        media_type: 'person',
        name: 'Christopher Nolan',
        profile_path: '/nolan.jpg',
        known_for_department: 'Directing',
      },
    ],
  });

  mockedFetchDetails.mockResolvedValue({
    adult: false,
    backdrop_path: '/tv-backdrop.jpg',
    created_by: [{ id: 901, credit_id: 'c1', name: 'Rachel Kondo', gender: 1, profile_path: null }],
    episode_run_time: [60],
    first_air_date: '2024-02-27',
    genres: [{ id: 18, name: 'Drama' }],
    homepage: 'https://example.com/shogun',
    id: 202,
    in_production: false,
    languages: ['en', 'ja'],
    last_air_date: '2024-04-23',
    last_episode_to_air: {
      id: 3001,
      name: 'A Dream of a Dream',
      overview: 'Final episode overview.',
      vote_average: 8.9,
      vote_count: 150,
      air_date: '2024-04-23',
      episode_number: 10,
      episode_type: 'finale',
      production_code: '',
      runtime: 62,
      season_number: 1,
      show_id: 202,
      still_path: '/still.jpg',
    },
    networks: [{ id: 4, logo_path: '/fx.png', name: 'FX', origin_country: 'US' }],
    number_of_episodes: 10,
    number_of_seasons: 1,
    origin_country: ['US'],
    original_language: 'en',
    original_name: 'Shogun',
    overview: 'Lord Yoshii Toranaga fights for his life.',
    popularity: 95,
    poster_path: '/shogun.jpg',
    production_companies: [
      { id: 10, logo_path: null, name: 'FX Productions', origin_country: 'US' },
    ],
    production_countries: [{ iso_3166_1: 'US', name: 'United States of America' }],
    seasons: [
      {
        air_date: '2024-02-27',
        episode_count: 10,
        id: 500,
        name: 'Season 1',
        overview: 'Season 1 overview.',
        poster_path: '/s1.jpg',
        season_number: 1,
        vote_average: 8.5,
      },
    ],
    spoken_languages: [{ english_name: 'English', iso_639_1: 'en', name: 'English' }],
    status: 'Ended',
    tagline: 'Power is fleeting.',
    type: 'Miniseries',
    vote_average: 8.7,
    vote_count: 1100,
    name: 'Shogun',
    credits: {
      cast: [
        {
          id: 801,
          name: 'Hiroyuki Sanada',
          original_name: 'Hiroyuki Sanada',
          character: 'Lord Yoshii Toranaga',
          profile_path: '/sanada.jpg',
          known_for_department: 'Acting',
          order: 0,
          credit_id: 'cast-1',
        },
      ],
      crew: [],
    },
    videos: {
      results: [
        {
          id: 'vid-1',
          key: 'yAN5o71k',
          name: 'Official Trailer',
          site: 'YouTube',
          size: 1080,
          type: 'Trailer',
          official: true,
          published_at: '2024-01-10T00:00:00Z',
        },
      ],
    },
    recommendations: {
      results: [
        {
          id: 303,
          media_type: 'tv',
          name: 'Tokyo Vice',
          poster_path: '/tokyo.jpg',
          first_air_date: '2022-04-07',
          vote_average: 8.0,
        },
      ],
    },
  });
});

test('renders trending movies and TV shows without calling search on empty input', async () => {
  render(<App queryClient={createTestClient()} />);

  expect(
    await screen.findByRole('heading', { name: 'Dune: Part Two', level: 1 }),
  ).toBeInTheDocument();
  expect(await screen.findByText('Shogun')).toBeInTheDocument();
  expect(mockedSearchMulti).not.toHaveBeenCalled();
});

test('searches TMDB catalog after typing and clears results', async () => {
  render(<App queryClient={createTestClient()} />);

  const input = screen.getByLabelText(/search catalog/i);
  fireEvent.change(input, { target: { value: 'Inception' } });

  await waitFor(() => {
    expect(mockedSearchMulti).toHaveBeenCalledWith('Inception');
  });

  expect(await screen.findByText('Inception')).toBeInTheDocument();
  expect(screen.getByText('Christopher Nolan')).toBeInTheDocument();

  const clearButton = screen.getByRole('button', { name: /clear search/i });
  fireEvent.click(clearButton);

  expect(screen.queryByText('Inception')).not.toBeInTheDocument();
});

test('renders TV show details route with full API metadata, episodes, cast, videos, and recommendations', async () => {
  window.history.pushState({}, '', '/tv/202');
  render(<App queryClient={createTestClient()} />);

  expect(await screen.findByRole('heading', { name: 'Shogun' })).toBeInTheDocument();
  expect(screen.getByText(/First aired 27 February 2024/)).toBeInTheDocument();
  expect(screen.getByText(/1 Season · 10 Episodes/)).toBeInTheDocument();
  expect(screen.getByText('AT A GLANCE')).toBeInTheDocument();
  expect(screen.getByText('Drama')).toBeInTheDocument();
  expect(screen.getByText('Rachel Kondo')).toBeInTheDocument();
  expect(screen.getByText('Miniseries')).toBeInTheDocument();
  expect(screen.getByText('FX')).toBeInTheDocument();
  expect(screen.getByText('A Dream of a Dream')).toBeInTheDocument();
  expect(screen.getByText('Season 1')).toBeInTheDocument();
  expect(screen.getByText('Hiroyuki Sanada')).toBeInTheDocument();
  expect(screen.getByText('Official Trailer')).toBeInTheDocument();
  expect(screen.getByText('Tokyo Vice')).toBeInTheDocument();
  expect(screen.queryByText(/Invalid Date/i)).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /watch trailer/i }));
  const iframe = screen.getByTitle('Official Trailer');
  expect(iframe).toBeInTheDocument();
  expect(iframe).toHaveAttribute('src', 'https://www.youtube.com/embed/yAN5o71k?autoplay=1&rel=0');

  fireEvent.click(screen.getByRole('button', { name: /close video player/i }));
  expect(screen.queryByTitle('Official Trailer')).not.toBeInTheDocument();
});

test('renders error alert and retry button when trending request fails', async () => {
  mockedFetchTrending.mockRejectedValueOnce(new Error('Network error'));
  render(<App queryClient={createTestClient()} />);

  expect(await screen.findByText('Network error')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
});

test('renders 404 page for unknown routes', () => {
  window.history.pushState({}, '', '/unknown/path/here');
  render(<App queryClient={createTestClient()} />);

  expect(screen.getByRole('heading', { name: '404' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /back to home/i })).toHaveAttribute('href', '/');
});

test('resolves proxy, external proxy URL, and direct TMDB client configs', () => {
  expect(tmdbApi.resolveTmdbClientConfig({})).toEqual({
    baseURL: '/api/tmdb/',
  });

  expect(
    tmdbApi.resolveTmdbClientConfig({
      VITE_TMDB_API_BASE_URL: 'https://proxy.example.com/api/tmdb',
      VITE_TMDB_DIRECT_MODE: 'true',
      VITE_TMDB_API_KEY: 'ignored-when-proxy-set',
    }),
  ).toEqual({
    baseURL: 'https://proxy.example.com/api/tmdb/',
  });

  expect(
    tmdbApi.resolveTmdbClientConfig({
      VITE_TMDB_DIRECT_MODE: 'true',
      VITE_TMDB_API_KEY: 'demo-key',
    }),
  ).toEqual({
    baseURL: 'https://api.themoviedb.org/3/',
    directApiKey: 'demo-key',
  });
});
