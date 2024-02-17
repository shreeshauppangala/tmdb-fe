import React, { useState } from 'react'
import axios from 'axios';
import { useQuery } from '@tanstack/react-query';
import { useDebounce } from 'usehooks-ts';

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
    <div>
      <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search for movies or TV shows" />
      <h2>Search Results</h2>
      {!isLoading &&
        <ul>
          {data?.results?.map((result: any) => (
            <li key={result.id}>{result.title || result.name}</li>
          ))}
        </ul>}
    </div>
  )
}

export default Search