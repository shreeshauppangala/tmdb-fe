import { useEffect } from 'react';
import { Box } from '@mui/material';

import { Search } from 'Views';

import Cards from './Cards';
import HeroBanner from './HeroBanner';

const Home = () => {
  useEffect(() => {
    document.title = 'TMDB Discovery — Movies & TV Shows';
  }, []);

  return (
    <Box sx={{ width: '100%', display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)' }}>
      <HeroBanner searchSlot={<Search />} />
      <Box
        sx={{
          width: '100%',
          px: 'clamp(1rem, 2.5vw, 2.5rem)',
          py: { xs: 3.5, sm: 4.5 },
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr)',
          gap: { xs: 4, sm: 5 },
        }}
      >
        <Cards type='movie' />
        <Cards type='tv' />
      </Box>
    </Box>
  );
};

export default Home;
