// Define the API key for OpenWeatherMap
const apiKey = '1eeb5c7b490626035222d0a054fa7268';

// Function to fetch weather data for a city
async function getWeather() { // Declare an asynchronous function to get weather data
    const cityInput = document.getElementById('cityInput'); // Get the city input element from the DOM
    const city = cityInput.value.trim(); // Get the value from input and remove any leading/trailing whitespace
    
    // Check if the city input is empty
    if (!city) { // If city is empty or only whitespace
        showError('Please enter a city name'); // Call showError function with error message
        return; // Exit the function early
    } // End if statement
    
    try { // Start a try block to handle potential errors
        // First, get the coordinates (latitude and longitude) for the city
        const geoResponse = await fetch(`http://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${apiKey}`); // Fetch geocoding data from OpenWeatherMap API
        const geoData = await geoResponse.json(); // Parse the response as JSON
        
        // Check if the city was found
        if (geoData.length === 0) { // If no results returned
            showError('City not found. Please try again.'); // Call showError function with error message
            return; // Exit the function early
        } // End if statement
        
        // Extract latitude and longitude from the geocoding data
        const lat = geoData[0].lat; // Get latitude from first result
        const lon = geoData[0].lon; // Get longitude from first result
        const country = geoData[0].country; // Get country code from first result
        
        // Fetch current weather data using coordinates
        const weatherResponse = await fetch(`http://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`); // Fetch current weather data with metric units
        const weatherData = await weatherResponse.json(); // Parse the response as JSON
        
        // Fetch 5-day forecast data using coordinates
        const forecastResponse = await fetch(`http://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`); // Fetch 5-day forecast data with metric units
        const forecastData = await forecastResponse.json(); // Parse the response as JSON
        
        // Display the weather data on the page
        displayWeather(weatherData, country, forecastData); // Call displayWeather function with weather data, country, and forecast data
        
    } catch (error) { // Catch any errors that occurred in the try block
        console.error('Error fetching weather data:', error); // Log the error to the console for debugging
        showError('Failed to fetch weather data. Please try again.'); // Call showError function with error message
    } // End catch block
} // End getWeather function

// Function to display weather data on the page
function displayWeather(data, country, forecastData) { // Declare function to display weather with data, country, and forecast parameters
    const weatherDisplay = document.getElementById('weatherDisplay'); // Get the weather display container element
    const errorMessage = document.getElementById('errorMessage'); // Get the error message container element
    
    // Hide error message and show weather display
    errorMessage.classList.add('hidden'); // Add 'hidden' class to error message to hide it
    weatherDisplay.classList.remove('hidden'); // Remove 'hidden' class from weather display to show it
    
    // Update city name and country
    document.getElementById('cityName').textContent = data.name; // Set city name text content
    document.getElementById('country').textContent = country; // Set country text content
    
    // Update temperature
    document.getElementById('temperature').textContent = Math.round(data.main.temp); // Set temperature text content, rounded to nearest integer
    
    // Update weather description
    document.getElementById('description').textContent = data.weather[0].description; // Set weather description text content
    
    // Update humidity
    document.getElementById('humidity').textContent = `${data.main.humidity}%`; // Set humidity text content with percentage sign
    
    // Update wind speed
    document.getElementById('windSpeed').textContent = `${data.wind.speed} m/s`; // Set wind speed text content with units
    
    // Display 5-day forecast
    displayForecast(forecastData); // Call displayForecast function with forecast data
} // End displayWeather function

// Function to display 5-day forecast
function displayForecast(forecastData) { // Declare function to display forecast with forecastData parameter
    const forecastContainer = document.getElementById('forecast'); // Get the forecast container element
    forecastContainer.innerHTML = ''; // Clear any existing forecast items
    
    // Get one forecast per day (every 8th item, as data is in 3-hour intervals)
    const dailyForecasts = forecastData.list.filter((item, index) => index % 8 === 0).slice(0, 5); // Filter forecast data to get one item per day for 5 days
    
    // Loop through each day's forecast
    dailyForecasts.forEach(day => { // For each day in the forecast array
        const date = new Date(day.dt * 1000); // Convert Unix timestamp to JavaScript Date object
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' }); // Get the abbreviated day name (e.g., Mon, Tue)
        const temp = Math.round(day.main.temp); // Round the temperature to nearest integer
        const description = day.weather[0].description; // Get weather description
        
        // Create forecast item HTML
        const forecastItem = document.createElement('div'); // Create a new div element for the forecast item
        forecastItem.className = 'flex justify-between items-center bg-gray-50 rounded-lg p-3'; // Add CSS classes for styling
        forecastItem.innerHTML = ` // Set the inner HTML of the forecast item
            <span class="font-semibold text-gray-700">${dayName}</span> <!-- Display day name with bold text -->
            <span class="text-gray-600">${description}</span> <!-- Display weather description with gray text -->
            <span class="font-bold text-gray-800">${temp}°C</span> <!-- Display temperature with bold text -->
        `; // End template literal
        
        forecastContainer.appendChild(forecastItem); // Append the forecast item to the forecast container
    }); // End forEach loop
} // End displayForecast function

// Function to show error message
function showError(message) { // Declare function to show error with message parameter
    const weatherDisplay = document.getElementById('weatherDisplay'); // Get the weather display container element
    const errorMessage = document.getElementById('errorMessage'); // Get the error message container element
    
    // Hide weather display and show error message
    weatherDisplay.classList.add('hidden'); // Add 'hidden' class to weather display to hide it
    errorMessage.classList.remove('hidden'); // Remove 'hidden' class from error message to show it
    errorMessage.querySelector('p').textContent = message; // Set the error message text content
} // End showError function

// Add event listener for Enter key on input
document.getElementById('cityInput').addEventListener('keypress', function(event) { // Add keypress event listener to city input
    if (event.key === 'Enter') { // Check if the pressed key is Enter
        getWeather(); // Call getWeather function
    } // End if statement
}); // End event listener
