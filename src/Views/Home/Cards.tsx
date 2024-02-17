import React from 'react'
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';


interface PropsI {
  type: 'movie' | 'tv'
}

const Cards = ({ type }: PropsI) => {
  /**
* Custom hook that uses the `useQuery` hook from a query library to fetch profile data.
* @returns An object containing the profile data.
*/
  const UseGetData = () =>
    useQuery({
      queryKey: ['data', type],
      queryFn: () => axios.get(`trending/${type}/day?api_key=${process.env.REACT_APP_API_KEY}`),
      select: ({ data }) => data,
    });

  const { data, isLoading } = UseGetData()

  return (
    !isLoading && data &&
    <div>
      <h2>{type}</h2>
      <ul>
        {data.results.map((media: any) => (
          <li key={media.id}>{media.title || media.name}</li>
        ))}
      </ul>
    </div>
  )
}

export default Cards