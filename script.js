// Elementos do DOM
const apiKeySetup = document.getElementById('apiKeySetup');
const mainApp = document.getElementById('mainApp');
const apiKeyInput = document.getElementById('apiKeyInput');
const saveApiKeyBtn = document.getElementById('saveApiKey');
const useDemoModeBtn = document.getElementById('useDemoMode');
const changeApiKeyBtn = document.getElementById('changeApiKey');
const apiStatus = document.getElementById('apiStatus');

const searchForm = document.getElementById('searchForm');
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const searchText = document.getElementById('searchText');
const loadingText = document.getElementById('loadingText');
const errorMessage = document.getElementById('errorMessage');
const weatherData = document.getElementById('weatherData');

// Elementos de dados do tempo
const cityName = document.getElementById('cityName');
const dateTime = document.getElementById('dateTime');
const coordinates = document.getElementById('coordinates');
const weatherIcon = document.getElementById('weatherIcon');
const temperature = document.getElementById('temperature');
const description = document.getElementById('description');
const feelsLike = document.getElementById('feelsLike');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const windDirection = document.getElementById('windDirection');
const cloudiness = document.getElementById('cloudiness');
const pressure = document.getElementById('pressure');
const visibility = document.getElementById('visibility');
const sunrise = document.getElementById('sunrise');
const sunset = document.getElementById('sunset');
const tempMin = document.getElementById('tempMin');
const tempMax = document.getElementById('tempMax');
const forecastContainer = document.getElementById('forecastContainer');

// Estado da aplicação
let apiKey = '';
let isDemoMode = false;
let isLoading = false;

// Dados demo para simulação
const demoData = {
    current: {
        name: "São Paulo",
        coord: { lat: -23.5505, lon: -46.6333 },
        weather: [{ 
            main: "Clear", 
            description: "céu limpo", 
            icon: "01d" 
        }],
        main: {
            temp: 25,
            feels_like: 27,
            temp_min: 20,
            temp_max: 28,
            pressure: 1013,
            humidity: 65
        },
        wind: { speed: 3.5, deg: 180 },
        clouds: { all: 10 },
        visibility: 10000,
        sys: {
            sunrise: 1635667200,
            sunset: 1635710400,
            country: "BR"
        },
        dt: Date.now() / 1000
    },
    forecast: [
        {
            dt: Date.now() / 1000 + 86400,
            main: { temp: 26, humidity: 60 },
            weather: [{ main: "Clouds", description: "nublado", icon: "03d" }],
            wind: { speed: 2.8 }
        },
        {
            dt: Date.now() / 1000 + 172800,
            main: { temp: 23, humidity: 70 },
            weather: [{ main: "Rain", description: "chuva leve", icon: "10d" }],
            wind: { speed: 4.2 }
        },
        {
            dt: Date.now() / 1000 + 259200,
            main: { temp: 28, humidity: 55 },
            weather: [{ main: "Clear", description: "céu limpo", icon: "01d" }],
            wind: { speed: 3.1 }
        },
        {
            dt: Date.now() / 1000 + 345600,
            main: { temp: 24, humidity: 68 },
            weather: [{ main: "Clouds", description: "parcialmente nublado", icon: "02d" }],
            wind: { speed: 2.5 }
        },
        {
            dt: Date.now() / 1000 + 432000,
            main: { temp: 27, humidity: 62 },
            weather: [{ main: "Clear", description: "céu limpo", icon: "01d" }],
            wind: { speed: 3.8 }
        }
    ]
};

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    loadApiKey();
    setupEventListeners();
});

// Configurar event listeners
function setupEventListeners() {
    saveApiKeyBtn.addEventListener('click', saveApiKey);
    useDemoModeBtn.addEventListener('click', enableDemoMode);
    changeApiKeyBtn.addEventListener('click', showApiKeySetup);
    searchForm.addEventListener('submit', handleSearch);
    
    // Enter key no input da API
    apiKeyInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            saveApiKey();
        }
    });
}

