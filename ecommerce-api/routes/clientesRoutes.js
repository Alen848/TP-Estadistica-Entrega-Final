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
            WHERE c.activo = TRUE
        `);
        res.json({ success: true, data: clientes });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Crear nuevo cliente
router.post('/', async (req, res) => {
    try {
        const { nombre, apellido, email, zona_id, edad } = req.body;
        
        const [result] = await pool.execute(
            `INSERT INTO clientes (nombre, apellido, email, zona_id, edad) 
             VALUES (?, ?, ?, ?, ?)`,
            [nombre, apellido, email, zona_id, edad]
        );
        
        res.json({ 
            success: true, 
            message: 'Cliente creado exitosamente',
            cliente_id: result.insertId 
        });
        
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;