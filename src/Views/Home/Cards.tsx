import { useRef } from 'react'
import { UseQueryResult, useQuery } from '@tanstack/react-query';
import axios from 'axios';
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { MovieShowApiResult, TvShowResult } from 'constants/interface';


interface PropsI {
  type: 'movie' | 'tv'
}

const Cards = ({ type }: PropsI) => {
  const sliderRef = useRef<HTMLDivElement>(null);

  const settings = {
    dots: true,
    infinite: true,
    accessability: false,
    focusOnSelect: true,
    speed: 500,
    slidesToShow: 3,
    slidesToScroll: 3
  };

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
    <div ref={sliderRef} tabIndex={- 1}>
      {!isLoading && data &&
        <>
          <h2>{type}</h2>
          <Slider {...settings}>
            {data.results.map((media: any) => {
              const name = media.title || media.name
              return (
                <div key={media.id}>
                  <img
                    style={{ width: '50px' }}
                    src={`https://image.tmdb.org/t/p/original/${media.poster_path}`} alt={name} />
                  <p>{name}</p>
                  <p>{media.overview}</p>
                </div>
              )
            })}
          </Slider>
        </>
      }
    </div>
  )
}

export default Cards