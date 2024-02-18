import React, { useState } from 'react'
import axios from 'axios';
import { useQuery } from '@tanstack/react-query';
import { useDebounce } from 'usehooks-ts';
import { Box, CircularProgress, TextField, Typography, styled } from '@mui/material';
import { DataCards } from 'components';



const TextFieldComponent = styled(Box)(({ theme }) => ({
  width: '100%',
  '.MuiTextField-root': {
    '.MuiInputBase-root': {
      boxShadow: '0px 2px 8px rgba(64,60,67,0.24)',
      border: 0,
      borderRadius: theme.spacing(12),
      backgroundColor: theme.palette.common.white,

      input: {
        padding: theme.spacing(1, 3),
      },
    },
    '.Mui-disabled': {
      cursor: 'not-allowed',
    },
    '.MuiOutlinedInput-notchedOutline': {
      border: 'none',
    },
  },
}));

const Search = () => {
  const [query, setQuery] = useState('');

  /**
 * Debounces the value of the searchText variable using a delay of 500 milliseconds.
 * @param {string} searchText - The value to debounce.
 * @returns The debounced value of the searchText variable.
 */
  const debouncedValue = useDebounce(query, 500);


  /**
* Custom hook that uses the `useQuery` hook from a query library to fetch profile data.
* @returns An object containing the profile data.
*/
  const UseGetData = () =>
    useQuery({
      queryKey: ['list', debouncedValue],
      queryFn: () => axios.get(`search/multi?api_key=${process.env.REACT_APP_API_KEY}&query=${debouncedValue}`),
      select: ({ data }) => data,
    });

  const { data, isLoading } = UseGetData()

  return (
    <Box display='grid' gap={3}>
      <TextFieldComponent>
        <TextField
          label=''
          fullWidth
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for movies or TV shows"
        />
      </TextFieldComponent>
      {query.length ? <Typography>{data?.results?.length || 0} results found</Typography> : null}
      {isLoading ? <CircularProgress /> : <DataCards data={data?.results} isLoading={isLoading} isSearch />}
    </Box>
  )
}

export default Search