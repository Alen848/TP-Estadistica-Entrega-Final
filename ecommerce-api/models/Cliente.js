const pool = require('../config/database');

class Cliente {
    // Obtener todos los clientes
    static async obtenerTodos() {
        const [rows] = await pool.execute(
            `SELECT c.*, z.nombre as zona_nombre 
             FROM clientes c 
             LEFT JOIN zonas z ON c.zona_id = z.id
             WHERE c.activo = TRUE`
        );
        return rows;
    }
    
    // Crear nuevo cliente
    static async crear(clienteData) {
        const [result] = await pool.execute(
            `INSERT INTO clientes (nombre, apellido, email, zona_id, edad) 
             VALUES (?, ?, ?, ?, ?)`,
            [
                clienteData.nombre,
                clienteData.apellido,
                clienteData.email,
                clienteData.zona_id,
                clienteData.edad
            ]
        );
        return result.insertId;
    }
    
    // Obtener cliente por ID
    static async obtenerPorId(id) {
        const [rows] = await pool.execute(
            'SELECT * FROM clientes WHERE id = ? AND activo = TRUE',
            [id]
        );
        return rows[0];
    }
}

module.exports = Cliente;