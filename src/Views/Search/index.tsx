import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import React, { useState } from 'react'

const Search = () => {
  const [query, setQuery] = useState('');

  /**
* Custom hook that uses the `useQuery` hook from a query library to fetch profile data.
* @returns An object containing the profile data.
*/
  const UseGetData = () =>
    useQuery({
      queryKey: ['data', query],
      queryFn: () => axios.get(`search/multi?api_key=fd4330d5464c35f837dd8965063c26e9&query=${query}`),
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