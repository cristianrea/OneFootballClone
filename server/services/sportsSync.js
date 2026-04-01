const axios = require('axios');
const Match = require('../models/Match');
const Team = require('../models/Team');

/**
 * Función para sincronizar partidos desde una API externa
 * @param {string} date - Fecha para la cual queremos obtener los partidos
 */
const syncMatchesFromAPI = async (date) => {
  const API_KEY = process.env.ALLSPORTS_API_KEY;
  const API_URL = `https://api.allsports.com/v1/football/?met=Fixtures&APIkey=${API_KEY}&from=${date}&to=${date}`;

  try {
    // 1. Obtener datos de la API usando Axios
    const response = await axios.get(API_URL);

    // 2. Validar que la respuesta sea exitosa y contenga datos
    if (response.status !== 200 || !response.data || !response.data.result) {
      console.log('⚠️ No se encontraron resultados o la respuesta de la API falló');
      return;
    }

    const matchesData = response.data.result;

    // 3. Procesar los datos con un bucle for...of con await
    for (const match of matchesData) {
      try {
        // Buscamos o creamos los equipos primero para obtener sus IDs (simplificado)
        const homeTeam = await Team.findOneAndUpdate(
          { name: match.event_home_team },
          { name: match.event_home_team, sport: 'soccer', league: match.league_name },
          { upsert: true, new: true }
        );

        const awayTeam = await Team.findOneAndUpdate(
          { name: match.event_away_team },
          { name: match.event_away_team, sport: 'soccer', league: match.league_name },
          { upsert: true, new: true }
        );

        // 4. Usar findOneAndUpdate con upsert: true, new: true, runValidators: true
        const updatedMatch = await Match.findOneAndUpdate(
          { externalId: match.event_key }, // Identificador externo
          {
            homeTeam: homeTeam._id,
            awayTeam: awayTeam._id,
            date: new Date(`${match.event_date} ${match.event_time}`),
            status: match.event_status === 'Finished' ? 'finished' : 'upcoming',
            score: {
              home: parseInt(match.event_final_result.split(' - ')[0]) || 0,
              away: parseInt(match.event_final_result.split(' - ')[1]) || 0,
            },
            league: match.league_name,
            sport: 'soccer'
          },
          { 
            upsert: true,        // Crear si no existe
            new: true,           // Retornar el documento actualizado
            runValidators: true, // Validar contra el esquema antes de guardar
          }
        );

        console.log(`✅ Partido procesado: ${match.event_home_team} vs ${match.event_away_team}`);
      } catch (err) {
        console.error(`❌ Error al procesar un partido individual: ${err.message}`);
      }
    }

    console.log('🚀 Sincronización de partidos completada con éxito.');

  } catch (error) {
    console.error('❌ Error general de sincronización:', error.message);
  }
};

module.exports = { syncMatchesFromAPI };