// Carregar API key do localStorage
function loadApiKey() {
    const savedApiKey = localStorage.getItem('openweather_api_key');
    const savedDemoMode = localStorage.getItem('openweather_demo_mode');
    
    if (savedDemoMode === 'true') {
        enableDemoMode();
    } else if (savedApiKey) {
        apiKey = savedApiKey;
        showMainApp();
        updateApiStatus();
    } else {
        showApiKeySetup();
    }
}

// Salvar API key
function saveApiKey() {
    const key = apiKeyInput.value.trim();
    if (!key) {
        showError('Por favor, insira uma chave de API válida.');
        return;
    }
    
    apiKey = key;
    isDemoMode = false;
    localStorage.setItem('openweather_api_key', key);
    localStorage.removeItem('openweather_demo_mode');
    
    showMainApp();
    updateApiStatus();
    
    // Buscar dados para São Paulo como exemplo
    fetchWeatherData('São Paulo');
}

// Habilitar modo demo
function enableDemoMode() {
    isDemoMode = true;
    apiKey = '';
    localStorage.setItem('openweather_demo_mode', 'true');
    localStorage.removeItem('openweather_api_key');
    
    showMainApp();
    updateApiStatus();
    
    // Mostrar dados demo
    displayWeatherData(demoData.current);
    displayForecast(demoData.forecast);
}

// Mostrar configuração da API key
function showApiKeySetup() {
    apiKeySetup.classList.remove('hidden');
    mainApp.classList.add('hidden');
    apiKeyInput.value = '';
    apiKeyInput.focus();
}

// Mostrar aplicativo principal
function showMainApp() {
    apiKeySetup.classList.add('hidden');
    mainApp.classList.remove('hidden');
    cityInput.focus();
}

// Atualizar status da API
function updateApiStatus() {
    if (isDemoMode) {
        apiStatus.textContent = '🎭 Modo Demo';
        apiStatus.className = 'status-demo';
    } else {
        apiStatus.textContent = '🔑 API Conectada';
        apiStatus.className = 'status-api';
    }
}

// Lidar com busca
function handleSearch(e) {
    e.preventDefault();
    
    if (isLoading) return;
    
    const city = cityInput.value.trim();
    if (city) {
        fetchWeatherData(city);
    }
}

// Buscar dados do tempo
async function fetchWeatherData(city) {
    showLoading();
    
    try {
        if (isDemoMode) {
            // Simular delay da API
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            // Modificar dados demo com a cidade pesquisada
            const modifiedData = { ...demoData.current };
            modifiedData.name = city;
            
            displayWeatherData(modifiedData);
            displayForecast(demoData.forecast);
            return;
        }
        
        // Buscar dados atuais
        const currentResponse = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city )}&appid=${apiKey}&units=metric&lang=pt_br`
        );
        
        if (!currentResponse.ok) {
            if (currentResponse.status === 401) {
                throw new Error('Chave de API inválida. Verifique sua chave.');
            } else if (currentResponse.status === 404) {
                throw new Error('Cidade não encontrada. Verifique o nome da cidade.');
            } else {
                throw new Error('Erro ao buscar dados do tempo.');
            }
        }
        
        const currentData = await currentResponse.json();
        
        // Buscar previsão de 5 dias
        const forecastResponse = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city )}&appid=${apiKey}&units=metric&lang=pt_br`
        );
        
        let forecastData = null;
        if (forecastResponse.ok) {
            const forecast = await forecastResponse.json();
            forecastData = forecast.list;
        }
        
        displayWeatherData(currentData);
        if (forecastData) {
            displayForecast(forecastData);
        }
        
    } catch (error) {
        console.error('Error fetching weather data:', error);
        showError(error.message);
    } finally {
        hideLoading();
    }
}

// Mostrar loading
function showLoading() {
    isLoading = true;
    searchBtn.disabled = true;
    searchText.classList.add('hidden');
    loadingText.classList.remove('hidden');
    errorMessage.classList.add('hidden');
}

