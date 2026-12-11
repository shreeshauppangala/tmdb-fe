import { useEffect } from 'react';
import { Box, Button, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

const NotFoundPage = () => {
  useEffect(() => {
    document.title = 'Page Not Found | TMDB Discovery';
  }, []);

  return (
    <Box
      sx={{
        maxWidth: 600,
        mx: 'auto',
        px: 3,
        py: 10,
        textAlign: 'center',
        display: 'grid',
        gap: 2,
        justifyItems: 'center',
      }}
    >
      <Typography component='h1' variant='h2' sx={{ fontWeight: 800 }}>
        404
      </Typography>
      <Typography variant='h5' sx={{ fontWeight: 700 }}>
        Page not found
      </Typography>
      <Typography sx={{ color: 'text.secondary' }}>
        The page you requested does not exist or may have moved.
      </Typography>
      <Button component={RouterLink} to='/' variant='contained' sx={{ mt: 1 }}>
        Back to Home
      </Button>
    </Box>
  );
};

export default NotFoundPage;
