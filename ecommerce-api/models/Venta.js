const pool = require('../config/database');

class Venta {
    // Crear nueva venta
    static async crear(ventaData) {
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();
            
            // Verificar stock disponible
            const [producto] = await connection.execute(
                'SELECT stock FROM productos WHERE id = ?',
                [ventaData.producto_id]
            );
            
            if (producto.length === 0) {
                throw new Error('Producto no encontrado');
            }
            
            if (producto[0].stock < ventaData.cantidad) {
                throw new Error('Stock insuficiente');
            }
            
            // Calcular total
            const total = ventaData.precio_unitario * ventaData.cantidad;
            
            // Insertar venta
            const [result] = await connection.execute(
                `INSERT INTO ventas 
                 (cliente_id, producto_id, cantidad, precio_unitario, total_venta, metodo_pago_id) 
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    ventaData.cliente_id,
                    ventaData.producto_id,
                    ventaData.cantidad,
                    ventaData.precio_unitario,
                    total,
                    ventaData.metodo_pago_id
                ]
            );
            
            // Actualizar stock
            await connection.execute(
                'UPDATE productos SET stock = stock - ? WHERE id = ?',
                [ventaData.cantidad, ventaData.producto_id]
            );
            
            await connection.commit();
            return result.insertId;
            
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }
    
    // Obtener todas las ventas
    static async obtenerTodas() {
        const [rows] = await pool.execute(
            `SELECT v.*, c.nombre as cliente_nombre, p.nombre as producto_nombre,
                    mp.nombre as metodo_pago
             FROM ventas v
             JOIN clientes c ON v.cliente_id = c.id
             JOIN productos p ON v.producto_id = p.id
             JOIN metodos_pago mp ON v.metodo_pago_id = mp.id
             ORDER BY v.fecha DESC`
        );
        return rows;
    }
    
    // Obtener ventas por rango de fechas
    static async obtenerPorFecha(inicio, fin) {
        const [rows] = await pool.execute(
            `SELECT * FROM ventas 
             WHERE fecha BETWEEN ? AND ? 
             ORDER BY fecha`,
            [inicio, fin]
        );
        return rows;
    }
}

module.exports = Venta;