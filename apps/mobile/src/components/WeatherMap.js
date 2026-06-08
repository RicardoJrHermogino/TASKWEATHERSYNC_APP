import React, { useEffect, useState, useRef, useCallback } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Grid } from '@mui/material';
import { locationCoordinates } from '@taskweathersync/shared';
import WeatherIconLegend from './WeatherIconLegend';
import { mapWeatherCondition } from '@/features/weather/components/WeatherCondition';

const MAPBOX_ACCESS_TOKEN = process.env.NEXT_PUBLIC_MAPBOX_ACCESS_TOKEN;
const OPENWEATHER_API_KEY = process.env.NEXT_PUBLIC_WEATHER_API_KEY;

const WeatherMap = () => {
  const [weatherData, setWeatherData] = useState({}); // State to store weather data
  const mapInstance = useRef(null); // Ref for the map instance
  const markersRef = useRef([]); // Ref to track markers for cleanup
  const isMounted = useRef(true); // Ref to check component mounting status

  // Function to create a custom weather icon with user-friendly label for markers
  const createWeatherIconWithLabel = (iconUrl, temp, weatherId, timestamp = new Date()) => {
    // Get user-friendly weather description using the mapWeatherCondition function
    const userFriendlyCondition = mapWeatherCondition(weatherId, timestamp, true);
    
    // Create container div for icon and label with fixed dimensions
    const container = document.createElement('div');
    container.style.display = 'flex';
    container.style.flexDirection = 'column';
    container.style.alignItems = 'center';
    container.style.width = '65px'; // Slightly wider to accommodate longer text
    container.style.height = '55px'; // Fixed height for consistent sizing
    
    // Create icon element
    const iconElement = document.createElement('div');
    iconElement.style.backgroundImage = `url(${iconUrl})`;
    iconElement.style.backgroundSize = 'contain';
    iconElement.style.backgroundRepeat = 'no-repeat';
    iconElement.style.backgroundPosition = 'center';
    iconElement.style.width = '35px';
    iconElement.style.height = '35px';
    iconElement.title = `${temp}°C, ${userFriendlyCondition}`; // Tooltip on hover with user-friendly condition
    
    // Create label element with the mapped weather condition
    const labelElement = document.createElement('div');
    labelElement.innerText = userFriendlyCondition;
    
    labelElement.style.fontSize = '9px';
    labelElement.style.fontWeight = 'bold';
    labelElement.style.textAlign = 'center';
    labelElement.style.color = '#000';
    labelElement.style.backgroundColor = 'rgba(255, 255, 255, 0.9)';
    labelElement.style.padding = '1px 2px';
    labelElement.style.borderRadius = '2px';
    labelElement.style.maxWidth = '60px';
    labelElement.style.overflow = 'hidden';
    labelElement.style.textOverflow = 'ellipsis';
    labelElement.style.whiteSpace = 'nowrap';
    labelElement.style.marginTop = '0px';
    labelElement.style.border = '1px solid rgba(0,0,0,0.2)';
    
    // Add icon and label to container
    container.appendChild(iconElement);
    container.appendChild(labelElement);
    
    return container;
  };

  // Add OpenWeatherMap overlay (clouds, temperature, etc.)
  const addOpenWeatherMapLayer = (map) => {
    if (!OPENWEATHER_API_KEY) {
      console.error('OpenWeather API key is missing!');
      return;
    }

    // OpenWeatherMap Tile Layer URL for a specific layer (e.g., temperature)
    const weatherLayerUrl = `https://tile.openweathermap.org/map/{layer}/{z}/{x}/{y}.png?appid=${OPENWEATHER_API_KEY}`;

    // Add weather layers for a specific type (e.g., clouds, temperature, etc.)
    const layers = ['clouds_new'];

    layers.forEach((layer) => {
      map.addSource(`${layer}-layer`, {
        type: 'raster',
        tiles: [
          weatherLayerUrl.replace('{layer}', layer), // Layer type (e.g., clouds_new, temp)
        ],
        tileSize: 256,
      });

      map.addLayer({
        id: `${layer}-layer`,
        type: 'raster',
        source: `${layer}-layer`,
        paint: {
          'raster-opacity': 0.6, // Set opacity for the weather layer
        },
      });
    });
  };

  // Memoized fetchWeatherDataAndAddMarkers function to avoid unnecessary re-creations
  const fetchWeatherDataAndAddMarkers = useCallback(async () => {
    if (!mapInstance.current || !isMounted.current) return;

    try {
      const fetchPromises = Object.keys(locationCoordinates).map(async (municipalityName) => {
        if (!isMounted.current) return;

        const { lat, lon } = locationCoordinates[municipalityName];
        const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}&units=metric`;
        const response = await fetch(weatherUrl);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (!isMounted.current) return;

        // Optionally store weather data in state for debugging or display elsewhere
        setWeatherData(prevData => ({
          ...prevData,
          [`${municipalityName}-${lat}-${lon}`]: data,
        }));

        if (data.weather?.[0] && mapInstance.current) {
          const iconUrl = `https://openweathermap.org/img/wn/${data.weather[0].icon}.png`; // Get the weather icon URL
          const weatherId = data.weather[0].id; // Extract the weather ID
          const timestamp = new Date(data.dt * 1000); // Convert Unix timestamp to Date object
          
          // Use the weather ID to get a user-friendly label
          const weatherIcon = createWeatherIconWithLabel(iconUrl, data.main.temp, weatherId, timestamp);

          // Create a new marker with the custom icon
          const marker = new mapboxgl.Marker({ 
            element: weatherIcon,
            anchor: 'center' // Position the marker so the icon is centered
          })
            .setLngLat([lon, lat])
            .setPopup(
              new mapboxgl.Popup({ offset: [0, -20] }).setHTML(`
                <h3>${municipalityName}</h3>
                <p><strong>Temperature:</strong> ${data.main.temp}°C</p>
                <p><strong>Weather:</strong> ${mapWeatherCondition(weatherId, timestamp, true)}</p>
                <p><strong>Wind Speed:</strong> ${data.wind.speed} m/s</p>
                <p><strong>Humidity:</strong> ${data.main.humidity}%</p>
              `)
            );

          // Add the marker to the map
          if (isMounted.current && mapInstance.current) {
            marker.addTo(mapInstance.current);
            markersRef.current.push(marker);
          } else {
            marker.remove();
          }
        }
      });

      // Wait for all weather data to be fetched and markers to be created
      if (isMounted.current) {
        await Promise.all(fetchPromises);
      }
    } catch (error) {
      if (isMounted.current) {
        console.error('Error fetching weather data:', error);
      }
    }
  }, []);  // Memoizing the function with useCallback to prevent unnecessary re-creation.

  useEffect(() => {
    if (!MAPBOX_ACCESS_TOKEN) {
      console.error('Mapbox access token is missing!');
      return;
    }

    // Initialize Mapbox
    mapboxgl.accessToken = MAPBOX_ACCESS_TOKEN;
    const mapContainer = document.getElementById('weather-map');
  
    if (!mapContainer) return;
  
    const newMap = new mapboxgl.Map({
      container: mapContainer,
      style: 'mapbox://styles/mapbox/streets-v11', 
      center: [123.9894, 12.8477], 
      zoom: 8,
    });
  
    mapInstance.current = newMap;
  
    newMap.on('load', () => {
      if (isMounted.current) {
        newMap.addControl(new mapboxgl.NavigationControl(), 'top-right');
        addOpenWeatherMapLayer(newMap); // Add OpenWeatherMap Layer
        fetchWeatherDataAndAddMarkers(); // Fetch weather and add markers
      }
    });
  
    // Cleanup function to remove markers and map
    return () => {
      isMounted.current = false;
      markersRef.current.forEach(marker => marker.remove());
      markersRef.current = [];
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [fetchWeatherDataAndAddMarkers]);  // Including the memoized function in the dependency array
  
  return (
    <Grid alignItems={'center'} style={{ width: '100%', height: '100%', position: 'relative' }}>
      <Grid id="weather-map" style={{ height: '100%', width: '100%' }}></Grid>
      <WeatherIconLegend /> {/* Add the legend component */}
    </Grid>
  );
};

export default WeatherMap;
