// Sample data for different markets
const marketData = {
    PL: {
        name: 'Poland',
        color: '#ff6b6b',
        timestamps: [],
        load: [],
        forecast: [],
        prices: [],
        wind: [],
        solar: []
    },
    HU: {
        name: 'Hungary',
        color: '#4ecdc4',
        timestamps: [],
        load: [],
        forecast: [],
        prices: [],
        wind: [],
        solar: []
    },
    FI: {
        name: 'Finland',
        color: '#45b7d1',
        timestamps: [],
        load: [],
        forecast: [],
        prices: [],
        wind: [],
        solar: []
    }
};

// Generate synthetic data for showcase
function generateMarketData(days = 7) {
    const now = new Date();
    
    Object.keys(marketData).forEach(country => {
        const data = marketData[country];
        data.timestamps = [];
        data.load = [];
        data.forecast = [];
        data.prices = [];
        data.wind = [];
        data.solar = [];
        
        // Generate hourly data
        for (let i = -days * 24; i <= 0; i++) {
            const timestamp = new Date(now.getTime() + i * 60 * 60 * 1000);
            data.timestamps.push(timestamp);
            
            // Load data (MW) - realistic daily pattern
            const hour = timestamp.getHours();
            const dayOfWeek = timestamp.getDay();
            const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
            const baseLoad = country === 'PL' ? 20000 : country === 'HU' ? 8000 : 6000;
            const load = baseLoad * (0.8 + 0.4 * Math.sin(hour * Math.PI / 12)) * 
                        (isWeekend ? 0.85 : 1.0) + 
                        Math.random() * 500;
            data.load.push(Math.round(load));
            
            // Forecast (usually close to actual with some error)
            const forecast = load * (0.95 + Math.random() * 0.1);
            data.forecast.push(Math.round(forecast));
            
            // Prices (€/MWh) - correlated with load
            const basePrice = 60 + (load - baseLoad * 0.8) * 0.005;
            const price = basePrice + Math.random() * 20;
            data.prices.push(Math.round(price * 10) / 10);
            
            // Wind (kWh) - variable throughout day
            const wind = Math.max(0, 1000 + 500 * Math.sin(i * 0.1) + Math.random() * 800);
            data.wind.push(Math.round(wind));
            
            // Solar (kWh) - depends on time of day
            const sunrise = 6;
            const sunset = 18;
            let solar = 0;
            if (hour >= sunrise && hour < sunset) {
                const solarHeight = Math.sin((hour - sunrise) * Math.PI / (sunset - sunrise));
                solar = 500 * solarHeight * solarHeight + Math.random() * 100;
            }
            data.solar.push(Math.round(Math.max(0, solar)));
        }
    });
}

// Initialize data on page load
window.addEventListener('DOMContentLoaded', () => {
    generateMarketData(7);
    updateLastUpdate();
});

// Update last update timestamp
function updateLastUpdate() {
    const now = new Date();
    document.getElementById('lastUpdate').textContent = now.toLocaleString();
}

// Get data for specific period
function getPeriodData(country, period) {
    const data = marketData[country];
    let daysBack = 7;
    
    if (period === '30days') daysBack = 30;
    if (period === '90days') daysBack = 90;
    
    const startIndex = Math.max(0, data.timestamps.length - (daysBack * 24));
    
    return {
        timestamps: data.timestamps.slice(startIndex),
        load: data.load.slice(startIndex),
        forecast: data.forecast.slice(startIndex),
        prices: data.prices.slice(startIndex),
        wind: data.wind.slice(startIndex),
        solar: data.solar.slice(startIndex)
    };
}

// Calculate metrics
function calculateMetrics(country, period) {
    const data = getPeriodData(country, period);
    
    const avgLoad = Math.round(data.load.reduce((a, b) => a + b, 0) / data.load.length);
    const avgPrice = (data.prices.reduce((a, b) => a + b, 0) / data.prices.length).toFixed(2);
    
    const totalRenewable = data.wind.reduce((a, b) => a + b, 0) + data.solar.reduce((a, b) => a + b, 0);
    const totalGeneration = data.load.reduce((a, b) => a + b, 0) * 0.85; // Rough estimate
    const renewablePercent = Math.round((totalRenewable / totalGeneration) * 100);
    
    const priceVolatility = Math.round(
        Math.sqrt(
            data.prices.reduce((sum, price, i) => {
                return sum + Math.pow(price - (data.prices.reduce((a, b) => a + b, 0) / data.prices.length), 2);
            }, 0) / data.prices.length
        )
    );
    
    return {
        avgLoad,
        avgPrice,
        renewablePercent: Math.min(renewablePercent, 100),
        priceVolatility
    };
}