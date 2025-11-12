const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// Obtener todas las ventas
router.get('/', async (req, res) => {
    try {
        const [ventas] = await pool.execute(`
            SELECT v.*, c.nombre as cliente_nombre, p.nombre as producto_nombre
            FROM ventas v
            JOIN clientes c ON v.cliente_id = c.id
            JOIN productos p ON v.producto_id = p.id
        `);
        res.json({ success: true, data: ventas });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Crear nueva venta
router.post('/', async (req, res) => {
    try {
        const { cliente_id, producto_id, cantidad, metodo_pago_id } = req.body;
        
        // Obtener precio del producto
        const [producto] = await pool.execute(
            'SELECT precio_unitario, stock FROM productos WHERE id = ?',
            [producto_id]
        );
        
        if (producto.length === 0) {
            return res.status(400).json({ success: false, error: 'Producto no existe' });
        }
        
        if (producto[0].stock < cantidad) {
            return res.status(400).json({ success: false, error: 'Stock insuficiente' });
        }
        
        const precio_unitario = producto[0].precio_unitario;
        const total_venta = precio_unitario * cantidad;
        
        // Insertar venta
        const [result] = await pool.execute(
            `INSERT INTO ventas (cliente_id, producto_id, cantidad, precio_unitario, total_venta, metodo_pago_id) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [cliente_id, producto_id, cantidad, precio_unitario, total_venta, metodo_pago_id]
        );
        
        // Actualizar stock
        await pool.execute(
            'UPDATE productos SET stock = stock - ? WHERE id = ?',
            [cantidad, producto_id]
        );
        
        res.json({ 
            success: true, 
            message: 'Venta registrada',
            venta_id: result.insertId 
        });
        
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;