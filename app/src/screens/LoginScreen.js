import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Dimensions,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { COLORS, SIZES, FONTS } from '../theme/theme';

const { width, height } = Dimensions.get('window');

export default function LoginScreen({ navigation }) {
  const { login, loginAsGuest } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const logoScale = useRef(new Animated.Value(0.5)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        tension: 50,
        friction: 5,
        useNativeDriver: true,
      }),
    ]).start();

    // Glow animation loop
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, { toValue: 1, duration: 2000, useNativeDriver: true }),
        Animated.timing(glowAnim, { toValue: 0, duration: 2000, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Por favor llena todos los campos');
      return;
    }

    setErrorMessage('');
    setIsLoading(true);
    try {
      await login(email.trim().toLowerCase(), password);
    } catch (error) {
      console.error('Login error:', error);
      const message = error.response?.data?.message || 'Error de conexión. Verifica que el servidor esté encendido.';
      setErrorMessage(message);
      Alert.alert('Error de Acceso', message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkip = async () => {
    setIsLoading(true);
    try {
      await loginAsGuest();
    } catch (error) {
      Alert.alert('Error', 'No se pudo omitir el login');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LinearGradient colors={COLORS.gradientDark} style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        {/* Decorative circles */}
        <Animated.View
          style={[
            styles.decorCircle1,
            { opacity: glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.1, 0.25] }) },
          ]}
        />
        <Animated.View
          style={[
            styles.decorCircle2,
            { opacity: glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.15, 0.3] }) },
          ]}
        />

        {/* Logo */}
        <Animated.View
          style={[
            styles.logoContainer,
            { opacity: fadeAnim, transform: [{ scale: logoScale }] },
          ]}
        >
          <LinearGradient
            colors={COLORS.gradientPrimary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.logoGradient}
          >
            <Ionicons name="rocket" size={40} color="#FFF" />
          </LinearGradient>
          <Text style={styles.appName}>ScoreApp</Text>
          <Text style={styles.tagline}>Tu productividad elevada ✨</Text>
        </Animated.View>

        {/* Form */}
        <Animated.View
          style={[
            styles.formContainer,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          {errorMessage ? (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle" size={20} color={COLORS.error || '#FF4B4B'} />
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}
          <View style={styles.inputContainer}>
            <Ionicons name="mail-outline" size={20} color={COLORS.textMuted} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor={COLORS.textMuted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
          </View>

          <View style={styles.inputContainer}>
            <Ionicons name="lock-closed-outline" size={20} color={COLORS.textMuted} style={styles.inputIcon} />
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="Contraseña"
              placeholderTextColor={COLORS.textMuted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoComplete="password"
            />
            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <Ionicons
                name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                size={20}
                color={COLORS.textMuted}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.loginButton}
            onPress={handleLogin}
            disabled={isLoading}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={COLORS.gradientPrimary}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.buttonGradient}
            >
              {isLoading ? (
                <ActivityIndicator color="#FFF" size="small" />
              ) : (
                <>
                  <Text style={styles.loginButtonText}>Iniciar Sesión</Text>
                  <Ionicons name="arrow-forward" size={20} color="#FFF" />
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.skipButton}
            onPress={handleSkip}
            disabled={isLoading}
          >
            <Text style={styles.skipButtonText}>Omitir Login →</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.registerLink}
            onPress={() => navigation.navigate('Register')}
          >
            <Text style={styles.registerLinkText}>
              ¿No tienes cuenta?{' '}
              <Text style={styles.registerLinkBold}>Regístrate</Text>
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: SIZES.spacing32,
  },
  decorCircle1: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: COLORS.primary,
    top: -80,
    right: -80,
  },
  decorCircle2: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: COLORS.accent,
    bottom: -60,
    left: -60,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: SIZES.spacing48,
  },
  logoGradient: {
    width: 80,
    height: 80,
    borderRadius: SIZES.radiusXl,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SIZES.spacing16,
    ...SIZES.shadowLg,
  },
  appName: {
    fontSize: SIZES.xxxl,
    color: COLORS.text,
    ...FONTS.extraBold,
    letterSpacing: -1,
  },
  tagline: {
    fontSize: SIZES.md,
    color: COLORS.textSecondary,
    ...FONTS.light,
    marginTop: SIZES.spacing4,
  },
  formContainer: {
    gap: SIZES.spacing16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundTertiary,
    borderRadius: SIZES.radiusMd,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: SIZES.spacing16,
    height: 56,
  },
  inputIcon: {
    marginRight: SIZES.spacing12,
  },
  input: {
    flex: 1,
    color: COLORS.text,
    fontSize: SIZES.base,
    ...FONTS.regular,
  },
  loginButton: {
    marginTop: SIZES.spacing8,
    borderRadius: SIZES.radiusMd,
    overflow: 'hidden',
    ...SIZES.shadowLg,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SIZES.spacing16,
    gap: SIZES.spacing8,
  },
  loginButtonText: {
    color: '#FFF',
    fontSize: SIZES.lg,
    ...FONTS.semiBold,
  },
  registerLink: {
    alignItems: 'center',
    paddingVertical: SIZES.spacing16,
  },
  registerLinkText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.md,
  },
  registerLinkBold: {
    color: COLORS.primary,
    ...FONTS.bold,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 75, 75, 0.1)',
    padding: SIZES.spacing12,
    borderRadius: SIZES.radiusMd,
    marginBottom: SIZES.spacing8,
    borderWidth: 1,
    borderColor: 'rgba(255, 75, 75, 0.3)',
  },
  errorText: {
    color: '#FF4B4B',
    marginLeft: SIZES.spacing8,
    fontSize: SIZES.sm || 14,
    ...FONTS.medium,
    flex: 1,
  },
  skipButton: {
    marginTop: SIZES.spacing8,
    alignItems: 'center',
    paddingVertical: SIZES.spacing12,
  },
  skipButtonText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.md,
    ...FONTS.medium,
    textDecorationLine: 'underline',
  },
});
