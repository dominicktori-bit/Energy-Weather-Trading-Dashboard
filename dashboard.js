let currentCountry = 'PL';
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

// Load vs Forecast Chart
function updateLoadChart() {
    const data = getPeriodData(currentCountry, currentPeriod);
    
    const trace1 = {
        x: data.timestamps,
        y: data.load,
        name: 'Actual Load',
        type: 'scatter',
        mode: 'lines',
        line: { color: '#00d4ff', width: 2 },
        fill: 'tozeroy',
        fillcolor: 'rgba(0, 212, 255, 0.2)',
        hovertemplate: '<b>Actual Load</b><br>%{y:,.0f} MW<br>%{x|%Y-%m-%d %H:%M}<extra></extra>'
    };
    
    const trace2 = {
        x: data.timestamps,
        y: data.forecast,
        name: 'Forecast',
        type: 'scatter',
        mode: 'lines',
        line: { color: '#ffaa00', width: 2, dash: 'dash' },
        hovertemplate: '<b>Forecast</b><br>%{y:,.0f} MW<br>%{x|%Y-%m-%d %H:%M}<extra></extra>'
    };
    
    const layout = getLayoutConfig('Load (MW)', 'loadChart');
    Plotly.newPlot('loadChart', [trace1, trace2], layout, { responsive: true });
}

// Price Chart
function updatePriceChart() {
    const data = getPeriodData(currentCountry, currentPeriod);
    
    const trace = {
        x: data.timestamps,
        y: data.prices,
        name: 'Day-Ahead Price',
        type: 'scatter',
        mode: 'lines',
        line: { color: '#ff6b6b', width: 2 },
        fill: 'tozeroy',
        fillcolor: 'rgba(255, 107, 107, 0.2)',
        hovertemplate: '<b>Price</b><br>€%{y:.2f}/MWh<br>%{x|%Y-%m-%d %H:%M}<extra></extra>'
    };
    
    const layout = getLayoutConfig('Price (€/MWh)', 'priceChart');
    Plotly.newPlot('priceChart', [trace], layout, { responsive: true });
}

// Wind Chart
function updateWindChart() {
    const data = getPeriodData(currentCountry, currentPeriod);
    
    const trace = {
        x: data.timestamps,
        y: data.wind,
        name: 'Wind Generation',
        type: 'scatter',
        mode: 'lines',
        line: { color: '#45b7d1', width: 2 },
        fill: 'tozeroy',
        fillcolor: 'rgba(69, 183, 209, 0.2)',
        hovertemplate: '<b>Wind</b><br>%{y:,.0f} kWh<br>%{x|%Y-%m-%d %H:%M}<extra></extra>'
    };
    
    const layout = getLayoutConfig('Wind Generation (kWh)', 'windChart');
    Plotly.newPlot('windChart', [trace], layout, { responsive: true });
}

// Solar Chart
function updateSolarChart() {
    const data = getPeriodData(currentCountry, currentPeriod);
    
    const trace = {
        x: data.timestamps,
        y: data.solar,
        name: 'Solar Generation',
        type: 'scatter',
        mode: 'lines',
        line: { color: '#ffd93d', width: 2 },
        fill: 'tozeroy',
        fillcolor: 'rgba(255, 217, 61, 0.2)',
        hovertemplate: '<b>Solar</b><br>%{y:,.0f} kWh<br>%{x|%Y-%m-%d %H:%M}<extra></extra>'
    };
    
    const layout = getLayoutConfig('Solar Generation (kWh)', 'solarChart');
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
            color: 'rgba(255, 107, 107, 0.7)',
            line: {
                color: '#ff6b6b',
                width: 1
            }
        },
        hovertemplate: '<b>Price Range</b><br>€%{x:.2f}/MWh<br>Count: %{y}<extra></extra>'
    };
    
    const layout = getLayoutConfig('Price Distribution', 'priceDistributionChart');
    layout.xaxis.title = 'Price (€/MWh)';
    layout.yaxis.title = 'Frequency';
    
    Plotly.newPlot('priceDistributionChart', [trace], layout, { responsive: true });
}

// Market Comparison (Box Plot)
function updateComparisonChart() {
    const dataPL = getPeriodData('PL', currentPeriod);
    const dataHU = getPeriodData('HU', currentPeriod);
    const dataFI = getPeriodData('FI', currentPeriod);
    
    const traces = [
        {
            y: dataPL.prices,
            name: 'Poland',
            type: 'box',
            marker: { color: '#ff6b6b' }
        },
        {
            y: dataHU.prices,
            name: 'Hungary',
            type: 'box',
            marker: { color: '#4ecdc4' }
        },
        {
            y: dataFI.prices,
            name: 'Finland',
            type: 'box',
            marker: { color: '#45b7d1' }
        }
    ];
    
    const layout = getLayoutConfig('Price Comparison by Market', 'comparisonChart');
    layout.yaxis.title = 'Price (€/MWh)';
    
    Plotly.newPlot('comparisonChart', traces, layout, { responsive: true });
}

// Common layout configuration
function getLayoutConfig(title, elementId) {
    return {
        title: {
            text: title,
            x: 0,
            xanchor: 'left',
            font: {
                color: '#00d4ff',
                size: 16
            }
        },
        xaxis: {
            gridcolor: 'rgba(0, 212, 255, 0.1)',
            zeroline: false,
            showgrid: true
        },
        yaxis: {
            gridcolor: 'rgba(0, 212, 255, 0.1)',
            zeroline: false,
            showgrid: true
        },
        paper_bgcolor: 'rgba(0, 0, 0, 0)',
        plot_bgcolor: 'rgba(0, 0, 0, 0)',
        font: {
            family: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif',
            color: '#e0e6ff'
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
            bgcolor: 'rgba(20, 30, 60, 0.8)',
            bordercolor: '#00d4ff',
            borderwidth: 1,
            x: 0.02,
            y: 0.98,
            font: {
                color: '#e0e6ff'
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
    generateMarketData(7);
    updateDashboard();
}, 5 * 60 * 1000);