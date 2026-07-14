// Sample data for different markets
const marketData = {
    DE: {
        name: 'Germany',
        color: '#ff6b6b',
        timestamps: [],
        load: [],
        forecast: [],
        prices: [],
        wind: [],
        solar: []
    },
    FR: {
        name: 'France',
        color: '#4ecdc4',
        timestamps: [],
        load: [],
        forecast: [],
        prices: [],
        wind: [],
        solar: []
    },
    NO: {
        name: 'Norway',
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
            
            // Different base loads for each country
            let baseLoad;
            if (country === 'DE') baseLoad = 70000;      // Germany - largest consumer
            else if (country === 'FR') baseLoad = 50000; // France - large nuclear fleet
            else baseLoad = 13000;                        // Norway - smaller but hydro-rich
            
            const load = baseLoad * (0.8 + 0.4 * Math.sin(hour * Math.PI / 12)) * 
                        (isWeekend ? 0.85 : 1.0) + 
                        Math.random() * 500;
            data.load.push(Math.round(load));
            
            // Forecast (usually close to actual with some error)
            const forecast = load * (0.95 + Math.random() * 0.1);
            data.forecast.push(Math.round(forecast));
            
            // Prices (€/MWh) - correlated with load
            // Norway typically has lower prices due to hydro
            let basePrice;
            if (country === 'NO') basePrice = 40;        // Norway - cheaper (hydro)
            else if (country === 'FR') basePrice = 55;   // France - moderate (nuclear)
            else basePrice = 70;                          // Germany - higher (renewable dependent)
            
            const price = basePrice + (load - baseLoad * 0.8) * 0.003 + Math.random() * 15;
            data.prices.push(Math.round(price * 10) / 10);
            
            // Wind (kWh) - variable throughout day
            // Norway has less wind than Germany
            const windFactor = country === 'NO' ? 500 : country === 'DE' ? 2000 : 1200;
            const wind = Math.max(0, windFactor + 300 * Math.sin(i * 0.1) + Math.random() * 600);
            data.wind.push(Math.round(wind));
            
            // Solar (kWh) - depends on time of day
            // Germany has more solar capacity than France or Norway
            const solarFactor = country === 'DE' ? 1000 : country === 'FR' ? 400 : 100;
            const sunrise = 6;
            const sunset = 18;
            let solar = 0;
            if (hour >= sunrise && hour < sunset) {
                const solarHeight = Math.sin((hour - sunrise) * Math.PI / (sunset - sunrise));
                solar = solarFactor * solarHeight * solarHeight + Math.random() * (solarFactor * 0.2);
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
