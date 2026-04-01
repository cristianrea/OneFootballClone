import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, RefreshControl, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { sportsService, authService } from '../services/dataService';
import { COLORS, SIZES, FONTS } from '../theme/theme';

const LIGHT_COLORS = {
  background: '#FFFFFF',
  backgroundSecondary: '#F8FAFC',
  card: '#FFFFFF',
  text: '#1E293B',
  textMuted: '#64748B',
  border: '#E2E8F0',
  accent: '#FFD700',
};

export default function LeaguesScreen() {
  const [leagues, setLeagues] = useState([]);
  const [favoriteLeagueIds, setFavoriteLeagueIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadLeagues = async () => {
    try {
      setError('');
      setLoading(true);

      const [matches, profile] = await Promise.all([
        sportsService.getMatches(),
        authService.getProfile().catch(() => null),
      ]);

      const leagueMap = {};

      (matches || []).forEach((m) => {
        if (m.league && m.league.id) {
          const leagueId = String(m.league.id);
          if (!leagueMap[leagueId]) {
            leagueMap[leagueId] = {
              id: leagueId,
              name: m.league.name || 'Liga desconocida',
              country: m.league.country || 'N/A',
              logo: m.league.logo || null,
            };
          }
        }
      });

      const leagueList = Object.values(leagueMap).sort((a, b) => a.name.localeCompare(b.name));
      setLeagues(leagueList);

      setFavoriteLeagueIds(profile?.favoriteLeagues || []);
    } catch (e) {
      console.log('Errores carga ligas:', e);
      setError('No se pudieron cargar las ligas. Intenta de nuevo.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadLeagues();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadLeagues();
  };

  const onToggleFavoriteLeague = async (leagueId) => {
    const currentlyFav = favoriteLeagueIds.includes(leagueId);
    const optimistic = currentlyFav
      ? favoriteLeagueIds.filter((id) => id !== leagueId)
      : [...favoriteLeagueIds, leagueId];

    setFavoriteLeagueIds(optimistic);

    try {
      const response = await sportsService.toggleFavoriteLeague(leagueId);
      if (response?.favoriteLeagues) {
        setFavoriteLeagueIds(response.favoriteLeagues);
      } else {
        // Si el backend no lo devuelve, mantén la versión optimista
        setFavoriteLeagueIds(optimistic);
      }
    } catch (e) {
      console.log('Error al alternar liga favorita', e);
      setFavoriteLeagueIds(favoriteLeagueIds); // revertir
      Alert.alert('Error', 'No se pudo actualizar la liga favorita.');
    }
  };

  const favoriteLeagues = leagues.filter((league) => favoriteLeagueIds.includes(league.id));
  const otherLeagues = leagues.filter((league) => !favoriteLeagueIds.includes(league.id));

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator color={LIGHT_COLORS.accent} size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Ligas</Text>
        <Text style={styles.headerSubtitle}>{favoriteLeagues.length} ligas favoritas</Text>
      </View>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={LIGHT_COLORS.accent} />}
        showsVerticalScrollIndicator={false}
      >
        {error ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>FAVORITOS</Text>
          {favoriteLeagues.length === 0 ? (
            <Text style={styles.emptyText}>Aún no tienes ligas favoritas. Toca la estrella dorada para agregar.</Text>
          ) : (
            favoriteLeagues.map((league) => (
              <View key={league.id} style={styles.leagueRow}>
                <View style={styles.infoBlock}>
                  <Text style={styles.leagueName}>{league.name}</Text>
                  <Text style={styles.leagueCountry}>{league.country}</Text>
                </View>
                <TouchableOpacity onPress={() => onToggleFavoriteLeague(league.id)}>
                  <Ionicons name="star" size={24} color={LIGHT_COLORS.accent} />
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>TODAS LAS LIGAS</Text>
          {otherLeagues.length === 0 ? (
            <Text style={styles.emptyText}>No se encontraron ligas disponibles.</Text>
          ) : (
            otherLeagues.map((league) => (
              <View key={league.id} style={styles.leagueRow}>
                <View style={styles.infoBlock}>
                  <Text style={styles.leagueName}>{league.name}</Text>
                  <Text style={styles.leagueCountry}>{league.country}</Text>
                </View>
                <TouchableOpacity onPress={() => onToggleFavoriteLeague(league.id)}>
                  <Ionicons name="star-outline" size={24} color={LIGHT_COLORS.textMuted} />
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: LIGHT_COLORS.background,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 14,
    paddingHorizontal: SIZES.spacing20,
    backgroundColor: LIGHT_COLORS.background,
  },
  headerTitle: {
    color: LIGHT_COLORS.text,
    fontSize: SIZES.xxl,
    ...FONTS.bold,
  },
  headerSubtitle: {
    marginTop: 2,
    color: LIGHT_COLORS.textMuted,
    fontSize: SIZES.sm,
    ...FONTS.regular,
  },
  scrollContainer: {
    paddingHorizontal: SIZES.spacing20,
    paddingBottom: 120,
  },
  section: {
    marginTop: SIZES.spacing16,
  },
  sectionTitle: {
    color: LIGHT_COLORS.text,
    fontSize: SIZES.sm,
    fontWeight: '900',
    marginBottom: 10,
    letterSpacing: 0.8,
  },
  leagueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    backgroundColor: LIGHT_COLORS.card,
    borderRadius: SIZES.radiusMd,
    borderWidth: 1,
    borderColor: LIGHT_COLORS.border,
    marginBottom: 8,
  },
  infoBlock: {
    flex: 1,
    paddingRight: 10,
  },
  leagueName: {
    color: LIGHT_COLORS.text,
    fontSize: SIZES.md,
    fontWeight: '700',
  },
  leagueCountry: {
    color: LIGHT_COLORS.textMuted,
    fontSize: SIZES.sm,
    marginTop: 2,
  },
  emptyState: {
    padding: 20,
    alignItems: 'center',
  },
  emptyTitle: {
    color: LIGHT_COLORS.text,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptyText: {
    color: LIGHT_COLORS.textMuted,
    marginTop: 8,
    textAlign: 'center',
  },
});