const apiKey = '1eeb5c7b490626035222d0a054fa7268';
let hourlyChartInstance = null;

// Set current date
const options = { weekday: 'long', month: 'long', day: 'numeric' };
document.getElementById('currentDate').textContent = `(${new Date().toLocaleDateString('en-US', options)})`;

async function getWeather() {
    const cityInput = document.getElementById('cityInput');
    const city = cityInput.value.trim();
    
    if (!city) {
        showError('Please enter a city name');
        return;
    }
    
    try {
        const geoResponse = await fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=1&appid=${apiKey}`);
        const geoData = await geoResponse.json();
        
        if (geoData.length === 0) {
            showError('City not found. Please try again.');
            return;
        }
        
        const lat = geoData[0].lat;
        const lon = geoData[0].lon;
        const country = geoData[0].country;
        
        // Update input to show City, Country
        cityInput.value = `${geoData[0].name}, ${country}`;
        
        const weatherResponse = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`);
        const weatherData = await weatherResponse.json();
        
        const forecastResponse = await fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`);
        const forecastData = await forecastResponse.json();
        
        displayWeather(weatherData, forecastData);
        
    } catch (error) {
        console.error('Error fetching weather data:', error);
        showError('Failed to fetch weather data. Please try again.');
    }
}

function displayWeather(data, forecastData) {
    const weatherDisplay = document.getElementById('weatherDisplay');
    const errorMessage = document.getElementById('errorMessage');
    
    errorMessage.classList.add('hidden');
    weatherDisplay.classList.remove('hidden');
    
    document.getElementById('temperature').textContent = Math.round(data.main.temp);
    document.getElementById('description').textContent = data.weather[0].description;
    document.getElementById('humidity').textContent = `${data.main.humidity}%`;
    document.getElementById('windSpeed').textContent = `${data.wind.speed} km/h`;
    
    displayForecast(forecastData);
    displayHourlyChart(forecastData);
}

function displayForecast(forecastData) {
    const forecastContainer = document.getElementById('forecast');
    forecastContainer.innerHTML = '';
    
    // Get daily forecast by filtering list to get one reading per day
    const dailyForecasts = [];
    const seenDays = new Set();
    
    for (const item of forecastData.list) {
        const date = new Date(item.dt * 1000);
        const day = date.toLocaleDateString('en-US', { weekday: 'long' });
        
        if (!seenDays.has(day) && seenDays.size < 6) {
            seenDays.add(day);
            dailyForecasts.push({
                dayName: day,
                temp: Math.round(item.main.temp),
                description: item.weather[0].description
            });
        }
    }
    
    // Create elements
    dailyForecasts.slice(1, 6).forEach((day, index) => {
        const forecastItem = document.createElement('div');
        forecastItem.className = 'forecast-item';
        
        forecastItem.innerHTML = `
            <div style="display:flex; align-items:center;">
                <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="var(--accent-color)" stroke-width="2"><path d="M17.5 19C19.9853 19 22 16.9853 22 14.5C22 12.1325 20.1783 10.1983 17.8687 10.0275C17.4332 6.60288 14.4988 4 11 4C7.13401 4 4 7.13401 4 11C4 11.238 4.01185 11.4732 4.03503 11.7046C2.31682 12.3995 1 14.1206 1 16.25C1 18.8734 3.12665 21 5.75 21H17.5V19Z"/></svg>
                <span class="day">${index === 0 ? 'Today' : day.dayName.substring(0, 3)}</span>
            </div>
            <span class="desc">${day.description}</span>
            <span class="temp">${day.temp}°</span>
        `;
        forecastContainer.appendChild(forecastItem);
    });
}

function displayHourlyChart(forecastData) {
    const hourlyData = forecastData.list.slice(0, 8);
    const labels = hourlyData.map(item => {
        const date = new Date(item.dt * 1000);
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
    });
    const temps = hourlyData.map(item => Math.round(item.main.temp));
    
    const ctx = document.getElementById('hourlyChart').getContext('2d');
    
    if (hourlyChartInstance) {
        hourlyChartInstance.destroy();
    }
    
    hourlyChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Temperature',
                data: temps,
                borderColor: '#FFB03A',
                backgroundColor: 'transparent',
                borderWidth: 2,
                pointBackgroundColor: '#FFB03A',
                pointBorderColor: '#1C1D21',
                pointBorderWidth: 2,
                pointRadius: 4,
                pointHoverRadius: 6,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return context.parsed.y + '°';
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: { display: false, drawBorder: false },
                    ticks: { color: '#8B8D98', font: { size: 10 } }
                },
                y: {
                    display: false,
                    min: Math.min(...temps) - 2,
                    max: Math.max(...temps) + 2
                }
            },
            layout: {
                padding: { top: 20, right: 20, bottom: 0, left: 20 }
            }
        },
        plugins: [{
            id: 'topLabels',
            afterDatasetsDraw(chart) {
                const { ctx, data, chartArea: { top } } = chart;
                ctx.save();
                ctx.font = '12px Inter';
                ctx.fillStyle = '#FFFFFF';
                ctx.textAlign = 'center';
                const meta = chart.getDatasetMeta(0);
                meta.data.forEach((point, index) => {
                    const value = data.datasets[0].data[index];
                    ctx.fillText(value + '°', point.x, point.y - 10);
                });
                ctx.restore();
            }
        }]
    });
}

function showError(message) {
    const weatherDisplay = document.getElementById('weatherDisplay');
    const errorMessage = document.getElementById('errorMessage');
    
    weatherDisplay.classList.add('hidden');
    errorMessage.classList.remove('hidden');
    errorMessage.textContent = message;
}

document.getElementById('cityInput').addEventListener('keypress', function(event) {
    if (event.key === 'Enter') {
        getWeather();
    }
});
