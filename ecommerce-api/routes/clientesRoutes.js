const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// Obtener todos los clientes
router.get('/', async (req, res) => {
    try {
        const [clientes] = await pool.execute(`
            SELECT c.*, z.nombre as zona_nombre 
            FROM clientes c 
            LEFT JOIN zonas z ON c.zona_id = z.id
        `);
        res.json({ success: true, data: clientes });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;