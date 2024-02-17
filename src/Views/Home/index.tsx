import { Search } from 'Views';
import Cards from './Cards';

const Home = () => (
  <>
    <Cards type='movie' />
    <Cards type='tv' />
    <Search/>
  </>
)

export default Home