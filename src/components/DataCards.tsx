
import React, { useEffect, useState } from 'react'
import { Avatar, Backdrop, Box, CircularProgress, Typography, styled } from '@mui/material';
import { useNavigate } from 'react-router-dom';
// import { MovieShowApiResult, TvShowResult } from 'constants/interface';

interface PropsI {
  data: any;
  isLoading: boolean
  isSearch?: boolean
}

const CarouselCardContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  gap: theme.spacing(2),
  width: '100%',
  overflow: 'auto',
  '.data_card': {
    height: 'fit-content',
    padding: theme.spacing(2),
    borderRadius: theme.spacing(3),
    boxShadow: '0px 2px 8px rgba(64,60,67,0.24)',
    backgroundSize: 'cover',
    margin: theme.spacing(0, 2),
    cursor: 'pointer',
    '.image': {
      width: theme.spacing(25),
      height: 'auto',
    },
    '.overview': {
      ...theme.typography.body1,
    },

    ':hover': {
      boxShadow: '0px 20px 20px rgb(100 94 104 / 80%)',
    }
  },
}));


const DataCards = ({ data, isLoading, isSearch }: PropsI) => {
  const [isFocused, setIsFocused] = useState(false);
  const navigate = useNavigate()

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight') {
      // Handle focusing the next card
      // Here you can implement logic to focus the next card
    } else if (event.key === 'ArrowLeft') {
      // Handle focusing the previous card
      // Here you can implement logic to focus the previous card
    }
  };

  useEffect(() => {
    // Attach event listener for keyboard arrow key presses
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      // Detach event listener when component unmounts
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <CarouselCardContainer>
      {isLoading ?
        <Backdrop open>
          <CircularProgress />
        </Backdrop>
        :
        data.map((media: any) => {
          const name = media.title || media.name
          return (
            <Box
              key={media.id}
              onClick={() => navigate(`${media.media_type}/${media.id}`)}
              className={`data_card ${isFocused ? 'focused' : ''}`}
              onMouseEnter={() => setIsFocused(true)}
              onMouseLeave={() => setIsFocused(false)}
            >
              <Avatar className='image' src={`https://image.tmdb.org/t/p/original/${media.poster_path}`} variant='square' />
              <Typography variant='h6'>{name}</Typography>
              {isSearch ? <Typography>{media.media_type}</Typography> : null}
            </Box>
          )
        })}
    </CarouselCardContainer>
  )
}

export default DataCards