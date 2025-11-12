const Venta = require('../models/Venta');
const { calcularEstadisticas } = require('../utils/estadisticas');

const ventasController = {
    // Registrar nueva venta
    crearVenta: async (req, res) => {
        try {
            const ventaId = await Venta.crear(req.body);
            res.status(201).json({
                success: true,
                message: 'Venta registrada exitosamente',
                ventaId: ventaId
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    },
    
    // Obtener todas las ventas
    obtenerVentas: async (req, res) => {
        try {
            const ventas = await Venta.obtenerTodas();
            res.json({
                success: true,
                data: ventas
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener ventas'
            });
        }
    },
    
    // Obtener estadísticas
    obtenerEstadisticas: async (req, res) => {
        try {
            const ventas = await Venta.obtenerTodas();
            const estadisticas = calcularEstadisticas(ventas);
            
            res.json({
                success: true,
                data: estadisticas
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al calcular estadísticas'
            });
        }
    },
    
    // Obtener ventas por fecha
    obtenerVentasPorFecha: async (req, res) => {
        try {
            const { inicio, fin } = req.query;
            const ventas = await Venta.obtenerPorFecha(inicio, fin);
            
            res.json({
                success: true,
                data: ventas
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener ventas por fecha'
            });
        }
    }
};

module.exports = ventasController;