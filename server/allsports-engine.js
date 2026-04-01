const fs = require('fs');
const path = require('path');
const https = require('https');
require('dotenv').config();

const API_KEY = process.env.ALLSPORTS_API_KEY;
const POLL_INTERVAL = 30000; 
const dataDir = path.join(__dirname, 'data');

async function fetchUrl(url) {
  return new Promise((resolve) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } 
        catch (e) { resolve(null); }
      });
    }).on('error', (e) => resolve(null));
  });
}

function fmtDateKey(d) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

async function updateData() {
  console.log('\n[💎 OFFICIAL ENGINE] Sincronizando con AllSportsAPI...');
  const start = Date.now();
  
  const todayDate = new Date();
  const today = fmtDateKey(todayDate);
  const pastDate = fmtDateKey(new Date(todayDate.getTime() - 7 * 86400000));
  const futureDate = fmtDateKey(new Date(todayDate.getTime() + 7 * 86400000));
  
  const fixturesUrl = `https://apiv2.allsportsapi.com/football/?met=Fixtures&APIkey=${API_KEY}&from=${pastDate}&to=${futureDate}&timezone=UTC`;
  const liveUrl = `https://apiv2.allsportsapi.com/football/?met=Livescore&APIkey=${API_KEY}&timezone=UTC`;

  const [fixRes, liveRes] = await Promise.all([
    fetchUrl(fixturesUrl),
    fetchUrl(liveUrl)
  ]);

  if (!fixRes || !fixRes.result) {
      console.log('[❌] La API no devolvió partidos. Verifica la API Key.');
      return;
  }

  const liveMatches = (liveRes && liveRes.result && Array.isArray(liveRes.result)) ? liveRes.result : [];
  
  const matches = fixRes.result.map(m => {
    // 🚀 Robustez: Buscar coincidencia de ID sin importar si es string o number
    const liveInfo = liveMatches.find(lm => String(lm.event_key) === String(m.event_key));
    const item = liveInfo ? liveInfo : m;

    const isLive = item.event_status && (item.event_status.includes("'") || item.event_status === 'Live');
    const isFinished = item.event_status === 'Finished';
    
    // 🚀 Asegurar que dateKey venga del campo correcto de AllSportsAPI
    const matchDateKey = item.event_date || today; 

    let events = [];
    if (item.goalscorers && Array.isArray(item.goalscorers)) {
      item.goalscorers.forEach(g => {
        events.push({
          minute: (g.time || '??') + "'",
          player: g.home_scorer || g.away_scorer || 'GOL',
          isHome: !!g.home_scorer,
          type: 'Goal'
        });
      });
    }

    const scores = (item.event_final_result || '0 - 0').split(' - ');
    const eventTimeStr = item.event_time || '00:00';
    const timestamp = new Date(`${matchDateKey}T${eventTimeStr.length < 5 ? '0' + eventTimeStr : eventTimeStr}Z`).getTime();

    return {
      id: String(item.event_key),
      sport: 'Football',
      dateKey: String(matchDateKey), 
      dateRaw: item.event_date,
      timestamp: timestamp,
      league: {
        id: String(item.league_key),
        name: item.league_name || 'Liga Desconocida',
        country: item.country_name || 'Mundial',
        logo: item.league_logo
      },
      homeTeam: {
        name: item.event_home_team,
        logo: item.home_team_logo,
        score: parseInt(scores[0]) || 0
      },
      awayTeam: {
        name: item.event_away_team,
        logo: item.away_team_logo,
        score: parseInt(scores[1]) || 0
      },
      status: isLive ? 'En Vivo' : isFinished ? 'Finalizado' : item.event_status,
      time: isLive ? item.event_status : isFinished ? 'FT' : item.event_time,
      events: events,
      stats: { possession: { home: 50, away: 50 }, shots: { home: 0, away: 0 }, shotsOnTarget: { home: 0, away: 0 }, xG: { home: "0.00", away: "0.00" } },
      lineups: { home: [], away: [] }
    };
  });

  const finalPath = path.join(dataDir, 'matches.json');
  fs.writeFileSync(finalPath, JSON.stringify(matches, null, 2));
  
  const elapsed = ((Date.now() - start) / 1000).toFixed(2);
  console.log(`[💎] ${matches.length} partidos sincronizados en ${elapsed}s.`);
}

updateData();
setInterval(updateData, POLL_INTERVAL);
