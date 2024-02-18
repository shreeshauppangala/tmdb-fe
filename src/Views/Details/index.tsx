import React from 'react'
import { Backdrop, Box, CircularProgress, Typography, styled } from '@mui/material'
import { useLocation } from 'react-router-dom'
import { UseQueryResult, useQuery } from '@tanstack/react-query'
import axios from 'axios'
import dayjs from 'dayjs'

const Container = styled(Box)(({ theme }) => ({
  height: '100vh',
  backgroundSize: 'cover',
  padding: theme.spacing(3),
  opacity: 0.7,
  '.image': {
    borderRadius: theme.spacing(3),
    boxShadow: '0px 2px 8px rgba(64,60,67,0.24)',
  },
  '.overview': {
    ...theme.typography.body1,
  },
}));

const DetailsTypo = styled(Typography)(({ theme }) => ({
  color: theme.palette.common.white,
  fontWeight:700
}))

const Details = () => {
  const location = useLocation()

  const type = location.pathname.split('/')[1]
  const id = location.pathname.split('/')[2]

  /**
* Custom hook that uses the `useQuery` hook from a query library to fetch profile data.
* @returns An object containing the profile data.
*/
  const UseGetDetailsData = (): UseQueryResult<any, Error> =>
    useQuery({
      queryKey: ['details_data', id, type],
      queryFn: () => axios.get(`${type}/${id}?api_key=${process.env.REACT_APP_API_KEY}`),
      select: ({ data }) => data,
    });

  const { data, isLoading } = UseGetDetailsData()

  return (
    isLoading ?
      <Backdrop open>
        <CircularProgress />
      </Backdrop>
      :
      <Container sx={{ backgroundImage: `url(https://image.tmdb.org/t/p/original/${data?.poster_path})` }}>
        <DetailsTypo textAlign='center' variant='h1'>{data?.title || data?.name}</DetailsTypo>
        <DetailsTypo >{data?.overview}</DetailsTypo>
        <Box display='flex' justifyContent='space-between' alignItems='center' mt={3}>
          <DetailsTypo>{dayjs(data?.release_date).format('DD MMMM YYYY')}</DetailsTypo>
          <DetailsTypo>{data?.runtime} minutes</DetailsTypo>
        </Box>
        <DetailsTypo>{data?.vote_average}</DetailsTypo>
        <DetailsTypo>{data?.genres.map((i: any) => i.name).join(',')}</DetailsTypo>
      </Container>
  )
}

export default Details