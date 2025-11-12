const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// Obtener todos los productos
router.get('/', async (req, res) => {
    try {
        const [productos] = await pool.execute(`
            SELECT p.*, c.nombre as categoria_nombre 
            FROM productos p 
            LEFT JOIN categorias c ON p.categoria_id = c.id
        `);
        res.json({ success: true, data: productos });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Buscar productos
router.get('/buscar', async (req, res) => {
    try {
        const { q } = req.query;
        const [productos] = await pool.execute(
            'SELECT * FROM productos WHERE nombre LIKE ?',
            [`%${q}%`]
        );
        res.json({ success: true, data: productos });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;