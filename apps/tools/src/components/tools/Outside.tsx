import { useEffect, useState } from 'react';

const CODE: Record<number, string> = {
  0: 'clear and bright', 1: 'mostly clear', 2: 'a bit cloudy', 3: 'overcast',
  45: 'foggy', 48: 'icy fog',
  51: 'light drizzle', 53: 'drizzling', 55: 'heavy drizzle',
  61: 'a little rainy', 63: 'rainy', 65: 'pouring',
  66: 'freezing rain', 67: 'heavy freezing rain',
  71: 'light snow', 73: 'snowing', 75: 'heavy snow', 77: 'snow grains',
  80: 'light showers', 81: 'showers', 82: 'pouring showers',
  85: 'snow showers', 86: 'heavy snow showers',
  95: 'thunderstorm', 96: 'storms with hail', 99: 'big storms',
};

const EMOJI: Record<number, string> = {
  0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️',
  45: '🌫️', 48: '🌫️',
  51: '🌦️', 53: '🌧️', 55: '🌧️',
  61: '🌦️', 63: '🌧️', 65: '⛈️',
  66: '🌨️', 67: '🌨️',
  71: '🌨️', 73: '❄️', 75: '❄️', 77: '🌨️',
  80: '🌦️', 81: '🌧️', 82: '⛈️',
  85: '🌨️', 86: '❄️',
  95: '⛈️', 96: '⛈️', 99: '⛈️',
};

function tempWord(c: number) {
  if (c < -5) return 'bitter';
  if (c < 5) return 'cold';
  if (c < 12) return 'chilly';
  if (c < 18) return 'cool';
  if (c < 24) return 'mild';
  if (c < 30) return 'warm';
  if (c < 36) return 'hot';
  return 'sweltering';
}

function vibe(temp: number, code: number): string {
  if (code >= 95) return 'Stay inside. The sky is having a moment.';
  if (code >= 71) return 'Snow gear. This is not a drill.';
  if (code >= 51) return 'Waterproof jacket. Trust the process.';
  if (temp < 0) return 'Every layer you own. Go.';
  if (temp < 5) return 'You will need a proper coat.';
  if (temp < 12) return 'Jacket weather. Not debatable.';
  if (temp < 18) return 'Light layer, just in case.';
  if (temp < 24) return 'About right. Enjoy it.';
  if (temp < 30) return 'Comfortable. Light clothes.';
  if (temp < 36) return 'Find shade where you can.';
  return 'Hydrate. Then hydrate again.';
}

export default function Outside() {
  const [state, setState] = useState<'idle' | 'asking' | 'loading' | 'ok' | 'denied' | 'error'>('idle');
  const [data, setData] = useState<{ temp: number; code: number; wind: number; place: string } | null>(null);

  async function locate() {
    setState('asking');
    if (!('geolocation' in navigator)) { setState('error'); return; }
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        setState('loading');
        const { latitude, longitude } = pos.coords;
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code,wind_speed_10m`;
        const r = await fetch(url);
        const j = await r.json();
        let place = `${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`;
        try {
          const g = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=10`, { headers: { 'Accept-Language': 'en' } });
          const gj = await g.json();
          place = gj.address?.city || gj.address?.town || gj.address?.village || gj.address?.county || place;
        } catch { /* keep coords */ }
        setData({ temp: j.current.temperature_2m, code: j.current.weather_code, wind: j.current.wind_speed_10m, place });
        setState('ok');
      } catch { setState('error'); }
    }, () => setState('denied'), { timeout: 8000 });
  }

  return (
    <>
      {state === 'idle' && (
        <div className="kami-outside-idle">
          <p className="kami-note">No numbers. No API key. Just plain words about wherever you are right now.</p>
          <button className="kami-btn is-primary" onClick={locate}>What's outside?</button>
        </div>
      )}
      {state === 'asking' && <p className="kami-muted">Asking your browser for location…</p>}
      {state === 'loading' && <p className="kami-muted">Reading the sky…</p>}
      {state === 'denied' && (
        <div className="kami-outside-idle">
          <p className="kami-error">Location access was denied.</p>
          <button className="kami-btn" onClick={locate}>Try again</button>
        </div>
      )}
      {state === 'error' && (
        <div className="kami-outside-idle">
          <p className="kami-error">Something went sideways. Try again.</p>
          <button className="kami-btn" onClick={locate}>Retry</button>
        </div>
      )}
      {state === 'ok' && data && (
        <div className="kami-weather">
          <div className="kami-weather-emoji" role="img" aria-label={CODE[data.code] || 'weather'}>{EMOJI[data.code] || '🌡️'}</div>
          <div className="kami-weather-temp">{tempWord(data.temp)}</div>
          <div className="kami-weather-cond">{CODE[data.code] || 'something weather-like'}</div>
          <div className="kami-weather-meta">
            <span className="kami-weather-place">📍 {data.place}</span>
            {data.wind > 25 && <span className="kami-weather-wind">💨 very windy</span>}
            {data.wind > 12 && data.wind <= 25 && <span className="kami-weather-wind">🍃 breezy</span>}
          </div>
          <p className="kami-weather-vibe">{vibe(data.temp, data.code)}</p>
          <button className="kami-btn is-ghost" style={{ marginTop: '.5rem' }} onClick={locate}>Refresh</button>
          <p className="kami-muted" style={{ fontSize: '.72rem', marginTop: '.5rem' }}>Open-Meteo · refreshes when you ask</p>
        </div>
      )}
    </>
  );
}
