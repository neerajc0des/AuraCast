"use client";

import axios from "axios";
import React, { createContext, useContext, useState, useEffect } from 'react'
import defaultStates from "../utils/defaultCountries";
import { debounce } from "lodash"


const GlobalContext = createContext();
const GlobalContextUpdate = createContext();


export const GlobalContextProvider = ({ children }) => {

  // const [state, setState] = useState("hello");
  const [forecast, setForecast] = useState({});
  const [airQuality, setAirQuality] = useState({});
  const [fiveDayData, setFiveDayData] = useState({});
  const [latLonList, setLatLonList] = useState(defaultStates);
  const [uvData, setUvData] = useState({});
  const [searchInputValue, setSearchInputValue] = useState("");
  const [activeCityCoords, setActiveCityCoords] = useState([]);
  const [locationBlocked, setLocationBlocked] = useState(false);


  // const fetchUsrLoc = () => {
  //   if (!("geolocation" in navigator)) {
  //     console.error("Geolocation is not supported by your browser.");
  //     alert("Geolocation is not supported by your browser.");
  //     return;
  //   }

  //   navigator.geolocation.getCurrentPosition(
  //     (position) => {
  //       const lat = position.coords.latitude;
  //       const lon = position.coords.longitude;
  //       setActiveCityCoords([lat, lon]);
  //     },

  //     (error) => {
  //       switch (error.code) {
  //         case error.PERMISSION_DENIED:
  //           console.error("User denied the request for Geolocation.");
  //           break;
  //         case error.POSITION_UNAVAILABLE:
  //           console.error("Location information is unavailable.");
  //           break;
  //         case error.TIMEOUT:
  //           console.error("The request to get user location timed out.");
  //           break;
  //         default:
  //           console.error("An unknown error occurred.");
  //           break;
  //       }
  //     },

  //     {
  //       enableHighAccuracy: false, 
  //       timeout: 5000,           
  //       maximumAge: 0             
  //     }
  //   );
  // }


  const fetchForecast = async (lat, lon) => {
    try {
      const res = await axios.get(`api/weather?lat=${lat}&lon=${lon}`);

      setForecast(res.data);
      //   console.log(res.data);
    } catch (error) {
      console.log("Error fetching forecast data: ", error.message);
    }
  };


  const fetchAirQual = async (lat, lon) => {
    try {
      const res = await axios.get(`api/pollution?lat=${lat}&lon=${lon}`);

      setAirQuality(res.data);
      //   console.log(res.data);
    } catch (error) {
      console.log("Error fetching air quality data: ", error.message);
    }
  };

  const fetchFiveDayData = async (lat, lon) => {
    try {
      const res = await axios.get(`/api/fiveDayForecast?lat=${lat}&lon=${lon}`);


      setFiveDayData(res.data);
      // console.log(res.data);
    } catch (error) {
      console.log("Error fetching daily data: ", error.message);
    }
  }


  const fetchLatLonList = async (search) => {
    // console.log(latLonList);
    try {
      const res = await axios.get(`api/latLonConvert?search=${search}`);

      setLatLonList(res.data);
    } catch (error) {
      console.log("Error fetching lat and lon: ", error.message);
    }
  }

  const fetchUvData = async (lat, lon) => {
    try {
      const res = await axios.get(`api/uvIndex?lat=${lat}&lon=${lon}`);

      setUvData(res.data);
      // console.log(res.data);
    } catch (error) {
      console.log("Error fetching uv data: ", error.message);
    }
  }

  const fetchUsrLoc = () => {
    if (!("geolocation" in navigator)) {
      setLocationBlocked(true);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setActiveCityCoords([latitude, longitude]);
        setLocationBlocked(false); 
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          setLocationBlocked(true);
        }
        console.error("Error getting location: ", error.message);
      }
    );
  };


  const handleInput = (e) => {
    setSearchInputValue(e.target.value);

    if (e.target.value === "") {
      setLatLonList(defaultStates);
    }
  };

  useEffect(() => {
    fetchUsrLoc();
  }, []);


  // debounce feature
  useEffect(() => {
    const debouncedFetch = debounce((search) => {
      fetchLatLonList(search);
    }, 500);

    if (searchInputValue) {
      debouncedFetch(searchInputValue);
    }

    //cleanup
    return () => debouncedFetch.cancel();
  }, [searchInputValue])


  useEffect(() => {
    fetchForecast(activeCityCoords[0], activeCityCoords[1]);
    fetchAirQual(activeCityCoords[0], activeCityCoords[1]);
    fetchFiveDayData(activeCityCoords[0], activeCityCoords[1]);
    fetchUvData(activeCityCoords[0], activeCityCoords[1]);
    fetchLatLonList(searchInputValue);
  }, [activeCityCoords]);

  // console.log(fiveDayData);


  return (
    <GlobalContext.Provider value={{
      forecast,
      airQuality,
      fiveDayData,
      latLonList,
      uvData,
      searchInputValue,
      handleInput,
      setActiveCityCoords,
      fetchUsrLoc,
      locationBlocked,
    }}>
      <GlobalContextUpdate.Provider value={{ setActiveCityCoords, handleInput, }}>
        {children}
      </GlobalContextUpdate.Provider>
    </GlobalContext.Provider>
  )
};

export const useGlobalContext = () => useContext(GlobalContext);
export const useGlobalContextUpdate = () => useContext(GlobalContextUpdate);
