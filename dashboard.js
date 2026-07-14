let currentCountry = 'DE';
let currentPeriod = '7days';

// Update dashboard on country/period change
function updateDashboard() {
    currentCountry = document.getElementById('countrySelect').value;
    currentPeriod = document.getElementById('periodSelect').value;
    
    updateMetrics();
    updateCharts();
    updateLastUpdate();
}

// Update metrics cards
function updateMetrics() {
    const metrics = calculateMetrics(currentCountry, currentPeriod);
    
    document.getElementById('metricLoad').textContent = metrics.avgLoad.toLocaleString();
    document.getElementById('metricPrice').textContent = metrics.avgPrice;
    document.getElementById('metricRenewable').textContent = metrics.renewablePercent;
    document.getElementById('metricVolatility').textContent = metrics.priceVolatility;
}

// Update all charts
function updateCharts() {
    updateLoadChart();
    updatePriceChart();
    updateWindChart();
    updateSolarChart();
    updatePriceDistributionChart();
    updateComparisonChart();
}

// Get today's data
function getTodayData(country) {
    const data = marketData[country];
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    const todayIndex = data.timestamps.findIndex(t => {
        const tDate = new Date(t.getFullYear(), t.getMonth(), t.getDate());
        return tDate.getTime() === todayStart.getTime();
    });
    
    if (todayIndex === -1) return getPeriodData(country, currentPeriod);
    
    return {
        timestamps: data.timestamps.slice(todayIndex),
        load: data.load.slice(todayIndex),
        forecast: data.forecast.slice(todayIndex),
        prices: data.prices.slice(todayIndex),
        wind: data.wind.slice(todayIndex),
        solar: data.solar.slice(todayIndex)
    };
}

// Load vs Forecast Chart - TODAY
function updateLoadChart() {
    const data = getTodayData(currentCountry);
    
    const trace1 = {
        x: data.timestamps,
        y: data.load,
        name: 'Actual Load',
        type: 'scatter',
        mode: 'lines',
        line: { color: '#00ff41', width: 2 },
        fill: 'tozeroy',
        fillcolor: 'rgba(0, 255, 65, 0.1)',
        hovertemplate: '<b>Actual Load</b><br>%{y:,.0f} MW<br>%{x|%H:%M}<extra></extra>'
    };
    
    const trace2 = {
        x: data.timestamps,
        y: data.forecast,
        name: 'Forecast',
        type: 'scatter',
        mode: 'lines',
        line: { color: '#808080', width: 2, dash: 'dash' },
        hovertemplate: '<b>Forecast</b><br>%{y:,.0f} MW<br>%{x|%H:%M}<extra></extra>'
    };
    
    const layout = getLayoutConfig('TODAY\'S LOAD (Actual vs Forecast)');
    layout.yaxis.title = 'MW';
    Plotly.newPlot('loadChart', [trace1, trace2], layout, { responsive: true });
}

// Price Chart - TODAY
function updatePriceChart() {
    const data = getTodayData(currentCountry);
    
    const trace = {
        x: data.timestamps,
        y: data.prices,
        name: 'Day-Ahead Price',
        type: 'scatter',
        mode: 'lines',
        line: { color: '#00ff41', width: 2 },
        fill: 'tozeroy',
        fillcolor: 'rgba(0, 255, 65, 0.1)',
        hovertemplate: '<b>Price</b><br>€%{y:.2f}/MWh<br>%{x|%H:%M}<extra></extra>'
    };
    
    const layout = getLayoutConfig('TODAY\'S PRICES');
    layout.yaxis.title = '€/MWh';
    Plotly.newPlot('priceChart', [trace], layout, { responsive: true });
}

// Wind Chart - TODAY
function updateWindChart() {
    const data = getTodayData(currentCountry);
    
    const trace = {
        x: data.timestamps,
        y: data.wind,
        name: 'Wind Generation',
        type: 'scatter',
        mode: 'lines',
        line: { color: '#00ff41', width: 2 },
        fill: 'tozeroy',
        fillcolor: 'rgba(0, 255, 65, 0.1)',
        hovertemplate: '<b>Wind</b><br>%{y:,.0f} kWh<br>%{x|%H:%M}<extra></extra>'
    };
    
    const layout = getLayoutConfig('TODAY\'S WIND');
    layout.yaxis.title = 'kWh';
    Plotly.newPlot('windChart', [trace], layout, { responsive: true });
}

