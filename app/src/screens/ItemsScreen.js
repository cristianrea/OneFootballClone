import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Animated,
  Modal,
  TextInput,
  RefreshControl,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { itemService } from '../services/dataService';
import { COLORS, SIZES, FONTS, CATEGORIES, STATUSES } from '../theme/theme';

export default function ItemsScreen() {
  const [items, setItems] = useState([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('all');

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('general');
  const [priority, setPriority] = useState(3);
  const [status, setStatus] = useState('pendiente');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(
    useCallback(() => {
      loadItems();
    }, [activeFilter])
  );

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, []);

  const loadItems = async () => {
    try {
      const filters = {};
      if (activeFilter !== 'all') filters.status = activeFilter;
      const data = await itemService.getAll(filters);
      setItems(data);
    } catch (error) {
      console.log('Error cargando items:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadItems();
    setRefreshing(false);
  };

  const openModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setTitle(item.title);
      setDescription(item.description || '');
      setCategory(item.category || 'general');
      setPriority(item.priority || 3);
      setStatus(item.status || 'pendiente');
    } else {
      setEditingItem(null);
      resetForm();
    }
    setIsModalVisible(true);
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setCategory('general');
    setPriority(3);
    setStatus('pendiente');
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'El título es requerido');
      return;
    }

    setIsSubmitting(true);
    try {
      const itemData = {
        title: title.trim(),
        description: description.trim(),
        category,
        priority,
        status,
      };

      if (editingItem) {
        await itemService.update(editingItem._id, itemData);
      } else {
        await itemService.create(itemData);
      }

      setIsModalVisible(false);
      resetForm();
      loadItems();
    } catch (error) {
      const message = error.response?.data?.message || 'Error al guardar';
      Alert.alert('Error', message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (item) => {
    Alert.alert(
      'Eliminar Item',
      `¿Estás seguro de eliminar "${item.title}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await itemService.delete(item._id);
              loadItems();
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar el item');
            }
          },
        },
      ]
    );
  };

  const handleStatusToggle = async (item) => {
    const statusOrder = ['pendiente', 'en_progreso', 'completado'];
    const currentIndex = statusOrder.indexOf(item.status);
    const nextStatus = statusOrder[(currentIndex + 1) % statusOrder.length];

    try {
      await itemService.update(item._id, { ...item, status: nextStatus });
      loadItems();
    } catch (error) {
      console.log('Error actualizando status:', error);
    }
  };

  const getCategoryInfo = (cat) => CATEGORIES.find((c) => c.key === cat) || CATEGORIES[0];
  const getStatusInfo = (s) => STATUSES.find((st) => st.key === s) || STATUSES[0];

  const filters = [
    { key: 'all', label: 'Todos', icon: 'apps' },
    ...STATUSES,
  ];

  const renderItem = ({ item, index }) => {
    const catInfo = getCategoryInfo(item.category);
    const statusInfo = getStatusInfo(item.status);

    return (
      <Animated.View
        style={[
          styles.itemCard,
          {
            opacity: fadeAnim,
          },
        ]}
      >
        {/* Category indicator */}
        <View style={[styles.categoryBar, { backgroundColor: catInfo.color }]} />

        <View style={styles.itemBody}>
          {/* Header row */}
          <View style={styles.itemHeader}>
            <View style={styles.itemTitleRow}>
              <Text style={styles.itemTitle} numberOfLines={1}>
                {item.title}
              </Text>
            </View>
            <View style={styles.itemActions}>
              <TouchableOpacity
                onPress={() => openModal(item)}
                style={styles.actionBtn}
              >
                <Ionicons name="pencil" size={16} color={COLORS.primary} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleDelete(item)}
                style={styles.actionBtn}
              >
                <Ionicons name="trash" size={16} color={COLORS.error} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Description */}
          {item.description ? (
            <Text style={styles.itemDescription} numberOfLines={2}>
              {item.description}
            </Text>
          ) : null}

          {/* Footer */}
          <View style={styles.itemFooter}>
            {/* Status badge - tappable */}
            <TouchableOpacity
              onPress={() => handleStatusToggle(item)}
              style={[styles.statusBadge, { backgroundColor: `${statusInfo.color}20` }]}
            >
              <Ionicons name={statusInfo.icon} size={12} color={statusInfo.color} />
              <Text style={[styles.statusText, { color: statusInfo.color }]}>
                {statusInfo.label}
              </Text>
            </TouchableOpacity>

            {/* Category badge */}
            <View style={[styles.categoryBadge, { backgroundColor: `${catInfo.color}15` }]}>
              <Ionicons name={catInfo.icon} size={12} color={catInfo.color} />
              <Text style={[styles.categoryText, { color: catInfo.color }]}>
                {catInfo.label}
              </Text>
            </View>

            {/* Priority */}
            <View style={styles.priorityStars}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Ionicons
                  key={star}
                  name={star <= (item.priority || 3) ? 'star' : 'star-outline'}
                  size={10}
                  color={star <= (item.priority || 3) ? COLORS.warning : COLORS.textMuted}
                />
              ))}
            </View>
          </View>
        </View>
      </Animated.View>
    );
  };

  return (
    <LinearGradient colors={COLORS.gradientDark} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mis Items</Text>
        <Text style={styles.headerCount}>{items.length} items</Text>
      </View>

      {/* Filters */}
      <View style={styles.filterContainer}>
        <FlashList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={filters}
          estimatedItemSize={80}
          keyExtractor={(item) => item.key}
          contentContainerStyle={styles.filterList}
          renderItem={({ item: filter }) => (
            <TouchableOpacity
              onPress={() => setActiveFilter(filter.key)}
              style={[
                styles.filterChip,
                activeFilter === filter.key && styles.filterChipActive,
              ]}
            >
              <Ionicons
                name={filter.icon}
                size={14}
                color={activeFilter === filter.key ? '#FFF' : COLORS.textMuted}
              />
              <Text
                style={[
                  styles.filterText,
                  activeFilter === filter.key && styles.filterTextActive,
                ]}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Items List */}
      <View style={{ flex: 1 }}>
        <FlashList
          data={items}
          renderItem={renderItem}
          estimatedItemSize={120}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
          }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="cube-outline" size={64} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>Sin items</Text>
            <Text style={styles.emptyText}>
              Toca el botón + para agregar tu primer item
            </Text>
          </View>
        }
      />
      </View>

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => openModal()}
        activeOpacity={0.85}
      >
        <LinearGradient
          colors={COLORS.gradientPrimary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fabGradient}
        >
          <Ionicons name="add" size={28} color="#FFF" />
        </LinearGradient>
      </TouchableOpacity>

      {/* Add/Edit Modal */}
      <Modal
        visible={isModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />

            <Text style={styles.modalTitle}>
              {editingItem ? 'Editar Item' : 'Nuevo Item'}
            </Text>

            {/* Title input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Título *</Text>
              <TextInput
                style={styles.textInput}
                value={title}
                onChangeText={setTitle}
                placeholder="¿Qué necesitas hacer?"
                placeholderTextColor={COLORS.textMuted}
              />
            </View>

            {/* Description input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Descripción</Text>
              <TextInput
                style={[styles.textInput, styles.textArea]}
                value={description}
                onChangeText={setDescription}
                placeholder="Agrega detalles..."
                placeholderTextColor={COLORS.textMuted}
                multiline
                numberOfLines={3}
              />
            </View>

            {/* Category selector */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Categoría</Text>
              <View style={styles.chipRow}>
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat.key}
                    onPress={() => setCategory(cat.key)}
                    style={[
                      styles.chip,
                      category === cat.key && {
                        backgroundColor: `${cat.color}30`,
                        borderColor: cat.color,
                      },
                    ]}
                  >
                    <Ionicons
                      name={cat.icon}
                      size={14}
                      color={category === cat.key ? cat.color : COLORS.textMuted}
                    />
                    <Text
                      style={[
                        styles.chipText,
                        category === cat.key && { color: cat.color },
                      ]}
                    >
                      {cat.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Status selector (only when editing) */}
            {editingItem && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Estado</Text>
                <View style={styles.chipRow}>
                  {STATUSES.map((s) => (
                    <TouchableOpacity
                      key={s.key}
                      onPress={() => setStatus(s.key)}
                      style={[
                        styles.chip,
                        status === s.key && {
                          backgroundColor: `${s.color}30`,
                          borderColor: s.color,
                        },
                      ]}
                    >
                      <Ionicons
                        name={s.icon}
                        size={14}
                        color={status === s.key ? s.color : COLORS.textMuted}
                      />
                      <Text
                        style={[
                          styles.chipText,
                          status === s.key && { color: s.color },
                        ]}
                      >
                        {s.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* Priority selector */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Prioridad</Text>
              <View style={styles.priorityRow}>
                {[1, 2, 3, 4, 5].map((p) => (
                  <TouchableOpacity key={p} onPress={() => setPriority(p)}>
                    <Ionicons
                      name={p <= priority ? 'star' : 'star-outline'}
                      size={28}
                      color={p <= priority ? COLORS.warning : COLORS.textMuted}
                    />
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Buttons */}
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setIsModalVisible(false);
                  resetForm();
                }}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleSubmit}
                disabled={isSubmitting}
                activeOpacity={0.85}
              >
                <LinearGradient
                  colors={COLORS.gradientPrimary}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.submitGradient}
                >
                  <Text style={styles.submitButtonText}>
                    {isSubmitting ? 'Guardando...' : editingItem ? 'Actualizar' : 'Crear'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: SIZES.spacing20,
    paddingBottom: SIZES.spacing16,
  },
  headerTitle: {
    fontSize: SIZES.xxl,
    color: COLORS.text,
    ...FONTS.bold,
    letterSpacing: -0.5,
  },
  headerCount: {
    fontSize: SIZES.sm,
    color: COLORS.textMuted,
    ...FONTS.regular,
    marginTop: 2,
  },
  filterContainer: {
    marginBottom: SIZES.spacing8,
  },
  filterList: {
    paddingHorizontal: SIZES.spacing20,
    gap: SIZES.spacing8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SIZES.spacing8,
    paddingHorizontal: SIZES.spacing16,
    borderRadius: SIZES.radiusFull,
    backgroundColor: COLORS.backgroundTertiary,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SIZES.spacing4,
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterText: {
    fontSize: SIZES.sm,
    color: COLORS.textMuted,
    ...FONTS.medium,
  },
  filterTextActive: {
    color: '#FFF',
  },
  listContent: {
    paddingHorizontal: SIZES.spacing20,
    paddingBottom: 100,
  },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radiusMd,
    marginBottom: SIZES.spacing8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryBar: {
    width: 4,
  },
  itemBody: {
    flex: 1,
    padding: SIZES.spacing16,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  itemTitleRow: {
    flex: 1,
    marginRight: SIZES.spacing8,
  },
  itemTitle: {
    fontSize: SIZES.base,
    color: COLORS.text,
    ...FONTS.semiBold,
  },
  itemActions: {
    flexDirection: 'row',
    gap: SIZES.spacing4,
  },
  actionBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: COLORS.backgroundTertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemDescription: {
    fontSize: SIZES.sm,
    color: COLORS.textSecondary,
    ...FONTS.regular,
    marginTop: SIZES.spacing4,
    lineHeight: 18,
  },
  itemFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SIZES.spacing12,
    gap: SIZES.spacing8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SIZES.spacing4,
    paddingHorizontal: SIZES.spacing8,
    borderRadius: SIZES.radiusFull,
    gap: 4,
  },
  statusText: {
    fontSize: SIZES.xs,
    ...FONTS.medium,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SIZES.spacing4,
    paddingHorizontal: SIZES.spacing8,
    borderRadius: SIZES.radiusFull,
    gap: 4,
  },
  categoryText: {
    fontSize: SIZES.xs,
    ...FONTS.medium,
  },
  priorityStars: {
    flexDirection: 'row',
    gap: 1,
    marginLeft: 'auto',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: SIZES.lg,
    color: COLORS.text,
    ...FONTS.bold,
    marginTop: SIZES.spacing16,
  },
  emptyText: {
    fontSize: SIZES.md,
    color: COLORS.textMuted,
    ...FONTS.regular,
    marginTop: SIZES.spacing4,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    borderRadius: 28,
    overflow: 'hidden',
    ...SIZES.shadowLg,
  },
  fabGradient: {
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  modalContent: {
    backgroundColor: COLORS.backgroundSecondary,
    borderTopLeftRadius: SIZES.radiusXl,
    borderTopRightRadius: SIZES.radiusXl,
    padding: SIZES.spacing24,
    paddingBottom: SIZES.spacing48,
    maxHeight: '85%',
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.textMuted,
    alignSelf: 'center',
    marginBottom: SIZES.spacing20,
  },
  modalTitle: {
    fontSize: SIZES.xl,
    color: COLORS.text,
    ...FONTS.bold,
    marginBottom: SIZES.spacing24,
  },
  inputGroup: {
    marginBottom: SIZES.spacing16,
  },
  inputLabel: {
    fontSize: SIZES.sm,
    color: COLORS.textSecondary,
    ...FONTS.medium,
    marginBottom: SIZES.spacing8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  textInput: {
    backgroundColor: COLORS.backgroundTertiary,
    borderRadius: SIZES.radiusMd,
    padding: SIZES.spacing16,
    color: COLORS.text,
    fontSize: SIZES.base,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...FONTS.regular,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SIZES.spacing8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SIZES.spacing8,
    paddingHorizontal: SIZES.spacing12,
    borderRadius: SIZES.radiusFull,
    backgroundColor: COLORS.backgroundTertiary,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SIZES.spacing4,
  },
  chipText: {
    fontSize: SIZES.sm,
    color: COLORS.textMuted,
    ...FONTS.medium,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: SIZES.spacing8,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: SIZES.spacing12,
    marginTop: SIZES.spacing24,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: SIZES.spacing16,
    borderRadius: SIZES.radiusMd,
    backgroundColor: COLORS.backgroundTertiary,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cancelButtonText: {
    color: COLORS.textSecondary,
    fontSize: SIZES.base,
    ...FONTS.medium,
  },
  submitButton: {
    flex: 1.5,
    borderRadius: SIZES.radiusMd,
    overflow: 'hidden',
  },
  submitGradient: {
    paddingVertical: SIZES.spacing16,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: SIZES.base,
    ...FONTS.semiBold,
  },
});
