import { UseQueryResult, useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { Typography } from '@mui/material';
import { MovieShowApiResult, TvShowResult } from 'constants/interface';
import { DataCards } from 'components';


interface PropsI {
  type: 'movie' | 'tv'
}

const Cards = ({ type }: PropsI) => {

  /**
* Custom hook that uses the `useQuery` hook from a query library to fetch profile data.
* @returns An object containing the profile data.
*/
  const UseGetData = (): UseQueryResult<MovieShowApiResult | TvShowResult, Error> =>
    useQuery({
      queryKey: ['data', type],
      queryFn: () => axios.get(`trending/${type}/day?api_key=${process.env.REACT_APP_API_KEY}`),
      select: ({ data }) => data,
    });

  const { data, isLoading } = UseGetData()

  return (
    <>
      <Typography variant='h2'>{type}</Typography>
      <DataCards data={data?.results} isLoading={isLoading} />
    </>
  )
}

export default Cards