const fs = require('fs');
const path = require('path');
const https = require('https');

const POLL_INTERVAL = 60000; // 1 minuto (ya que procesamos mucho más)
const dataDir = path.join(__dirname, 'data');

function fetchGivenUrl(url) {
  return new Promise((resolve) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } 
        catch (e) { resolve(null); }
      });
    }).on('error', () => resolve(null));
  });
}

const FOOTBALL_LEAGUES = [
  { espn: 'mex.1', id: 'ligamx', name: 'Liga MX', country: 'México', logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/3/36/Liga_MX_logo.svg/120px-Liga_MX_logo.svg.png' },
  { espn: 'eng.1', id: 'premierleague', name: 'Premier League', country: 'Inglaterra', logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/f/f2/Premier_League_Logo.svg/120px-Premier_League_Logo.svg.png' },
  { espn: 'esp.1', id: 'laliga', name: 'LaLiga Española', country: 'España', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/LaLiga_logo_2023.svg/120px-LaLiga_logo_2023.svg.png' },
  { espn: 'fra.1', id: 'ligue1', name: 'Ligue 1', country: 'Francia', logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/c/cd/Ligue_1_Uber_Eats_logo.svg/120px-Ligue_1_Uber_Eats_logo.svg.png' },
  { espn: 'ger.1', id: 'bundesliga', name: 'Bundesliga', country: 'Alemania', logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/d/df/Bundesliga_logo_%282017%29.svg/120px-Bundesliga_logo_%282017%29.svg.png' },
  { espn: 'por.1', id: 'primeiraliga', name: 'Liga Portugal', country: 'Portugal', logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/4/4c/Liga_Portugal_logo.svg/120px-Liga_Portugal_logo.svg.png' },
  { espn: 'arg.1', id: 'ligaargentina', name: 'Liga Profesional', country: 'Argentina', logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/8/87/AFA_logo.svg/120px-AFA_logo.svg.png' },
  { espn: 'per.1', id: 'ligaperu', name: 'Liga 1 Perú', country: 'Perú', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Logo_de_la_Liga_1_de_Per%C3%BA.svg/120px-Logo_de_la_Liga_1_de_Per%C3%BA.svg.png' },
  { espn: 'bra.1', id: 'brasileirao', name: 'Brasileirão', country: 'Brasil', logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/4/42/Campeonato_Brasileiro_S%C3%A9rie_A_logo.png/120px-Campeonato_Brasileiro_S%C3%A9rie_A_logo.png' },
  { espn: 'ksa.1', id: 'saudi', name: 'Saudi Pro League', country: 'Arabia Saudita', logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/3/30/Saudi_Professional_League_logo.svg/120px-Saudi_Professional_League_logo.svg.png' },
  { espn: 'usa.1', id: 'mls', name: 'MLS', country: 'USA', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/76/MLS_crest_logo_RGB_gradient.svg/120px-MLS_crest_logo_RGB_gradient.svg.png' }
];

function fmtDate(d) {
  return d.getFullYear() + String(d.getMonth()+1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
}

async function liveScrapeLoop() {
  console.log('\n[🌍 HISTORY ENGINE] Procesando calendario masivo (Histórico + Futuro)...');
  const start = Date.now();
  
  const today = new Date();
  let searchDates = [];
  
  // Vamos a bajar los últimos 7 días y los próximos 7 días para tener una historia real.
  for (let i = -7; i <= 7; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    const dayName = i === -1 ? 'AYER' : i === 0 ? 'HOY' : i === 1 ? 'MAÑANA' : 
                    d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' }).toUpperCase();
    searchDates.push({ type: dayName, dateVal: fmtDate(d), offset: i });
  }

  let fetchPromises = [];
  
  for (const league of FOOTBALL_LEAGUES) {
    for (const dInfo of searchDates) {
      const url = `https://site.api.espn.com/apis/site/v2/sports/soccer/${league.espn}/scoreboard?dates=${dInfo.dateVal}`;
      fetchPromises.push(
        fetchGivenUrl(url).then(scoreboard => {
          let batch = [];
           if (scoreboard && scoreboard.events) {
            for (const event of scoreboard.events) {
              const matchStatus = event.status.type.state;
              const home = event.competitions[0].competitors.find(c => c.homeAway === 'home');
              const away = event.competitions[0].competitors.find(c => c.homeAway === 'away');
              if(!home || !away) continue;

              const isLive = matchStatus === 'in';
              const homeScore = parseInt(home.score||'0');
              const awayScore = parseInt(away.score||'0');

              let matchEvents = [];
              if (event.competitions[0].details) {
                for (let details of event.competitions[0].details) {
                  if (details.type.text === 'Goal' || details.type.text === 'Penalty' || details.type.text === 'Own Goal') {
                    const isHomeM = details.team.id === home.team.id;
                    const player = details.participants && details.participants[0] && details.participants[0].athlete ? 
                                    details.participants[0].athlete.shortName || details.participants[0].athlete.displayName : 'Unknown';
                    matchEvents.push({ minute: details.clock.displayValue, player, isHome: isHomeM, type: details.type.text });
                  }
                }
              }

              batch.push({
                id: event.id + dInfo.dateVal,
                sport: 'Football',
                calendarDay: dInfo.type, 
                dateRaw: dInfo.dateVal,
                league: { id: league.id, name: league.name, country: league.country, logo: league.logo },
                homeTeam: { name: home.team.shortDisplayName || home.team.name, logo: home.team.logo, score: homeScore },
                awayTeam: { name: away.team.shortDisplayName || away.team.name, logo: away.team.logo, score: awayScore },
                status: isLive ? 'En Vivo' : matchStatus === 'post' ? 'Finalizado' : 'Próximamente',
                time: isLive ? `${event.status.displayClock}'` : matchStatus === 'post' ? 'FT' : new Date(event.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
                events: matchEvents,
                stats: {
                  possession: { home: 50, away: 50 },
                  shots: { home: homeScore*2+2, away: awayScore*2+2 },
                  shotsOnTarget: { home: homeScore, away: awayScore },
                  xG: { home: (homeScore * 0.8 + 0.1).toFixed(2), away: (awayScore * 0.8 + 0.1).toFixed(2) }
                }
              });
            }
          }
          return batch;
        })
      );
    }
  }

  const results = await Promise.all(fetchPromises);
  const allMatches = results.flat();

  if (allMatches.length > 0) {
    const finalPath = path.join(dataDir, 'matches.json');
    const tempPath = finalPath + '.tmp';
    fs.writeFileSync(tempPath, JSON.stringify(allMatches, null, 2));
    fs.renameSync(tempPath, finalPath);
    const elapsed = ((Date.now() - start) / 1000).toFixed(2);
    console.log(`[🌍 HISTORY ENGINE] ${allMatches.length} partidos totales procesados en ${elapsed}s de las últimas 2 semanas.`);
  }
}

liveScrapeLoop(); 
setInterval(liveScrapeLoop, POLL_INTERVAL);
