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
            WHERE p.activo = TRUE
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
            `SELECT p.*, c.nombre as categoria_nombre 
             FROM productos p 
             LEFT JOIN categorias c ON p.categoria_id = c.id
             WHERE p.nombre LIKE ? AND p.activo = TRUE`,
            [`%${q}%`]
        );
        res.json({ success: true, data: productos });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Obtener productos con stock bajo
router.get('/stock-bajo', async (req, res) => {
    try {
        const [productos] = await pool.execute(
            'SELECT * FROM productos WHERE stock <= 10 AND activo = TRUE'
        );
        res.json({ success: true, data: productos });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;