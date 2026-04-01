const express = require('express');
const fs = require('fs');
const path = require('path');
const { protect } = require('../middleware/auth');

const router = express.Router();
const itemsPath = path.join(__dirname, '../data/items.json');

const readItems = () => JSON.parse(fs.readFileSync(itemsPath, 'utf8'));
const writeItems = (items) => fs.writeFileSync(itemsPath, JSON.stringify(items, null, 2));

// All routes require authentication
router.use(protect);

// GET /api/items - Obtener todos los items del usuario
router.get('/', (req, res) => {
  try {
    const { category, status, sort } = req.query;
    let items = readItems().filter(item => item.user === req.user?._id || req.userId);

    if (category) items = items.filter(i => i.category === category);
    if (status) items = items.filter(i => i.status === status);

    items.sort((a, b) => {
      if (sort === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
      if (sort === 'priority') {
        const priorities = { alta: 3, media: 2, baja: 1 };
        return (priorities[b.priority] || 0) - (priorities[a.priority] || 0);
      }
      return new Date(b.createdAt) - new Date(a.createdAt); // newest por defecto
    });

    res.json(items);
  } catch (error) {
    res.status(500).json({ message: 'Error obteniendo items' });
  }
});

// GET /api/items/stats - Obtener estadísticas
router.get('/stats', (req, res) => {
  try {
    const items = readItems().filter(item => item.user === req.user?._id || req.userId);
    
    const total = items.length;
    const pendiente = items.filter(i => i.status === 'pendiente').length;
    const en_progreso = items.filter(i => i.status === 'en_progreso').length;
    const completado = items.filter(i => i.status === 'completado').length;

    res.json({
      total,
      pendiente,
      en_progreso,
      completado,
      completionRate: total > 0 ? Math.round((completado / total) * 100) : 0,
    });
  } catch (error) {
    res.status(500).json({ message: 'Error obteniendo estadísticas' });
  }
});

// GET /api/items/:id - Obtener un item por ID
router.get('/:id', (req, res) => {
  try {
    const item = readItems().find(i => i._id === req.params.id && i.user === req.user?._id || req.userId);
    if (!item) {
      return res.status(404).json({ message: 'Item no encontrado' });
    }
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: 'Error obteniendo el item' });
  }
});

// POST /api/items - Crear un nuevo item
router.post('/', (req, res) => {
  try {
    const { title, description, category, priority } = req.body;
    const items = readItems();
    
    const newItem = {
      _id: Date.now().toString(),
      title,
      description,
      category,
      priority,
      status: 'pendiente',
      user: req.user?._id || req.userId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    items.push(newItem);
    writeItems(items);
    res.status(201).json(newItem);
  } catch (error) {
    res.status(500).json({ message: 'Error creando el item' });
  }
});

// PUT /api/items/:id - Actualizar un item
router.put('/:id', (req, res) => {
  try {
    const { title, description, category, status, priority } = req.body;
    const items = readItems();
    const itemIndex = items.findIndex(i => i._id === req.params.id && i.user === req.user?._id || req.userId);
    
    if (itemIndex === -1) {
      return res.status(404).json({ message: 'Item no encontrado' });
    }

    const updatedItem = {
      ...items[itemIndex],
      title: title || items[itemIndex].title,
      description: description || items[itemIndex].description,
      category: category || items[itemIndex].category,
      status: status || items[itemIndex].status,
      priority: priority || items[itemIndex].priority,
      updatedAt: new Date().toISOString()
    };

    items[itemIndex] = updatedItem;
    writeItems(items);
    res.json(updatedItem);
  } catch (error) {
    res.status(500).json({ message: 'Error actualizando el item' });
  }
});

// DELETE /api/items/:id - Eliminar un item
router.delete('/:id', (req, res) => {
  try {
    let items = readItems();
    const initialLength = items.length;
    items = items.filter(i => !(i._id === req.params.id && i.user === req.user?._id || req.userId));
    
    if (items.length === initialLength) {
      return res.status(404).json({ message: 'Item no encontrado' });
    }

    writeItems(items);
    res.json({ message: 'Item eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ message: 'Error eliminando el item' });
  }
});

module.exports = router;