// Solar Chart - TODAY
function updateSolarChart() {
    const data = getTodayData(currentCountry);
    
    const trace = {
        x: data.timestamps,
        y: data.solar,
        name: 'Solar Generation',
        type: 'scatter',
        mode: 'lines',
        line: { color: '#00ff41', width: 2 },
        fill: 'tozeroy',
        fillcolor: 'rgba(0, 255, 65, 0.1)',
        hovertemplate: '<b>Solar</b><br>%{y:,.0f} kWh<br>%{x|%H:%M}<extra></extra>'
    };
    
    const layout = getLayoutConfig('TODAY\'S SOLAR');
    layout.yaxis.title = 'kWh';
    Plotly.newPlot('solarChart', [trace], layout, { responsive: true });
}

// Price Distribution (Histogram)
function updatePriceDistributionChart() {
    const data = getPeriodData(currentCountry, currentPeriod);
    
    const trace = {
        x: data.prices,
        type: 'histogram',
        nbinsx: 30,
        name: 'Price Distribution',
        marker: {
            color: 'rgba(0, 255, 65, 0.7)',
            line: {
                color: '#00ff41',
                width: 1
            }
        },
        hovertemplate: '<b>Price Range</b><br>€%{x:.2f}/MWh<br>Count: %{y}<extra></extra>'
    };
    
    const layout = getLayoutConfig('PRICE DISTRIBUTION');
    layout.xaxis.title = '€/MWh';
    layout.yaxis.title = 'Frequency';
    
    Plotly.newPlot('priceDistributionChart', [trace], layout, { responsive: true });
}

// Market Comparison (Box Plot)
function updateComparisonChart() {
    const dataDEToday = getTodayData('DE');
    const dataFRToday = getTodayData('FR');
    const dataNOToday = getTodayData('NO');
    
    const traces = [
        {
            y: dataDEToday.prices,
            name: 'Germany',
            type: 'box',
            marker: { color: '#00ff41' }
        },
        {
            y: dataFRToday.prices,
            name: 'France',
            type: 'box',
            marker: { color: '#00ff41' }
        },
        {
            y: dataNOToday.prices,
            name: 'Norway',
            type: 'box',
            marker: { color: '#00ff41' }
        }
    ];
    
    const layout = getLayoutConfig('MARKET COMPARISON - TODAY');
    layout.yaxis.title = '€/MWh';
    
    Plotly.newPlot('comparisonChart', traces, layout, { responsive: true });
}

// Common layout configuration - Bloomberg Terminal style
function getLayoutConfig(title) {
    return {
        title: {
            text: title,
            x: 0,
            xanchor: 'left',
            font: {
                color: '#00ff41',
                size: 14,
                family: 'Courier New, Monaco, monospace'
            }
        },
        xaxis: {
            gridcolor: '#1a1a1a',
            zeroline: false,
            showgrid: true,
            tickformat: '%H:%M'
        },
        yaxis: {
            gridcolor: '#1a1a1a',
            zeroline: false,
            showgrid: true
        },
        paper_bgcolor: '#0a0a0a',
        plot_bgcolor: '#000000',
        font: {
            family: 'Courier New, Monaco, monospace',
            color: '#00ff41'
        },
        margin: {
            l: 60,
            r: 40,
            t: 40,
            b: 60
        },
        hovermode: 'x unified',
        showlegend: true,
        legend: {
            bgcolor: 'rgba(10, 10, 10, 0.9)',
            bordercolor: '#00ff41',
            borderwidth: 1,
            x: 0.02,
            y: 0.98,
            font: {
                color: '#00ff41',
                family: 'Courier New, Monaco, monospace'
            }
        }
    };
}

// Initialize on page load
window.addEventListener('DOMContentLoaded', () => {
    updateDashboard();
});

// Auto-refresh every 5 minutes (optional)
setInterval(() => {
    generateMarketData(90);
    updateDashboard();
}, 5 * 60 * 1000);