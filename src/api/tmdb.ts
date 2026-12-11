import axios from 'axios';

import {
  MediaDetails,
  MediaType,
  MovieShowApiResult,
  SearchShowPayload,
  TvShowResult,
} from 'constants/interface';

const PROXY_BASE_URL = '/api/tmdb/';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

export type TmdbImageSize = 'w92' | 'w185' | 'w342' | 'w500' | 'w780' | 'w1280' | 'original';

export const tmdbClient = axios.create({
  baseURL: PROXY_BASE_URL,
  timeout: 12000,
});

export const isValidMediaType = (value: string | undefined): value is MediaType =>
  value === 'movie' || value === 'tv' || value === 'person';

export const getTmdbImageUrl = (
  path: string | null | undefined,
  size: TmdbImageSize = 'w342',
): string | null => {
  if (!path) {
    return null;
  }
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${IMAGE_BASE_URL}/${size}${normalizedPath}`;
};

export const fetchTrending = async (
  type: 'movie' | 'tv',
): Promise<MovieShowApiResult | TvShowResult> => {
  const { data } = await tmdbClient.get<MovieShowApiResult | TvShowResult>(
    `trending/${type}/day`,
  );
  return data;
};

export const searchMulti = async (query: string): Promise<SearchShowPayload> => {
  const { data } = await tmdbClient.get<SearchShowPayload>('search/multi', {
    params: {
      query: query.trim(),
    },
  });
  return data;
};

export const fetchMediaDetails = async (
  type: MediaType,
  id: string,
): Promise<MediaDetails> => {
  const appendToResponse =
    type === 'person' ? 'combined_credits' : 'credits,videos,recommendations';

  const { data } = await tmdbClient.get<MediaDetails>(`${type}/${id}`, {
    params: {
      append_to_response: appendToResponse,
    },
  });
  return data;
};
