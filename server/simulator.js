const fs = require('fs');
const path = require('path');

const matchesPath = path.join(__dirname, 'data', 'matches.json');

function simulate() {
  try {
    if (!fs.existsSync(matchesPath)) return;
    
    const data = fs.readFileSync(matchesPath, 'utf8');
    let matches = JSON.parse(data);
    let changed = false;

    matches = matches.map(match => {
      // Solo simulamos los partidos "En Vivo"
      if (match.status === 'En Vivo') {
        changed = true;
        
        // 1. Aumentar el tiempo (ej: 41' -> 42')
        let timeInt = parseInt(match.time.replace("'", ""));
        if (!isNaN(timeInt)) {
          if (timeInt < 90) {
            match.time = `${timeInt + 1}'`;
          } else {
            match.status = 'Finalizado';
            match.time = 'FT';
          }
        }

        // 2. Chance aleatoria de gol (1%)
        if (Math.random() < 0.03) {
          const isHome = Math.random() > 0.5;
          if (isHome) match.homeTeam.score += 1;
          else match.awayTeam.score += 1;
          
          console.log(`⚽ ¡GOL en ${match.league.name}! ${match.homeTeam.name} ${match.homeTeam.score} - ${match.awayTeam.score} ${match.awayTeam.name}`);
        }
      }
      return match;
    });

    if (changed) {
      fs.writeFileSync(matchesPath, JSON.stringify(matches, null, 2));
    }
  } catch (error) {
    console.error('Error in simulator:', error.message);
  }
}

// Correr el simulador cada 10 segundos
console.log('⚡ Simulador de partidos en vivo activado (Cada 10s)...');
setInterval(simulate, 10000);
