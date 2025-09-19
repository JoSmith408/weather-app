import React, { useEffect, useState } from 'react';
import logo from './logo.svg';
import './App.css';
import axios from 'axios';

function App() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!selected) return;
    setLoading(true);
    setError(null);
    const serverBase = process.env.REACT_APP_SERVER || '';
    const url = serverBase
      ? `${serverBase.replace(/\/$/, '')}/api/weather?lat=${selected.latitude}&lon=${selected.longitude}`
      : `https://api.open-meteo.com/v1/forecast?latitude=${selected.latitude}&longitude=${selected.longitude}&current_weather=true`;
    axios.get(url)
      .then(res => {
        setWeather(res.data.current_weather || null);
      })
      .catch(err => setError(err.message || 'Failed to fetch weather'))
      .finally(() => setLoading(false));
  }, [selected]);

  async function handleSearch(e) {
    e.preventDefault();
    if (!query) return;
    setLoading(true);
    setError(null);
    setResults([]);
    setSelected(null);

    try {
      // Open-Meteo geocoding API (no key required)
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=10&language=en&format=json`;
      const res = await axios.get(geoUrl);
      const data = res.data && res.data.results ? res.data.results : [];
      setResults(data);
      if (data.length === 1) setSelected(data[0]);
    } catch (err) {
      setError(err.message || 'Geocoding failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="App">
      <header className="App-header">
        <img src={logo} className="App-logo" alt="logo" />
        <h2>Weather — Search any city/country</h2>

        <form onSubmit={handleSearch} style={{ marginBottom: 12 }}>
          <input
            aria-label="Search location"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Enter city or country (e.g. Tokyo, Brazil)"
            style={{ padding: 8, width: 260 }}
          />
          <button type="submit" style={{ marginLeft: 8, padding: '8px 12px' }}>Search</button>
        </form>

        {loading && <p>Loading…</p>}
        {error && <p style={{ color: 'salmon' }}>Error: {error}</p>}

        {results.length > 0 && (
          <div style={{ maxHeight: 200, overflow: 'auto', marginBottom: 12 }}>
            <p style={{ margin: '6px 0' }}>Select a location:</p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {results.map((r) => (
                <li key={`${r.latitude}-${r.longitude}-${r.id || r.name}`}>
                  <button
                    onClick={() => setSelected(r)}
                    style={{
                      display: 'block',
                      width: '100%',
                      textAlign: 'left',
                      padding: '6px 8px',
                      background: selected === r ? '#333' : 'transparent',
                      color: selected === r ? '#fff' : '#61dafb',
                      border: '1px solid rgba(255,255,255,0.08)',
                      marginBottom: 6,
                    }}
                  >
                    {r.name}{r.admin1 ? `, ${r.admin1}` : ''}{r.country ? `, ${r.country}` : ''} — ({r.latitude.toFixed(2)}, {r.longitude.toFixed(2)})
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {selected && (
          <div style={{ marginBottom: 12 }}>
            <h3 style={{ margin: '6px 0' }}>{selected.name}{selected.admin1 ? `, ${selected.admin1}` : ''}{selected.country ? `, ${selected.country}` : ''}</h3>
            <p style={{ margin: '6px 0' }}>Coordinates: {selected.latitude}, {selected.longitude}</p>
          </div>
        )}

        {weather && (
          <div>
            <p>Temperature: {weather.temperature}°C</p>
            <p>Wind speed: {weather.windspeed} m/s</p>
            <p>Wind direction: {weather.winddirection}°</p>
            <p>Time: {weather.time}</p>
          </div>
        )}

        <p style={{ marginTop: 18 }}>
          Edit <code>src/App.js</code> and save to reload.
        </p>
      </header>
    </div>
  );
}

export default App;
