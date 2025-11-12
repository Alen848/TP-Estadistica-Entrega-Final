const express = require('express');
const cors = require('cors');
const pool = require('./config/database');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Importar rutas
app.use('/api/ventas', require('./routes/ventasRoutes'));
app.use('/api/productos', require('./routes/productosRoutes'));
app.use('/api/clientes', require('./routes/clientesRoutes'));

// Ruta de prueba
app.get('/api', (req, res) => {
    res.json({
        message: 'API de E-commerce funcionando!',
        version: '1.0.0'
    });
});

// Ruta de salud
app.get('/api/health', async (req, res) => {
    try {
        const connection = await pool.getConnection();
        connection.release();
        res.json({ 
            status: 'OK', 
            database: 'Conectado',
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({ 
            status: 'Error', 
            database: 'Desconectado',
            error: error.message 
        });
    }
});

// Iniciar servidor
app.listen(PORT, async () => {
    console.log(`🚀 Servidor en http://localhost:${PORT}`);
    
    try {
        const connection = await pool.getConnection();
        console.log('✅ Conectado a MySQL');
        connection.release();
    } catch (error) {
        console.log('❌ Error MySQL:', error.message);
    }
});