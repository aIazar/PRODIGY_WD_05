const API_KEY = 'e1d72dbe93d5fbc8005d1d821ccea373';
const API_BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

const locationInput = document.getElementById('locationInput');
const searchBtn = document.getElementById('searchBtn');
const currentLocationBtn = document.getElementById('currentLocationBtn');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const weatherInfo = document.getElementById('weatherInfo');

const cityName = document.getElementById('cityName');
const country = document.getElementById('country');
const weatherIcon = document.getElementById('weatherIcon');
const temperature = document.getElementById('temperature');
const description = document.getElementById('description');
const feelsLike = document.getElementById('feelsLike');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const pressure = document.getElementById('pressure');
const visibility = document.getElementById('visibility');
const uvIndex = document.getElementById('uvIndex');

searchBtn.addEventListener('click', handleSearch);
currentLocationBtn.addEventListener('click', handleCurrentLocation);
locationInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleSearch();
    }
});

function showLoading() {
    loading.classList.remove('hidden');
    error.classList.add('hidden');
    weatherInfo.classList.add('hidden');
}

function hideLoading() {
    loading.classList.add('hidden');
}

function showError(message) {
    error.textContent = message;
    error.classList.remove('hidden');
    weatherInfo.classList.add('hidden');
    hideLoading();
}

function showWeather() {
    error.classList.add('hidden');
    weatherInfo.classList.remove('hidden');
    hideLoading();
}

async function fetchWeatherByLocation(lat, lon) {
    try {
        const response = await fetch(
            `${API_BASE_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
        );
        
        const data = await response.json();
        
        if (!response.ok) {
            if (response.status === 401) {
                throw new Error(data.message || 'Invalid API key. Please check your API key in script.js. Make sure it is activated (can take up to 2 hours after signup).');
            }
            throw new Error(data.message || 'Failed to fetch weather data');
        }
        
        return data;
    } catch (err) {
        throw new Error(err.message || 'Failed to fetch weather data');
    }
}

async function fetchWeatherByCity(city) {
    try {
        const response = await fetch(
            `${API_BASE_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`
        );
        
        const data = await response.json();
        
        if (!response.ok) {
            if (response.status === 404) {
                throw new Error('City not found. Please check the city name.');
            }
            if (response.status === 401) {
                throw new Error(data.message || 'Invalid API key. Please check your API key in script.js. Make sure it is activated (can take up to 2 hours after signup).');
            }
            throw new Error(data.message || 'Failed to fetch weather data');
        }
        
        return data;
    } catch (err) {
        throw new Error(err.message || 'Failed to fetch weather data');
    }
}

function displayWeather(data) {
    cityName.textContent = data.name;
    country.textContent = data.sys.country;
    
    temperature.textContent = `${Math.round(data.main.temp)}°C`;
    description.textContent = data.weather[0].description;
    
    const iconCode = data.weather[0].icon;
    weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    weatherIcon.alt = data.weather[0].description;
    
    feelsLike.textContent = `${Math.round(data.main.feels_like)}°C`;
    humidity.textContent = `${data.main.humidity}%`;
    windSpeed.textContent = `${(data.wind.speed * 3.6).toFixed(1)} km/h`;
    pressure.textContent = `${data.main.pressure} hPa`;
    
    const visibilityKm = (data.visibility / 1000).toFixed(1);
    visibility.textContent = `${visibilityKm} km`;
    
    uvIndex.textContent = 'N/A';
    
    showWeather();
}

async function handleSearch() {
    const city = locationInput.value.trim();
    
    if (!city) {
        showError('Please enter a city name');
        return;
    }
    
    if (API_KEY === 'YOUR_API_KEY_HERE') {
        showError('Please add your OpenWeatherMap API key in script.js (line 1)');
        return;
    }
    
    showLoading();
    
    try {
        const data = await fetchWeatherByCity(city);
        displayWeather(data);
    } catch (err) {
        showError(err.message);
    }
}

async function handleCurrentLocation() {
    if (API_KEY === 'YOUR_API_KEY_HERE') {
        showError('Please add your OpenWeatherMap API key in script.js (line 1)');
        return;
    }
    
    if (!navigator.geolocation) {
        showError('Geolocation is not supported by your browser');
        return;
    }
    
    showLoading();
    
    navigator.geolocation.getCurrentPosition(
        async (position) => {
            try {
                const { latitude, longitude } = position.coords;
                const data = await fetchWeatherByLocation(latitude, longitude);
                displayWeather(data);
                locationInput.value = data.name;
            } catch (err) {
                showError(err.message);
            }
        },
        (err) => {
            showError('Unable to retrieve your location. Please allow location access or search by city name.');
        }
    );
}

window.addEventListener('load', () => {
    if (API_KEY === 'YOUR_API_KEY_HERE') {
        error.textContent = '⚠️ Please add your OpenWeatherMap API key in script.js (line 1). Get your free key at https://openweathermap.org/api';
        error.classList.remove('hidden');
    }
});

