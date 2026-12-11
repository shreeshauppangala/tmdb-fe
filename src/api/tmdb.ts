import axios from 'axios';

import {
  MediaDetails,
  MediaType,
  MovieShowApiResult,
  SearchShowPayload,
  TvShowResult,
} from 'constants/interface';

const DEFAULT_PROXY_BASE_URL = '/api/tmdb/';
const DEFAULT_TMDB_BASE_URL = 'https://api.themoviedb.org/3/';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

export type TmdbImageSize = 'w92' | 'w185' | 'w342' | 'w500' | 'w780' | 'w1280' | 'original';

interface ClientConfig {
  baseURL: string;
  directApiKey?: string;
}

const ensureTrailingSlash = (url: string): string => (url.endsWith('/') ? url : `${url}/`);

export const resolveTmdbClientConfig = (
  env: Partial<ImportMetaEnv> = import.meta.env,
): ClientConfig => {
  const externalProxyUrl = env.VITE_TMDB_API_BASE_URL?.trim();
  if (externalProxyUrl) {
    return {
      baseURL: ensureTrailingSlash(externalProxyUrl),
    };
  }

  const directMode = env.VITE_TMDB_DIRECT_MODE === 'true';
  const directKey = env.VITE_TMDB_API_KEY?.trim();
  if (directMode && directKey) {
    return {
      baseURL: ensureTrailingSlash(env.VITE_TMDB_BASE_URL?.trim() || DEFAULT_TMDB_BASE_URL),
      directApiKey: directKey,
    };
  }

  return {
    baseURL: DEFAULT_PROXY_BASE_URL,
  };
};

const clientConfig = resolveTmdbClientConfig();

export const tmdbClient = axios.create({
  baseURL: clientConfig.baseURL,
  timeout: 12000,
});

const getParams = (extraParams: Record<string, string> = {}): Record<string, string> =>
  clientConfig.directApiKey ? { ...extraParams, api_key: clientConfig.directApiKey } : extraParams;

const assertJsonPayload = <T>(data: T): T => {
  if (typeof data !== 'object' || data === null) {
    throw new Error(
      'TMDB API proxy returned non-JSON content. Configure a proxy backend or VITE_TMDB_API_BASE_URL.',
    );
  }
  return data;
};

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
  const { data } = await tmdbClient.get<MovieShowApiResult | TvShowResult>(`trending/${type}/day`, {
    params: getParams(),
  });
  return assertJsonPayload(data);
};

export const searchMulti = async (query: string): Promise<SearchShowPayload> => {
  const { data } = await tmdbClient.get<SearchShowPayload>('search/multi', {
    params: getParams({ query: query.trim() }),
  });
  return assertJsonPayload(data);
};

export const fetchMediaDetails = async (type: MediaType, id: string): Promise<MediaDetails> => {
  const appendToResponse =
    type === 'person' ? 'combined_credits' : 'credits,videos,recommendations';

  const { data } = await tmdbClient.get<MediaDetails>(`${type}/${id}`, {
    params: getParams({ append_to_response: appendToResponse }),
  });
  return assertJsonPayload(data);
};
