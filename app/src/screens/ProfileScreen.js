import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS, SIZES, FONTS } from '../theme/theme';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 6,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleLogout = () => {
    Alert.alert(
      'Cerrar Sesión',
      '¿Estás seguro que quieres cerrar sesión?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Cerrar Sesión',
          style: 'destructive',
          onPress: logout,
        },
      ]
    );
  };

  const getInitials = (name) => {
    if (!name) return '??';
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const menuItems = [
    { icon: 'person-outline', label: 'Editar Perfil', sub: 'Nombre, email, avatar' },
    { icon: 'notifications-outline', label: 'Notificaciones', sub: 'Alertas y recordatorios' },
    { icon: 'color-palette-outline', label: 'Apariencia', sub: 'Tema y colores' },
    { icon: 'shield-checkmark-outline', label: 'Privacidad', sub: 'Seguridad de datos' },
    { icon: 'help-circle-outline', label: 'Ayuda', sub: 'Soporte y preguntas' },
    { icon: 'information-circle-outline', label: 'Acerca de', sub: 'Versión 1.0.0' },
  ];

  return (
    <LinearGradient colors={COLORS.gradientDark} style={styles.container}>
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        style={{ opacity: fadeAnim }}
      >
        {/* Profile Header */}
        <Animated.View
          style={[
            styles.profileHeader,
            { transform: [{ scale: scaleAnim }] },
          ]}
        >
          <LinearGradient
            colors={COLORS.gradientPrimary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.avatarGradient}
          >
            <Text style={styles.avatarText}>{getInitials(user?.name)}</Text>
          </LinearGradient>
          <Text style={styles.profileName}>{user?.name || 'Usuario'}</Text>
          <Text style={styles.profileEmail}>{user?.email || 'email@example.com'}</Text>

          <View style={styles.memberBadge}>
            <Ionicons name="diamond" size={14} color={COLORS.primary} />
            <Text style={styles.memberText}>Miembro desde {new Date(user?.createdAt || Date.now()).toLocaleDateString('es-MX', { month: 'long', year: 'numeric' })}</Text>
          </View>
        </Animated.View>

        {/* Menu Items */}
        <View style={styles.menuSection}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={item.label}
              style={styles.menuItem}
              activeOpacity={0.7}
              onPress={() => Alert.alert('Próximamente', 'Esta función estará disponible pronto ✨')}
            >
              <View style={styles.menuIcon}>
                <Ionicons name={item.icon} size={20} color={COLORS.primary} />
              </View>
              <View style={styles.menuContent}>
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Text style={styles.menuSub}>{item.sub}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        {/* Logout */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.85}
        >
          <Ionicons name="log-out-outline" size={20} color={COLORS.error} />
          <Text style={styles.logoutText}>Cerrar Sesión</Text>
        </TouchableOpacity>

        <Text style={styles.version}>ScoreApp v1.0.0 • Hecho con 💜</Text>
      </Animated.ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 60,
    paddingHorizontal: SIZES.spacing20,
    paddingBottom: SIZES.spacing48,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: SIZES.spacing32,
  },
  avatarGradient: {
    width: 90,
    height: 90,
    borderRadius: 45,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SIZES.spacing16,
    ...SIZES.shadowLg,
  },
  avatarText: {
    fontSize: SIZES.xxxl,
    color: '#FFF',
    ...FONTS.bold,
  },
  profileName: {
    fontSize: SIZES.xl,
    color: COLORS.text,
    ...FONTS.bold,
  },
  profileEmail: {
    fontSize: SIZES.md,
    color: COLORS.textSecondary,
    ...FONTS.regular,
    marginTop: SIZES.spacing4,
  },
  memberBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SIZES.spacing12,
    paddingHorizontal: SIZES.spacing16,
    paddingVertical: SIZES.spacing8,
    borderRadius: SIZES.radiusFull,
    backgroundColor: `${COLORS.primary}15`,
    gap: SIZES.spacing4,
  },
  memberText: {
    fontSize: SIZES.xs,
    color: COLORS.primary,
    ...FONTS.medium,
  },
  menuSection: {
    marginBottom: SIZES.spacing24,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    padding: SIZES.spacing16,
    borderRadius: SIZES.radiusMd,
    marginBottom: SIZES.spacing8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: `${COLORS.primary}15`,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SIZES.spacing12,
  },
  menuContent: {
    flex: 1,
  },
  menuLabel: {
    fontSize: SIZES.base,
    color: COLORS.text,
    ...FONTS.semiBold,
  },
  menuSub: {
    fontSize: SIZES.xs,
    color: COLORS.textMuted,
    ...FONTS.regular,
    marginTop: 2,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SIZES.spacing16,
    borderRadius: SIZES.radiusMd,
    backgroundColor: `${COLORS.error}15`,
    borderWidth: 1,
    borderColor: `${COLORS.error}30`,
    gap: SIZES.spacing8,
    marginBottom: SIZES.spacing24,
  },
  logoutText: {
    fontSize: SIZES.base,
    color: COLORS.error,
    ...FONTS.semiBold,
  },
  version: {
    textAlign: 'center',
    fontSize: SIZES.xs,
    color: COLORS.textMuted,
    ...FONTS.regular,
  },
});
