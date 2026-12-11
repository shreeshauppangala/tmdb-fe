import { useId, useState } from 'react';
import { Box, IconButton, InputAdornment, styled, TextField, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useDebounceValue } from 'usehooks-ts';

import { searchMulti } from 'api/tmdb';
import { DataCards } from 'components';
import { SearchShowPayload } from 'constants/interface';

const SearchContainer = styled(Box)(({ theme }) => ({
  width: '100%',
  minWidth: 0,
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: theme.spacing(2.5),
}));

const SearchFieldWrapper = styled(Box)(() => ({
  maxWidth: 720,
  width: '100%',
  '& .MuiOutlinedInput-root': {
    borderRadius: 999,
    color: '#f8fafc',
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    backdropFilter: 'blur(14px)',
    WebkitBackdropFilter: 'blur(14px)',
    boxShadow: '0 10px 30px rgba(2, 6, 23, 0.4)',
    transition: 'box-shadow 180ms ease-out, background-color 180ms ease-out',
    '& fieldset': {
      borderColor: 'rgba(148, 163, 184, 0.28)',
    },
    '&:hover fieldset': {
      borderColor: 'rgba(125, 211, 252, 0.6)',
    },
    '&.Mui-focused': {
      backgroundColor: 'rgba(15, 23, 42, 0.92)',
      boxShadow: '0 12px 32px rgba(2, 132, 199, 0.25)',
    },
    '& input::placeholder': {
      color: '#94a3b8',
      opacity: 1,
    },
  },
}));

const Search = () => {
  const [query, setQuery] = useState('');
  const [debouncedQuery] = useDebounceValue(query, 400);
  const trimmedDebouncedQuery = debouncedQuery.trim();
  const hasTypedQuery = query.trim().length > 0;
  const searchInputId = useId();
  const searchHintId = useId();

  const { data, isLoading, isFetching, isError, error, refetch } = useQuery<
    SearchShowPayload,
    Error
  >({
    queryKey: ['search', trimmedDebouncedQuery],
    queryFn: () => searchMulti(trimmedDebouncedQuery),
    enabled: trimmedDebouncedQuery.length > 0,
  });

  const isSearching =
    hasTypedQuery && (trimmedDebouncedQuery !== query.trim() || isLoading || isFetching);
  const results = trimmedDebouncedQuery.length > 0 ? (data?.results ?? []) : [];

  return (
    <SearchContainer>
      <Box
        component='form'
        role='search'
        aria-label='Search movies, TV shows, and people'
        onSubmit={(event) => event.preventDefault()}
      >
        <Typography component='label' htmlFor={searchInputId} className='visually-hidden'>
          Search catalog
        </Typography>
        <span id={searchHintId} className='visually-hidden'>
          Find movies, TV shows, and actors or directors on TMDB.
        </span>
        <SearchFieldWrapper>
          <TextField
            id={searchInputId}
            fullWidth
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder='Search movies, TV shows, or people...'
            slotProps={{
              htmlInput: {
                'aria-describedby': searchHintId,
              },
              input: {
                startAdornment: (
                  <InputAdornment position='start' sx={{ color: '#7dd3fc', pl: 0.5 }}>
                    <svg width='20' height='20' viewBox='0 0 24 24' fill='none' aria-hidden='true'>
                      <circle cx='11' cy='11' r='7' stroke='currentColor' strokeWidth='2' />
                      <path
                        d='M20 20l-3.5-3.5'
                        stroke='currentColor'
                        strokeWidth='2'
                        strokeLinecap='round'
                      />
                    </svg>
                  </InputAdornment>
                ),
                endAdornment: query ? (
                  <InputAdornment position='end'>
                    <IconButton
                      type='button'
                      aria-label='Clear search'
                      onClick={() => setQuery('')}
                      size='small'
                      sx={{ minWidth: 36, minHeight: 36, color: '#cbd5e1' }}
                    >
                      <svg
                        width='18'
                        height='18'
                        viewBox='0 0 24 24'
                        fill='none'
                        aria-hidden='true'
                      >
                        <path
                          d='M18 6L6 18M6 6l12 12'
                          stroke='currentColor'
                          strokeWidth='2'
                          strokeLinecap='round'
                        />
                      </svg>
                    </IconButton>
                  </InputAdornment>
                ) : null,
              },
            }}
          />
        </SearchFieldWrapper>
      </Box>

      {hasTypedQuery ? (
        <Box
          sx={{
            p: { xs: 2, sm: 2.5 },
            borderRadius: 3,
            bgcolor: 'rgba(15, 23, 42, 0.72)',
            border: '1px solid rgba(148, 163, 184, 0.2)',
            backdropFilter: 'blur(12px)',
            color: '#f8fafc',
          }}
        >
          <Typography
            role='status'
            aria-live='polite'
            variant='body2'
            sx={{ color: '#cbd5e1', mb: 1.5 }}
          >
            {isSearching
              ? `Searching for "${query.trim()}"...`
              : isError
                ? 'Search failed.'
                : `${results.length} ${results.length === 1 ? 'result' : 'results'} found for "${trimmedDebouncedQuery}"`}
          </Typography>
          <DataCards
            data={results}
            isLoading={isSearching}
            isError={isError}
            errorMessage={error?.message}
            onRetry={() => {
              refetch();
            }}
            isSearch
            sectionTitle='Search Results'
          />
        </Box>
      ) : null}
    </SearchContainer>
  );
};

export default Search;
