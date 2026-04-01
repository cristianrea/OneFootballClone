import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
  StatusBar,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
import { FlashList } from '@shopify/flash-list';
import { COLORS, SIZES, FONTS } from '../theme/theme';
import { sportsService } from '../services/dataService';
import Skeleton from '../components/Skeleton';

const { width } = Dimensions.get('window');

// Componente para los items de la línea de tiempo
const TimelineItem = ({ event, isLast }) => {
  const getIcon = () => {
    switch (event.type) {
      case 'goal': return <MaterialCommunityIcons name="soccer" size={18} color={COLORS.primary} />;
      case 'card': return <View style={[styles.cardIcon, { backgroundColor: event.detail.includes('Yellow') ? '#FFD700' : '#FF4B4B' }]} />;
      case 'substitution': return <MaterialCommunityIcons name="swap-horizontal" size={18} color={COLORS.info} />;
      case 'var': return <MaterialCommunityIcons name="television-classic" size={18} color={COLORS.warning} />;
      default: return <Ionicons name="information-circle" size={18} color={COLORS.textMuted} />;
    }
  };

  return (
    <View style={styles.timelineRow}>
      <View style={styles.timelineLeft}>
        <Text style={styles.timelineTime}>{event.minute}'</Text>
        <View style={styles.timelineLineContainer}>
          <View style={styles.timelineDot} />
          {!isLast && <View style={styles.timelineLine} />}
        </View>
      </View>
      <View style={styles.timelineContent}>
        <View style={styles.eventIconContainer}>{getIcon()}</View>
        <View style={styles.eventTextContainer}>
          <Text style={styles.eventTitle}>{event.player || 'Evento'}</Text>
          <Text style={styles.eventSub}>{event.detail || event.type}</Text>
        </View>
      </View>
    </View>
  );
};

