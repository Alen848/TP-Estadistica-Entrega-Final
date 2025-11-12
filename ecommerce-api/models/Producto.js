const pool = require('../config/database');

class Producto {
    // Obtener todos los productos
    static async obtenerTodos() {
        const [rows] = await pool.execute(
            `SELECT p.*, c.nombre as categoria_nombre 
             FROM productos p 
             LEFT JOIN categorias c ON p.categoria_id = c.id
             WHERE p.activo = TRUE`
        );
        return rows;
    }
    
    // Obtener producto por ID
    static async obtenerPorId(id) {
        const [rows] = await pool.execute(
            'SELECT * FROM productos WHERE id = ? AND activo = TRUE',
            [id]
        );
        return rows[0];
    }
    
    // Buscar productos por nombre
    static async buscarPorNombre(termino) {
        const [rows] = await pool.execute(
            `SELECT * FROM productos 
             WHERE nombre LIKE ? AND activo = TRUE`,
            [`%${termino}%`]
        );
        return rows;
    }
    
    // Obtener productos con stock bajo
    static async obtenerStockBajo(limite = 10) {
        const [rows] = await pool.execute(
            'SELECT * FROM productos WHERE stock <= ? AND activo = TRUE',
            [limite]
        );
        return rows;
    }
}

module.exports = Producto;