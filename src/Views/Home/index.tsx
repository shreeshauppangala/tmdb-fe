import { Box } from '@mui/material';
import { Search } from 'Views';
import Cards from './Cards';

const Home = () => (
  <Box p='10px 0 10px 10px'>
    <Search/>
    <Cards type='movie' />
    <Cards type='tv' />
  </Box>
)

export default Home