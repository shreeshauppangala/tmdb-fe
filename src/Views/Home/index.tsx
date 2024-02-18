import { Search } from 'Views';
import Cards from './Cards';

const Home = () => (
  <>
    <Search/>
    <Cards type='movie' />
    <Cards type='tv' />
  </>
)

export default Home