export default function MatchDetailScreen({ route, navigation }) {
  const { matchId } = route.params;
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('RESUMEN');
  
  const headerOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadMatch();
  }, [matchId]);

  const loadMatch = async () => {
    setLoading(true);
    try {
      const data = await sportsService.getMatchById(matchId);
      setMatch(data);
      Animated.timing(headerOpacity, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }).start();
    } catch (error) {
      console.log('Error loading match detail:', error);
    } finally {
      setTimeout(() => setLoading(false), 1500); 
    }
  };

  const dynamicHeaderColor = useMemo(() => {
    if (!match || !match.homeTeam.mainColor) return '#1A1A1A';
    return match.homeTeam.mainColor;
  }, [match]);

  const renderSkeleton = () => (
    <View style={styles.skeletonContainer}>
      <Skeleton width={width - 40} height={180} borderRadius={16} style={{ marginBottom: 20 }} />
      <View style={styles.skeletonTabs}>
        <Skeleton width={100} height={40} borderRadius={20} />
        <Skeleton width={100} height={40} borderRadius={20} />
        <Skeleton width={100} height={40} borderRadius={20} />
      </View>
      {[1, 2, 3, 4].map(i => (
        <View key={i} style={styles.skeletonRow}>
          <Skeleton width={40} height={40} borderRadius={20} />
          <View style={{ marginLeft: 15 }}>
            <Skeleton width={200} height={15} borderRadius={4} style={{ marginBottom: 8 }} />
            <Skeleton width={120} height={10} borderRadius={4} />
          </View>
        </View>
      ))}
    </View>
  );

  if (loading) return (
    <View style={[styles.container, { paddingTop: 60 }]}>
      <StatusBar barStyle="light-content" />
      {renderSkeleton()}
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <Animated.View style={[styles.dynamicHeader, { backgroundColor: dynamicHeaderColor, opacity: headerOpacity }]}>
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.8)']}
          style={styles.headerGradient}
        >
          <View style={styles.navBar}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconCircle}>
              <Ionicons name="arrow-back" size={24} color="#FFF" />
            </TouchableOpacity>
            <View style={styles.navIcons}>
              <TouchableOpacity style={[styles.iconCircle, { marginRight: 12 }]}>
                <Ionicons name="share-social-outline" size={22} color="#FFF" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconCircle}>
                <Ionicons name="star-outline" size={22} color="#FFF" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.scoreSection}>
            <View style={styles.teamBox}>
              <Image source={{ uri: match.homeTeam.logo }} style={styles.teamLogo} />
              <Text style={styles.teamName} numberOfLines={1}>{match.homeTeam.name}</Text>
            </View>
            
            <View style={styles.scoreContainer}>
              <Text style={styles.scoreText}>{match.homeTeam.score} - {match.awayTeam.score}</Text>
              <View style={styles.statusBadge}>
                <Text style={styles.statusText}>{match.status}</Text>
              </View>
            </View>

            <View style={styles.teamBox}>
              <Image source={{ uri: match.awayTeam.logo }} style={styles.teamLogo} />
              <Text style={styles.teamName} numberOfLines={1}>{match.awayTeam.name}</Text>
            </View>
          </View>
        </LinearGradient>
      </Animated.View>

      <View style={styles.tabBar}>
        {['RESUMEN', 'ALINEACIONES', 'ESTADÍSTICAS'].map((tab) => (
          <TouchableOpacity
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={[styles.tabItem, activeTab === tab && styles.activeTabItem]}
          >
            <Text style={[styles.tabItemText, activeTab === tab && styles.activeTabItemText]}>
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={{ flex: 1 }}>
        {activeTab === 'RESUMEN' && (
          <FlashList
            data={match.events}
            renderItem={({ item, index }) => (
              <TimelineItem event={item} isLast={index === match.events.length - 1} />
            )}
            estimatedItemSize={70}
            contentContainerStyle={styles.listContent}
            ListHeaderComponent={() => (
              <Text style={styles.sectionHeader}>Sucesos del Partido</Text>
            )}
          />
        )}
        
        {activeTab === 'ALINEACIONES' && (
          <View style={styles.centeredContent}>
            <MaterialCommunityIcons name="soccer-field" size={80} color={COLORS.textMuted} />
            <Text style={styles.placeholderText}>Lineups Coming Soon</Text>
          </View>
        )}

        {activeTab === 'ESTADÍSTICAS' && (
          <View style={styles.centeredContent}>
            <FontAwesome5 name="chart-bar" size={60} color={COLORS.textMuted} />
            <Text style={styles.placeholderText}>Detailed Stats Feature</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  dynamicHeader: {
    height: 280,
    width: '100%',
  },
  headerGradient: {
    flex: 1,
    paddingTop: 50,
  },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    alignItems: 'center',
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  navIcons: {
    flexDirection: 'row',
  },
  scoreSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 30,
    marginTop: 30,
  },
  teamBox: {
    alignItems: 'center',
    flex: 1,
  },
  teamLogo: {
    width: 70,
    height: 70,
    resizeMode: 'contain',
    marginBottom: 10,
  },
  teamName: {
    color: '#FFF',
    ...FONTS.bold,
    fontSize: 14,
    textAlign: 'center',
  },
  scoreContainer: {
    alignItems: 'center',
    flex: 1,
  },
  scoreText: {
    fontSize: 42,
    color: '#FFF',
    ...FONTS.extraBold,
  },
  statusBadge: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 5,
  },
  statusText: {
    color: '#000',
    fontSize: 10,
    ...FONTS.bold,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 12,
  },
  activeTabItem: {
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  tabItemText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    ...FONTS.bold,
  },
  activeTabItemText: {
    color: COLORS.primary,
  },
  listContent: {
    padding: 20,
  },
  sectionHeader: {
    color: COLORS.text,
    ...FONTS.bold,
    fontSize: 16,
    marginBottom: 25,
  },
  timelineRow: {
    flexDirection: 'row',
    minHeight: 80,
  },
  timelineLeft: {
    width: 60,
    alignItems: 'center',
  },
  timelineTime: {
    color: COLORS.textMuted,
    fontSize: 12,
    ...FONTS.medium,
    marginBottom: 5,
  },
  timelineLineContainer: {
    flex: 1,
    alignItems: 'center',
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: COLORS.background,
  },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  timelineContent: {
    flex: 1,
    flexDirection: 'row',
    paddingLeft: 10,
    paddingBottom: 25,
  },
  eventIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  eventTextContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  eventTitle: {
    color: COLORS.text,
    ...FONTS.bold,
    fontSize: 14,
  },
  eventSub: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  cardIcon: {
    width: 10,
    height: 14,
    borderRadius: 2,
  },
  skeletonContainer: {
    padding: 20,
  },
  skeletonTabs: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
  },
  centeredContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 50,
  },
  placeholderText: {
    color: COLORS.textMuted,
    marginTop: 15,
    ...FONTS.medium,
  },
});
