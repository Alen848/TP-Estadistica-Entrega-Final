const Cliente = require('../models/Cliente');

const clientesController = {
    // Obtener todos los clientes
    obtenerClientes: async (req, res) => {
        try {
            const clientes = await Cliente.obtenerTodos();
            res.json({
                success: true,
                data: clientes
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener clientes'
            });
        }
    },
    
    // Crear nuevo cliente
    crearCliente: async (req, res) => {
        try {
            const clienteId = await Cliente.crear(req.body);
            res.status(201).json({
                success: true,
                message: 'Cliente creado exitosamente',
                clienteId: clienteId
            });
        } catch (error) {
            res.status(400).json({
                success: false,
                message: error.message
            });
        }
    },
    
    // Obtener cliente por ID
    obtenerCliente: async (req, res) => {
        try {
            const cliente = await Cliente.obtenerPorId(req.params.id);
            if (!cliente) {
                return res.status(404).json({
                    success: false,
                    message: 'Cliente no encontrado'
                });
            }
            res.json({
                success: true,
                data: cliente
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: 'Error al obtener cliente'
            });
        }
    }
};

module.exports = clientesController;