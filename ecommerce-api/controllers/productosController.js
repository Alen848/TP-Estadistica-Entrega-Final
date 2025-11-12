const Producto = require('../models/Producto');

const productosController = {
    // Obtener todos los productos
    obtenerProductos: async (req, res) => {
        try {
            const productos = await Producto.obtenerTodos();
            res.json({
                success: true,
                data: productos
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener productos'
            });
        }
    },
    
    // Buscar productos
    buscarProductos: async (req, res) => {
        try {
            const { q } = req.query;
            const productos = await Producto.buscarPorNombre(q);
            res.json({
                success: true,
                data: productos
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al buscar productos'
            });
        }
    },
    
    // Obtener stock bajo
    obtenerStockBajo: async (req, res) => {
        try {
            const productos = await Producto.obtenerStockBajo();
            res.json({
                success: true,
                data: productos
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener productos con stock bajo'
            });
        }
    },
    
    // Obtener producto por ID
    obtenerProducto: async (req, res) => {
        try {
            const producto = await Producto.obtenerPorId(req.params.id);
            if (!producto) {
                return res.status(404).json({
                    success: false,
                    message: 'Producto no encontrado'
                });
            }
            res.json({
                success: true,
                data: producto
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener producto'
            });
        }
    }
};

module.exports = productosController;