import { Route, BrowserRouter, Routes } from 'react-router-dom';
import axios from 'axios';
import { Details, Home, NotFoundPage } from 'Views';
import './App.css';

const App = () => {

  axios.defaults.baseURL = 'https://api.themoviedb.org/3/';
  const AppRoutes = [
    {
      name: 'home',
      path: '',
      Component: Home
    },
    {
      name: 'Details',
      path: ':id',
      Component: Details
    }
  ]
  return (
    <BrowserRouter>
      <Routes>
        {
          /**
           * Renders a list of routes using React Router.
           * @param {Array} AppRoutes - An array of route objects.
           */
          AppRoutes.map((route) => (
            <Route key={route.name} path={route.path} element={<route.Component />} />
          ))
        }
        {/*  404 Page */}
        <Route path='*' element={<NotFoundPage />} />

      </Routes>
    </BrowserRouter>
  )
}

export default App;
