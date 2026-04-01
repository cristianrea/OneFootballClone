const fs = require('fs');
const path = require('path');
const https = require('https');

// Leagues to extract (Football, Basketball, Baseball, Hockey)
const LEAGUES = [
  { name: 'Spanish La Liga', sport: 'Football', apiName: 'Spanish%20La%20Liga', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0f/LaLiga_logo_2023.svg/1200px-LaLiga_logo_2023.svg.png' },
  { name: 'NBA', sport: 'Basketball', apiName: 'NBA', logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/0/03/National_Basketball_Association_logo.svg/1200px-National_Basketball_Association_logo.svg.png' },
  { name: 'MLB', sport: 'Baseball', apiName: 'MLB', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Major_League_Baseball_logo.svg/1200px-Major_League_Baseball_logo.svg.png' },
  { name: 'NHL', sport: 'Hockey', apiName: 'NHL', logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/3/3a/05_NHL_Shield.svg/1200px-05_NHL_Shield.svg.png' }
];

// Helper to make GET requests without extra dependencies
function fetchJSON(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } 
        catch (e) { reject(e); }
      });
    }).on('error', reject);
  });
}

function randomScore(sport) {
  if (sport === 'Football') return Math.floor(Math.random() * 4);
  if (sport === 'Basketball') return Math.floor(Math.random() * 40) + 80;
  if (sport === 'Baseball') return Math.floor(Math.random() * 10);
  if (sport === 'Hockey') return Math.floor(Math.random() * 6);
  return 0;
}

function generateMatch(id, league, home, away, type) {
  const isLive = type === 'live';
  const isPast = type === 'past';
  const homeScore = isPast || isLive ? randomScore(league.sport) : 0;
  const awayScore = isPast || isLive ? randomScore(league.sport) : 0;

  return {
    id: `match_${id}`,
    sport: league.sport,
    league: {
      name: league.name,
      country: league.sport === 'Football' ? 'España' : 'USA',
      logo: league.logo,
      id: league.name.toLowerCase().replace(/\s+/g, '')
    },
    homeTeam: {
      name: home.strTeam,
      logo: home.strTeamBadge,
      jersey: home.strTeamJersey || '',
      score: homeScore,
    },
    awayTeam: {
      name: away.strTeam,
      logo: away.strTeamBadge,
      jersey: away.strTeamJersey || '',
      score: awayScore,
    },
    status: isLive ? 'En Vivo' : isPast ? 'Finalizado' : 'Próximamente',
    time: isLive ? `${Math.floor(Math.random() * 90)}'` : isPast ? 'FT' : 'Mañana 20:00',
    timestamp: isLive ? Date.now() : isPast ? Date.now() - 86400000 : Date.now() + 86400000,
    events: [],
    stats: {
      possession: { home: 50, away: 50 },
      shots: { home: Math.floor(Math.random() * 15), away: Math.floor(Math.random() * 15) }
    }
  };
}

async function extractSportsData() {
  console.log('🔄 Iniciando extracción de datos estilo SofaScore...');
  const allMatches = [];
  let matchCounter = 1;

  for (const league of LEAGUES) {
    console.log(`📡 Consultando TheSportsDB para: ${league.name}...`);
    try {
      const url = `https://www.thesportsdb.com/api/v1/json/3/search_all_teams.php?l=${league.apiName}`;
      const data = await fetchJSON(url);
      
      if (data.teams && data.teams.length >= 4) {
        // Tomamos los primeros 6 equipos con sus escudos reales HD
        const teams = data.teams.slice(0, 6);

        console.log(`✅ ${teams.length} equipos extraídos de ${league.name} con logos HD!`);

        // Generamos un partido PASADO
        allMatches.push(generateMatch(matchCounter++, league, teams[0], teams[1], 'past'));
        
        // Generamos un partido EN VIVO (LIVE)
        allMatches.push(generateMatch(matchCounter++, league, teams[2], teams[3], 'live'));
        
        // Generamos un partido FUTURO
        allMatches.push(generateMatch(matchCounter++, league, teams[4], teams[5], 'future'));

      }
    } catch (error) {
      console.error(`❌ Error extrayendo ${league.name}:`, error.message);
    }
  }

  // Guardamos los datos en el backend
  const matchesPath = path.join(__dirname, 'data', 'matches.json');
  fs.writeFileSync(matchesPath, JSON.stringify(allMatches, null, 2));

  console.log('✅ ¡Extracción completada con éxito!');
  console.log(`💾 Se han guardado ${allMatches.length} partidos con imágenes HD en: ${matchesPath}`);
}

extractSportsData();
