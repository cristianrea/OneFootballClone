import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Dimensions,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { sportsService, authService } from '../services/dataService';
import MatchCard from '../components/MatchCard';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');
const isDesktop = width > 768;

const COLORS = {
  primary: '#000000',
  accent: '#FFD700',
  bg: '#FFFFFF',
  secondaryBg: '#F4F4F4',
  border: '#EEEEEE',
  text: '#1A1A1A',
  muted: '#888888',
  live: '#FF3B30'
};

const fmtDateKey = (d) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const TOP_LEAGUES = [
  'Champions League', 'Europa League', 'Copa America', 'Euro', 'World Cup',
  'Premier League', 'LaLiga', 'Serie A', 'Bundesliga', 'Ligue 1',
  'Liga MX', 'Copa Libertadores', 'Copa Sudamericana', 'MLS', 
  'Eredivisie', 'Primera Division', 'Brasileirão'
];

const getLeagueRank = (leagueName) => {
  const index = TOP_LEAGUES.findIndex(l => leagueName.includes(l));
  return index !== -1 ? index : 999;
};

export default function HomeScreen({ navigation }) {
  const [leagues, setLeagues] = useState([]);
  const [allMatchesCache, setAllMatchesCache] = useState([]);
  const [newsList, setNewsList] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [favoriteLeagues, setFavoriteLeagues] = useState([]);
  const [favoriteTeams, setFavoriteTeams] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  // 🚀 El Tab activo ahora es la FECHA real 'YYYY-MM-DD' o 'LIVE'
  const [activeTab, setActiveTab] = useState(fmtDateKey(new Date())); 
  const [activeSport, setActiveSport] = useState('Football');
  const [selectedMatch, setSelectedMatch] = useState(null);
  const [detailTab, setDetailTab] = useState('Overview');
  const [initialLoading, setInitialLoading] = useState(true);
  const intervalRef = useRef(null);
  const { isAuthenticated, loginAsGuest } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      loginAsGuest().catch(e => console.log("Guest login error", e));
    }
  }, [isAuthenticated]);

  useFocusEffect(
    useCallback(() => {
      loadData();
      intervalRef.current = setInterval(() => loadData(true), 15000); // 15s instead of 5s
      return () => intervalRef.current && clearInterval(intervalRef.current);
    }, [activeSport]) // Removed activeTab from here
  );

  const loadData = async (isPolling = false) => {
    if (!isPolling && leagues.length === 0) setInitialLoading(true);
    try {
      const [matches, fetchedNews, userData] = await Promise.all([
        sportsService.getMatches(),
        sportsService.getNews(),
        authService.getProfile().catch(() => null)
      ]);
      if (userData) {
        if (userData.favorites) setFavorites(userData.favorites);
        if (userData.favoriteLeagues) setFavoriteLeagues(userData.favoriteLeagues);
        if (userData.favoriteTeams) setFavoriteTeams(userData.favoriteTeams);
      }
      setAllMatchesCache(matches);
      setNewsList(fetchedNews || []);
      processMatches(matches, userData?.favorites || favorites, userData?.favoriteLeagues || favoriteLeagues, userData?.favoriteTeams || favoriteTeams);
      setErrorMsg('');
    } catch (error) {
      if (!isPolling) setErrorMsg('Error de conexión.');
    } finally {
      setInitialLoading(false);
    }
  };

  const toggleFavorite = async (matchId) => {
    // 🚀 Optimistic Update
    const isRemove = favorites.includes(matchId);
    let newFavs;
    if (isRemove) {
        newFavs = favorites.filter(id => id !== matchId);
    } else {
        newFavs = [...favorites, matchId];
    }
    setFavorites(newFavs);
    processMatches(allMatchesCache, newFavs, favoriteLeagues, favoriteTeams);

    try {
      const resp = await sportsService.toggleFavorite(matchId);
      if (resp && resp.favorites) {
        setFavorites(resp.favorites);
        processMatches(allMatchesCache, resp.favorites, favoriteLeagues, favoriteTeams);
      }
    } catch (e) {
      console.log("Error toggling favorite", e);
      // Fallback if fails
      setFavorites(favorites);
      processMatches(allMatchesCache, favorites, favoriteLeagues, favoriteTeams);
    }
  };

  const toggleFavoriteLeague = async (leagueId) => {
    // 🚀 Optimistic Update
    const isRemove = favoriteLeagues.includes(leagueId);
    let newFavLeagues;
    if (isRemove) {
        newFavLeagues = favoriteLeagues.filter(id => id !== leagueId);
    } else {
        newFavLeagues = [...favoriteLeagues, leagueId];
    }
    setFavoriteLeagues(newFavLeagues);
    processMatches(allMatchesCache, favorites, newFavLeagues, favoriteTeams);

    try {
      const resp = await sportsService.toggleFavoriteLeague(leagueId);
      if (resp && resp.favoriteLeagues) {
        setFavoriteLeagues(resp.favoriteLeagues);
        processMatches(allMatchesCache, favorites, resp.favoriteLeagues, favoriteTeams);
      }
    } catch (e) {
      console.log("Error toggling league favorite", e);
      setFavoriteLeagues(favoriteLeagues);
      processMatches(allMatchesCache, favorites, favoriteLeagues, favoriteTeams);
    }
  };

  const toggleFavoriteTeam = async (teamName) => {
    // 🚀 Optimistic Update
    const isRemove = favoriteTeams.includes(teamName);
    let newFavTeams;
    if (isRemove) {
        newFavTeams = favoriteTeams.filter(t => t !== teamName);
    } else {
        newFavTeams = [...favoriteTeams, teamName];
    }
    setFavoriteTeams(newFavTeams);
    processMatches(allMatchesCache, favorites, favoriteLeagues, newFavTeams);

    try {
      const resp = await sportsService.toggleFavoriteTeam(teamName);
      if (resp && resp.favoriteTeams) {
        setFavoriteTeams(resp.favoriteTeams);
        processMatches(allMatchesCache, favorites, favoriteLeagues, resp.favoriteTeams);
      }
    } catch (e) {
      console.log("Error toggling team favorite", e);
      setFavoriteTeams(favoriteTeams);
      processMatches(allMatchesCache, favorites, favoriteLeagues, favoriteTeams);
    }
  };

  const processMatches = (matches, currentFavs = favorites, currentFavLeagues = favoriteLeagues, currentFavTeams = favoriteTeams) => {
    // 🚀 Performance: Filter by Sport and Date first to avoid mapping thousands of unused objects
    let preFiltered = matches.filter(m => {
       const mSport = m.sport || 'Football';
       if (mSport !== activeSport && activeSport !== 'Football') return false;
       
       if (activeTab === 'LIVE') {
         return m.status === 'En Vivo';
       } else {
         return (m.dateRaw || m.dateKey) === activeTab;
       }
    });

    const localMatches = preFiltered.map(m => {
      const isUnscheduled = !m.time || m.time === '00:00' || m.time === '';
      const d = m.timestamp ? new Date(m.timestamp) : new Date((m.dateRaw || m.dateKey) + 'T00:00:00Z');
      
      const localDateKey = m.dateRaw || m.dateKey;
      const localTime = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
      
      let displayTime;
      if (m.status === 'En Vivo') {
        displayTime = m.time;
      } else if (m.status === 'Finalizado' || m.time === 'FT') {
        displayTime = 'FT';
      } else if (isUnscheduled) {
        displayTime = '--:--';
      } else {
        displayTime = localTime;
      }

      const isTeamFav = currentFavTeams.includes(m.homeTeam.name) || currentFavTeams.includes(m.awayTeam.name);
      const isLeagueFav = currentFavLeagues.includes(m.league?.id);
      const finalIsFav = currentFavs.includes(m.id) || isTeamFav || isLeagueFav;

      return { ...m, localDateKey, time: displayTime, isFav: finalIsFav };
    });

    const filteredMatches = localMatches; 

    // 🌟 Separar Favoritos
    const favoriteMatches = filteredMatches.filter(m => m.isFav);
    const regularMatches = filteredMatches.filter(m => !m.isFav);

    const grouped = regularMatches.reduce((acc, match) => {
      const leagueId = match.league.id;
      if (!acc[leagueId]) {
        acc[leagueId] = { id: leagueId, name: match.league.name, country: match.league.country, logo: match.league.logo, matches: [] };
      }
      acc[leagueId].matches.push(match);
      return acc;
    }, {});
    
    const leaguesArray = Object.values(grouped).sort((a,b) => {
      const isFavA = currentFavLeagues.includes(a.id);
      const isFavB = currentFavLeagues.includes(b.id);
      
      if (isFavA && !isFavB) return -1;
      if (!isFavA && isFavB) return 1;

      const rankA = getLeagueRank(a.name);
      const rankB = getLeagueRank(b.name);
      if (rankA !== rankB) return rankA - rankB;
      return a.name.localeCompare(b.name);
    });

    // Añadir grupo de favoritos arriba siempre (para evitar que desaparezca)
    const finalArray = [{ id: 'favs', name: 'FAVORITOS', logo: 'star', matches: favoriteMatches, isFavSection: true }, ...leaguesArray];

    setLeagues(finalArray);
    
    if (selectedMatch) {
      const updatedMatch = localMatches.find(m => m.id === selectedMatch.id);
      if (updatedMatch) setSelectedMatch(updatedMatch);
    } else if (isDesktop && finalArray.length > 0) {
      setSelectedMatch(finalArray[0].matches[0]);
    }
  };

  useEffect(() => {
    if (allMatchesCache.length > 0) processMatches(allMatchesCache);
  }, [activeTab, activeSport, favorites, favoriteLeagues, favoriteTeams]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const getDatesMenu = () => {
    const today = new Date();
    const todayKey = fmtDateKey(today);
    let menu = [];
    for (let i = -7; i <= 7; i++) {
        const d = new Date(today); d.setDate(d.getDate() + i);
        const dayKey = fmtDateKey(d);
        const dayName = i === -1 ? 'AYER' : i === 0 ? 'HOY' : i === 1 ? 'MAÑANA' : 
                        d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' }).replace('.', '').toUpperCase();
        menu.push({ label: dayName, key: dayKey });
    }
    menu.push({ label: 'EN VIVO', key: 'LIVE' });
    return menu;
  };

  const PitchPlayer = ({ data, color, isAway }) => (
    <View style={[styles.playerObj, { left: `${data.x}%`, top: isAway ? `${100 - data.y}%` : `${data.y}%`, backgroundColor: color }]}>
      <Text style={styles.playerNum}>{data.number}</Text>
      <View style={styles.playerNameLabel}><Text style={styles.playerNameText}>{data.name.split(' ').pop()}</Text></View>
    </View>
  );

  const RightPanel = () => {
    if (!selectedMatch) return <View style={styles.rightPane}><ActivityIndicator color={COLORS.accent} /></View>;
    const stats = selectedMatch.stats;
    
    return (
      <View style={styles.rightPane}>
        <View style={styles.oneHeader}>
           <Text style={styles.oneLeagueBreadcrumb}>{selectedMatch.league.country} - {selectedMatch.league.name}</Text>
           <View style={styles.oneScoreRow}>
              <View style={styles.oneTeamCol}>
                 <Image source={{ uri: selectedMatch.homeTeam.logo }} style={styles.oneTeamLogoLarge} />
                 <Text style={styles.oneTeamNameLarge}>{selectedMatch.homeTeam.name}</Text>
              </View>
              <View style={styles.oneCenterCol}>
                 <Text style={styles.oneScoreLarge}>{selectedMatch.homeTeam.score} - {selectedMatch.awayTeam.score}</Text>
                 <View style={[styles.oneStatusPill, selectedMatch.status === 'En Vivo' && {backgroundColor: COLORS.live}]}>
                    <Text style={styles.oneStatusText}>{selectedMatch.status === 'En Vivo' ? selectedMatch.time : selectedMatch.status}</Text>
                 </View>
              </View>
              <View style={styles.oneTeamCol}>
                 <Image source={{ uri: selectedMatch.awayTeam.logo }} style={styles.oneTeamLogoLarge} />
                 <Text style={styles.oneTeamNameLarge}>{selectedMatch.awayTeam.name}</Text>
              </View>
           </View>
           <View style={styles.oneSubTabs}>
              {['Overview', 'Lineups'].map(t => (
                <TouchableOpacity key={t} onPress={() => setDetailTab(t)} style={[styles.oneSubTab, detailTab === t && styles.oneSubTabActive]}>
                  <Text style={[styles.oneSubTabText, detailTab === t && {color: COLORS.primary}]}>{t}</Text>
                </TouchableOpacity>
              ))}
           </View>
        </View>

        <ScrollView style={styles.detailScroll} showsVerticalScrollIndicator={false}>
          {detailTab === 'Overview' && (
            <View style={{padding: 16}}>
              {selectedMatch.events && selectedMatch.events.length > 0 && (
                 <View style={styles.tickerCard}>
                    <Text style={styles.sectionTitle}>KEY MOMENTS</Text>
                    {selectedMatch.events.map((ev, i) => (
                      <View key={i} style={styles.tickerRow}>
                         <Text style={styles.tickerTime}>{ev.minute}</Text>
                         <Ionicons name="football" size={16} color={COLORS.accent} style={{marginHorizontal: 12}} />
                         <View style={{flex: 1}}>
                            <Text style={styles.tickerPlayer}>{ev.player}</Text>
                            <Text style={styles.tickerType}>{ev.type} for {ev.isHome ? selectedMatch.homeTeam.name : selectedMatch.awayTeam.name}</Text>
                         </View>
                      </View>
                    ))}
                 </View>
              )}
              <View style={styles.statsCardOne}>
                  <Text style={styles.sectionTitle}>MATCH INFO</Text>
                  <Text style={styles.tickerType}>Check back for detailed statistics as the game progresses.</Text>
              </View>
            </View>
          )}

          {detailTab === 'Lineups' && (
            <View style={{padding: 16}}>
               <Text style={styles.sectionTitle}>LINEUPS UNAVAILABLE</Text>
               <Text style={styles.tickerType}>Starting lineups will be visible close to kick-off.</Text>
            </View>
          )}
        </ScrollView>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.appBar}>
         <Text style={styles.logoOne}>OneFootball<Text style={{color: COLORS.accent}}>+</Text></Text>
         <View style={styles.appIcons}>
            <Ionicons name="search" size={22} color={COLORS.primary} />
            <Ionicons name="notifications-outline" size={22} color={COLORS.primary} style={{marginLeft: 20}} />
         </View>
      </View>

      <View style={styles.body}>
        <View style={[styles.leftView, !isDesktop && {width: '100%', maxWidth: '100%'}]}>
          <View style={styles.dateSelector}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingHorizontal: 16, gap: 20}}>
              {getDatesMenu().map(t => (
                <TouchableOpacity key={t.key} onPress={() => setActiveTab(t.key)} style={[styles.dateTab, activeTab === t.key && styles.dateTabActive]}>
                  <Text style={[styles.dateTabText, activeTab === t.key && {color: COLORS.primary, fontWeight: '800'}]}>{t.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh}/>}>
            {initialLoading && leagues.length === 0 ? (
               <View style={styles.loadingOne}><ActivityIndicator color={COLORS.accent} size="large" /></View>
            ) : (
              <>
                {leagues.map(l => (
                  <View key={l.id} style={styles.leagueBlock}>
                    <View style={[styles.leagueTitleRow, (l.isFavSection || favoriteLeagues.includes(l.id)) && {backgroundColor: COLORS.accent + '15'}]}>
                      {l.isFavSection ? (
                        <Ionicons name="star" size={14} color={COLORS.accent} style={{marginRight: 8}} />
                      ) : (
                        <Image source={{ uri: l.logo }} style={styles.leagueLogoTiny} />
                      )}
                      <Text style={[styles.leagueNameOne, l.isFavSection ? {color: COLORS.accent, fontWeight: '900'} : {color: COLORS.primary}]}>{l.name}</Text>
                      
                      {!l.isFavSection && (
                        <TouchableOpacity onPress={() => toggleFavoriteLeague(l.id)} style={{marginLeft: 'auto'}}>
                          <Ionicons 
                            name={favoriteLeagues.includes(l.id) ? "star" : "star-outline"} 
                            size={16} 
                            color={favoriteLeagues.includes(l.id) ? COLORS.accent : COLORS.muted} 
                          />
                        </TouchableOpacity>
                      )}
                    </View>
                    {l.matches.length > 0 ? (
                      l.matches.map(m => (
                        <MatchCard 
                          key={m.id} 
                          match={m} 
                          isFavorite={m.isFav}
                          favoriteTeams={favoriteTeams}
                          onFavorite={() => toggleFavorite(m.id)}
                          onFavoriteTeam={(teamName) => toggleFavoriteTeam(teamName)}
                          onPress={() => isDesktop ? setSelectedMatch(m) : navigation.navigate('MatchDetail', {matchId: m.id})} 
                        />
                      ))
                    ) : (
                      l.isFavSection && (
                        <View style={styles.emptyOne}>
                          <Text style={{color: COLORS.muted}}>No hay partidos favoritos en esta fecha.</Text>
                        </View>
                      )
                    )}
                  </View>
                ))}
                {!initialLoading && leagues.length === 0 && <View style={styles.emptyOne}><Text style={{color: COLORS.muted}}>No match records found for this date.</Text></View>}
              </>
            )}
            {newsList.length > 0 && (
               <View style={styles.newsStrip}>
                  <Text style={styles.sectionTitle}>LATEST NEWS</Text>
                  {newsList.slice(0, 5).map((n, i) => (
                    <TouchableOpacity key={i} style={styles.newsBox}>
                       <Image source={{uri: n.image}} style={styles.newsImgOne} />
                       <View style={styles.newsInfoOne}>
                          <Text style={styles.newsTagOne}>{n.leagueName || 'TOP NEWS'}</Text>
                          <Text style={styles.newsTitleOne}>{n.title}</Text>
                       </View>
                    </TouchableOpacity>
                  ))}
               </View>
            )}
          </ScrollView>
        </View>
        {isDesktop && <RightPanel />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  appBar: { height: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  logoOne: { fontSize: 22, fontWeight: '900', letterSpacing: -1 },
  appIcons: { flexDirection: 'row', alignItems: 'center' },
  body: { flex: 1, flexDirection: 'row', maxWidth: 1300, alignSelf: 'center', width: '100%' },
  leftView: { flex: 1.2, borderRightWidth: 1, borderRightColor: COLORS.border },
  dateSelector: { height: 50, borderBottomWidth: 1, borderBottomColor: COLORS.border, backgroundColor: '#FFF' },
  dateTab: { justifyContent: 'center', height: '100%', borderBottomWidth: 3, borderBottomColor: 'transparent' },
  dateTabActive: { borderBottomColor: COLORS.accent },
  dateTabText: { fontSize: 13, color: COLORS.muted, fontWeight: '800' },
  leagueBlock: { marginBottom: 1 },
  leagueTitleRow: { flexDirection: 'row', alignItems: 'center', padding: 12, backgroundColor: COLORS.secondaryBg },
  leagueLogoTiny: { width: 18, height: 18, marginRight: 10, borderRadius: 9 },
  leagueNameOne: { fontSize: 12, fontWeight: '900', color: COLORS.muted, letterSpacing: 0.5 },
  rightPane: { flex: 2, backgroundColor: '#FAFAFA' },
  oneHeader: { backgroundColor: '#FFF', padding: 24, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  oneLeagueBreadcrumb: { fontSize: 11, color: COLORS.muted, fontWeight: '900', textAlign: 'center', marginBottom: 20 },
  oneScoreRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  oneTeamCol: { alignItems: 'center', width: 120 },
  oneTeamLogoLarge: { width: 64, height: 64, resizeMode: 'contain', marginBottom: 10 },
  oneTeamNameLarge: { fontSize: 16, fontWeight: '900', textAlign: 'center' },
  oneCenterCol: { alignItems: 'center', paddingHorizontal: 30 },
  oneScoreLarge: { fontSize: 48, fontWeight: '900', color: COLORS.primary, letterSpacing: 2 },
  oneStatusPill: { marginTop: 10, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 4, backgroundColor: COLORS.primary },
  oneStatusText: { color: '#FFF', fontSize: 11, fontWeight: '900' },
  oneSubTabs: { flexDirection: 'row', justifyContent: 'center', marginTop: 30, gap: 20 },
  oneSubTab: { paddingBottom: 8, borderBottomWidth: 3, borderBottomColor: 'transparent' },
  oneSubTabActive: { borderBottomColor: COLORS.accent },
  oneSubTabText: { fontWeight: '900', fontSize: 13, color: COLORS.muted, letterSpacing: 0.5 },
  tickerCard: { backgroundColor: '#FFF', borderRadius: 8, padding: 16, marginBottom: 16, borderWeight: 1, borderColor: COLORS.border },
  sectionTitle: { fontSize: 12, fontWeight: '900', color: COLORS.muted, marginBottom: 16, letterSpacing: 1 },
  tickerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  tickerTime: { fontSize: 12, fontWeight: 'bold', color: COLORS.muted, width: 35 },
  tickerPlayer: { fontSize: 14, fontWeight: '900' },
  tickerType: { fontSize: 12, color: COLORS.muted, fontWeight: '500' },
  statsCardOne: { backgroundColor: '#FFF', borderRadius: 8, padding: 16, marginBottom: 16 },
  newsStrip: { padding: 16 },
  newsBox: { backgroundColor: '#FFF', borderRadius: 12, marginBottom: 24, overflow: 'hidden', borderBottomWidth: 1, borderBottomColor: COLORS.border },
  newsImgOne: { width: '100%', height: 220, resizeMode: 'cover' },
  newsInfoOne: { padding: 16 },
  newsTagOne: { color: COLORS.accent, fontSize: 11, fontWeight: '900', marginBottom: 6 },
  newsTitleOne: { fontSize: 20, fontWeight: '900', lineHeight: 26 },
  loadingOne: { padding: 100, alignItems: 'center' },
  emptyOne: { padding: 80, alignItems: 'center' },
});
