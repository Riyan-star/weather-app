// OpenWeatherMap API Configuration
// IMPORTANT: Replace 'YOUR_API_KEY_HERE' with your actual OpenWeatherMap API key
// Get your free API key at: https://openweathermap.org/api
const API_KEY = '43db9feec1a76f2823122db0bde54299';
// Replace with your actual API key
const BASE_URL = 'https://api.openweathermap.org/data/2.5';
const GEO_URL = 'https://api.openweathermap.org/geo/1.0';

// DOM Elements
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const weatherDetails = document.getElementById('weather-details');
const forecastDetails = document.getElementById('forecast-details');

// Event Listeners
searchForm.addEventListener('submit', handleSearch);

// Main Functions
async function handleSearch(e) {
    e.preventDefault();
    const city = searchInput.value.trim();

    if (!city) {
        showError('Please enter a city name');
        return;
    }

    if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
        showError('Please add your OpenWeatherMap API key to script.js');
        return;
    }

    showLoading();

    try {
        const coords = await getCoordinates(city);
        const currentWeather = await getCurrentWeather(coords.lat, coords.lon);
        const forecast = await getForecast(coords.lat, coords.lon);

        displayCurrentWeather(currentWeather);
        displayForecast(forecast);
    } catch (error) {
        showError('Failed to fetch weather data. Please check the city name and try again.');
        console.error('Weather API Error:', error);
    }
}

async function getCoordinates(city) {
    const response = await fetch(`${GEO_URL}/direct?q=${city}&limit=1&appid=${API_KEY}`);

    if (!response.ok) {
        throw new Error('City not found');
    }

    const data = await response.json();

    if (data.length === 0) {
        throw new Error('City not found');
    }

    return {
        lat: data[0].lat,
        lon: data[0].lon,
        name: data[0].name,
        country: data[0].country
    };
}

async function getCurrentWeather(lat, lon) {
    const response = await fetch(`${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);

    if (!response.ok) {
        throw new Error('Failed to fetch current weather');
    }

    return await response.json();
}

async function getForecast(lat, lon) {
    const response = await fetch(`${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);

    if (!response.ok) {
        throw new Error('Failed to fetch forecast');
    }

    return await response.json();
}

function displayCurrentWeather(data) {
    const iconUrl = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

    weatherDetails.innerHTML = `
        <div class="weather-main">
            <img src="${iconUrl}" alt="${data.weather[0].description}" class="weather-icon" />
            <div class="weather-info">
                <h3>${data.name}, ${data.sys.country}</h3>
                <p>${data.weather[0].description}</p>
            </div>
        </div>
        <div class="weather-details">
            <div class="detail-item">
                <h4>Temperature</h4>
                <p>${Math.round(data.main.temp)}°C</p>
            </div>
            <div class="detail-item">
                <h4>Feels Like</h4>
                <p>${Math.round(data.main.feels_like)}°C</p>
            </div>
            <div class="detail-item">
                <h4>Humidity</h4>
                <p>${data.main.humidity}%</p>
            </div>
            <div class="detail-item">
                <h4>Wind Speed</h4>
                <p>${data.wind.speed} m/s</p>
            </div>
            <div class="detail-item">
                <h4>Pressure</h4>
                <p>${data.main.pressure} hPa</p>
            </div>
            <div class="detail-item">
                <h4>Visibility</h4>
                <p>${(data.visibility / 1000).toFixed(1)} km</p>
            </div>
        </div>
    `;
}

function displayForecast(data) {
    // Group forecast by day (API returns 3-hour intervals)
    const dailyForecast = {};

    data.list.forEach(item => {
        const date = new Date(item.dt * 1000);
        const dayKey = date.toDateString();

        if (!dailyForecast[dayKey]) {
            dailyForecast[dayKey] = {
                date: date,
                temps: [],
                weather: item.weather[0],
                main: item.main
            };
        }

        dailyForecast[dayKey].temps.push(item.main.temp);
    });

    // Take first 5 days
    const forecastDays = Object.values(dailyForecast).slice(0, 5);

    forecastDetails.innerHTML = forecastDays.map(day => {
        const iconUrl = `https://openweathermap.org/img/wn/${day.weather.icon}@2x.png`;
        const maxTemp = Math.max(...day.temps);
        const minTemp = Math.min(...day.temps);
        const dayName = day.date.toLocaleDateString('en-US', { weekday: 'short' });

        return `
            <div class="forecast-day">
                <h4>${dayName}</h4>
                <img src="${iconUrl}" alt="${day.weather.description}" class="forecast-icon" />
                <div class="forecast-temp">${Math.round(maxTemp)}°C / ${Math.round(minTemp)}°C</div>
                <div class="forecast-desc">${day.weather.description}</div>
            </div>
        `;
    }).join('');
}

function showLoading() {
    weatherDetails.innerHTML = '<div class="loading">Loading weather data...</div>';
    forecastDetails.innerHTML = '';
}

function showError(message) {
    weatherDetails.innerHTML = `<div class="error-message">${message}</div>`;
    forecastDetails.innerHTML = '';
}

// Initialize with default city (optional)
window.addEventListener('load', () => {
    // Uncomment the line below to load weather for a default city on page load
    // searchInput.value = 'London';
    // searchForm.dispatchEvent(new Event('submit'));
});
