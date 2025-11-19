const express = require('express');
const cors = require('cors');
const pool = require('./config/database');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware - ORDEN CRUCIAL
app.use(cors());
app.use(express.json());

// Servir archivos estáticos DEBE ir PRIMERO
app.use(express.static(path.join(__dirname, 'public')));

// Importar rutas
app.use('/api/ventas', require('./routes/ventasRoutes'));
app.use('/api/productos', require('./routes/productosRoutes'));
app.use('/api/clientes', require('./routes/clientesRoutes'));

// Ruta de prueba API
app.get('/api', (req, res) => {
    res.json({
        message: 'API de E-commerce funcionando!',
        version: '1.0.0',
        endpoints: {
            ventas: '/api/ventas',
            productos: '/api/productos', 
            clientes: '/api/clientes',
            health: '/api/health',
            estadisticas: '/api/ventas/estadisticas',
            estadisticas_avanzadas: '/api/ventas/estadisticas-avanzadas'
        }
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

// Ruta para servir el frontend - DEBE ir DESPUÉS de static
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Ruta alternativa para el frontend
app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Manejo de errores 404
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Endpoint no encontrado'
    });
});

// Manejo de errores global
app.use((error, req, res, next) => {
    console.error('Error del servidor:', error);
    res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Error interno'
    });
});

// Iniciar servidor
app.listen(PORT, async () => {
    console.log(`🚀 Servidor ejecutándose en http://localhost:${PORT}`);
    console.log(`📊 Dashboard disponible en http://localhost:${PORT}`);
    console.log(`🔧 API disponible en http://localhost:${PORT}/api`);
    
    try {
        const connection = await pool.getConnection();
        console.log('✅ Conectado a la base de datos MySQL');
        connection.release();
    } catch (error) {
        console.log('❌ Error conectando a MySQL:', error.message);
        console.log('💡 Verifica que:');
        console.log('   1. MySQL esté ejecutándose');
        console.log('   2. La base de datos "ecommerce_stats" exista');
        console.log('   3. El usuario y contraseña sean correctos en config/database.js');
    }
});

// Manejo graceful de cierre
process.on('SIGINT', () => {
    console.log('\n🛑 Cerrando servidor...');
    process.exit(0);
});

module.exports = app;