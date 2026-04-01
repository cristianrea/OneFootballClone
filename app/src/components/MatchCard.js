import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';

const COLORS = {
  primary: '#000000',
  accent: '#FFD700',
  text: '#1A1A1A',
  muted: '#888888',
  border: '#EEEEEE',
  live: '#FF3B30'
};

export default function MatchCard({ match, onPress, isFavorite, onFavorite, favoriteTeams, onFavoriteTeam }) {
  const isLive = match.status === 'En Vivo';

  const TeamNameWithStar = ({ name, isHome }) => {
    const isTeamFav = favoriteTeams && favoriteTeams.includes(name);
    return (
      <View style={{flex: 1, flexDirection: 'row', alignItems: 'center'}}>
        <Text style={styles.teamName} numberOfLines={1}>{name}</Text>
        <TouchableOpacity onPress={() => onFavoriteTeam(name)} style={{marginLeft: 8, padding: 4}}>
           <Ionicons 
              name={isTeamFav ? "star" : "star-outline"} 
              size={12} 
              color={isTeamFav ? COLORS.accent : COLORS.muted + '44'} 
           />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.card}>
      <TouchableOpacity style={styles.cardContent} onPress={onPress}>
        <View style={styles.timeCol}>
          <Text style={[styles.timeText, isLive && {color: COLORS.live}]}>
            {isLive ? match.time : match.time}
          </Text>
          {isLive && <View style={styles.liveDot} />}
        </View>

        <View style={styles.mainContent}>
          <View style={styles.teamRow}>
            <Image source={{ uri: match.homeTeam.logo || 'https://i.imgur.com/vHq4c6t.png' }} style={styles.logo} />
            <TeamNameWithStar name={match.homeTeam.name} isHome={true} />
            <Text style={[styles.score, isLive && {color: COLORS.live}]}>{match.homeTeam.score}</Text>
          </View>

          <View style={styles.teamRow}>
            <Image source={{ uri: match.awayTeam.logo || 'https://i.imgur.com/vHq4c6t.png' }} style={styles.logo} />
            <TeamNameWithStar name={match.awayTeam.name} isHome={false} />
            <Text style={[styles.score, isLive && {color: COLORS.live}]}>{match.awayTeam.score}</Text>
          </View>
        </View>
      </TouchableOpacity>

      <TouchableOpacity style={styles.actionCol} onPress={onFavorite}>
         <Ionicons 
            name={isFavorite ? "star" : "star-outline"} 
            size={20} 
            color={isFavorite ? COLORS.accent : COLORS.muted} 
         />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  cardContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingLeft: 16,
  },
  timeCol: {
    width: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeText: {
    fontSize: 11,
    fontWeight: '900',
    color: COLORS.primary,
    textAlign: 'center'
  },
  liveDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.live,
    marginTop: 4
  },
  mainContent: {
    flex: 1,
    paddingLeft: 12,
  },
  teamRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 2,
  },
  logo: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
    marginRight: 10,
  },
  teamName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  score: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.primary,
    width: 20,
    textAlign: 'right'
  },
  actionCol: {
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  }
});