// Esconder loading
function hideLoading() {
    isLoading = false;
    searchBtn.disabled = false;
    searchText.classList.remove('hidden');
    loadingText.classList.add('hidden');
}

// Mostrar erro
function showError(message) {
    errorMessage.querySelector('p').textContent = `❌ ${message}`;
    errorMessage.classList.remove('hidden');
    weatherData.classList.add('hidden');
}

// Exibir dados do tempo
function displayWeatherData(data) {
    errorMessage.classList.add('hidden');
    
    // Informações básicas
    cityName.textContent = `📍 ${data.name}, ${data.sys?.country || ''}`;
    dateTime.textContent = new Date().toLocaleString('pt-BR');
    coordinates.textContent = `Lat: ${data.coord.lat.toFixed(2)}, Lon: ${data.coord.lon.toFixed(2)}`;
    
    // Ícone do tempo
    const iconCode = data.weather[0].icon;
    weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    weatherIcon.alt = data.weather[0].description;
    
    // Temperatura e descrição
    temperature.textContent = `${Math.round(data.main.temp )}°C`;
    description.textContent = data.weather[0].description;
    feelsLike.textContent = `Sensação térmica: ${Math.round(data.main.feels_like)}°C`;
    
    // Detalhes do tempo
    humidity.textContent = `${data.main.humidity}%`;
    windSpeed.textContent = `${data.wind.speed} m/s`;
    windDirection.textContent = `${data.wind.deg}°`;
    cloudiness.textContent = `${data.clouds.all}%`;
    pressure.textContent = `${data.main.pressure} hPa`;
    visibility.textContent = `${(data.visibility / 1000).toFixed(1)} km`;
    
    // Informações adicionais
    sunrise.textContent = new Date(data.sys.sunrise * 1000).toLocaleTimeString('pt-BR', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
    sunset.textContent = new Date(data.sys.sunset * 1000).toLocaleTimeString('pt-BR', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
    tempMin.textContent = `${Math.round(data.main.temp_min)}°C`;
    tempMax.textContent = `${Math.round(data.main.temp_max)}°C`;
    
    weatherData.classList.remove('hidden');
}

// Exibir previsão
function displayForecast(forecast) {
    if (!forecast || forecast.length === 0) {
        forecastContainer.innerHTML = '<p>Previsão não disponível</p>';
        return;
    }
    
    forecastContainer.innerHTML = '';
    
    // Pegar uma previsão por dia (aproximadamente a cada 8 itens = 24h)
    const dailyForecasts = [];
    for (let i = 0; i < forecast.length && dailyForecasts.length < 5; i += 8) {
        dailyForecasts.push(forecast[i]);
    }
    
    dailyForecasts.forEach(day => {
        const forecastItem = document.createElement('div');
        forecastItem.className = 'forecast-item';
        
        const date = new Date(day.dt * 1000);
        const iconCode = day.weather[0].icon;
        
        forecastItem.innerHTML = `
            <div class="date">${date.toLocaleDateString('pt-BR', { 
                weekday: 'short', 
                day: '2-digit', 
                month: '2-digit' 
            })}</div>
            <div class="time">${date.toLocaleTimeString('pt-BR', { 
                hour: '2-digit', 
                minute: '2-digit' 
            })}</div>
            <img src="https://openweathermap.org/img/wn/${iconCode}.png" alt="${day.weather[0].description}" class="weather-icon">
            <div class="description">${day.weather[0].description}</div>
            <div class="temp">${Math.round(day.main.temp )}°C</div>
            <div class="details">
                <span>💧 ${day.main.humidity}%</span>
                <span>💨 ${day.wind.speed} m/s</span>
            </div>
        `;
        
        forecastContainer.appendChild(forecastItem);
    });
}

function getWindDirection(degrees) {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(degrees / 22.5) % 16;
    return directions[index];
}
