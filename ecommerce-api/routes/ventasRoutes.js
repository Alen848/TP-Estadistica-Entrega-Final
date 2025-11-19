const express = require('express');
const router = express.Router();
const pool = require('../config/database');

// Obtener todas las ventas
router.get('/', async (req, res) => {
    try {
        const [ventas] = await pool.execute(`
            SELECT v.*, c.nombre as cliente_nombre, p.nombre as producto_nombre,
                   mp.nombre as metodo_pago, p.precio_unitario,
                   cat.nombre as categoria_nombre
            FROM ventas v
            JOIN clientes c ON v.cliente_id = c.id
            JOIN productos p ON v.producto_id = p.id
            JOIN metodos_pago mp ON v.metodo_pago_id = mp.id
            LEFT JOIN categorias cat ON p.categoria_id = cat.id
            ORDER BY v.fecha DESC
        `);
        res.json({ success: true, data: ventas });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Crear nueva venta
router.post('/', async (req, res) => {
    const connection = await pool.getConnection();
    
    try {
        await connection.beginTransaction();
        
        const { cliente_id, producto_id, cantidad, metodo_pago_id } = req.body;
        
        // Verificar stock
        const [producto] = await connection.execute(
            'SELECT precio_unitario, stock FROM productos WHERE id = ?',
            [producto_id]
        );
        
        if (producto.length === 0) {
            await connection.rollback();
            return res.status(400).json({ success: false, error: 'Producto no existe' });
        }
        
        if (producto[0].stock < cantidad) {
            await connection.rollback();
            return res.status(400).json({ success: false, error: 'Stock insuficiente' });
        }
        
        const precio_unitario = producto[0].precio_unitario;
        const total_venta = precio_unitario * cantidad;
        
        // Insertar venta
        const [result] = await connection.execute(
            `INSERT INTO ventas (cliente_id, producto_id, cantidad, precio_unitario, total_venta, metodo_pago_id) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [cliente_id, producto_id, cantidad, precio_unitario, total_venta, metodo_pago_id]
        );
        
        // Actualizar stock
        await connection.execute(
            'UPDATE productos SET stock = stock - ? WHERE id = ?',
            [cantidad, producto_id]
        );
        
        await connection.commit();
        
        res.json({ 
            success: true, 
            message: 'Venta registrada exitosamente',
            venta_id: result.insertId 
        });
        
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ success: false, error: error.message });
    } finally {
        connection.release();
    }
});

// Obtener estadísticas básicas
router.get('/estadisticas', async (req, res) => {
    try {
        const [ventas] = await pool.execute(`SELECT * FROM ventas`);
        
        const totalVentas = ventas.length;
        const montos = ventas.map(v => parseFloat(v.total_venta));
        const promedio = montos.reduce((a, b) => a + b, 0) / totalVentas || 0;
        
        // Desvío estándar
        const varianza = montos.reduce((acc, monto) => {
            return acc + Math.pow(monto - promedio, 2);
        }, 0) / totalVentas;
        const desvioEstandar = Math.sqrt(varianza) || 0;
        
        // Producto más vendido
        const [productosCount] = await pool.execute(`
            SELECT p.nombre, SUM(v.cantidad) as total_vendido
            FROM ventas v
            JOIN productos p ON v.producto_id = p.id
            GROUP BY p.id, p.nombre
            ORDER BY total_vendido DESC
            LIMIT 1
        `);
        
        const productoMasVendido = productosCount[0]?.nombre || 'No hay ventas';
        
        res.json({
            success: true,
            data: {
                totalVentas,
                promedioVenta: parseFloat(promedio.toFixed(2)),
                desvioEstandar: parseFloat(desvioEstandar.toFixed(2)),
                productoMasVendido
            }
        });
        
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Obtener estadísticas avanzadas
router.get('/estadisticas-avanzadas', async (req, res) => {
    try {
        const [ventas] = await pool.execute(`
            SELECT v.*, p.nombre as producto_nombre, p.precio_unitario, 
                   c.nombre as cliente_nombre, c.edad as cliente_edad,
                   cat.nombre as categoria_nombre, mp.nombre as metodo_pago,
                   DATE(v.fecha) as fecha_dia,
                   DAYOFWEEK(v.fecha) as dia_semana
            FROM ventas v
            JOIN productos p ON v.producto_id = p.id
            JOIN clientes c ON v.cliente_id = c.id
            LEFT JOIN categorias cat ON p.categoria_id = cat.id
            JOIN metodos_pago mp ON v.metodo_pago_id = mp.id
        `);

        if (ventas.length === 0) {
            return res.json({
                success: true,
                data: getEstadisticasVacias()
            });
        }

        const promedios = calcularPromedios(ventas);
        const desvios = calcularDesviosEstandar(ventas);
        const correlaciones = calcularCorrelaciones(ventas);
        const datosGraficos = prepararDatosGraficos(ventas);

        res.json({
            success: true,
            data: {
                promedios,
                desvios,
                correlaciones,
                graficos: datosGraficos
            }
        });
        
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Funciones de cálculo estadístico
function getEstadisticasVacias() {
    return {
        promedios: { ventasPorDia: 0, ventasPorProducto: 0, ventasPorCliente: 0, montoPorDia: 0 },
        desvios: { ventasDiarias: 0, montosVenta: 0, variabilidadPeriodos: 0 },
        correlaciones: { precioCantidad: 0, montoMetodoPago: {}, diaSemanaVentas: {} },
        graficos: {
            ventasPorProducto: [], ventasPorCategoria: [], ventasPorDia: [],
            correlacionPrecioCantidad: [], ventasPorMetodoPago: []
        }
    };
}

function calcularPromedios(ventas) {
    const ventasPorDia = {};
    ventas.forEach(v => {
        const dia = v.fecha_dia;
        ventasPorDia[dia] = (ventasPorDia[dia] || 0) + 1;
    });
    const promedioVentasPorDia = Object.values(ventasPorDia).reduce((a, b) => a + b, 0) / Object.keys(ventasPorDia).length;

    const ventasPorProducto = {};
    ventas.forEach(v => {
        const producto = v.producto_nombre;
        ventasPorProducto[producto] = (ventasPorProducto[producto] || 0) + v.cantidad;
    });
    const promedioVentasPorProducto = Object.values(ventasPorProducto).reduce((a, b) => a + b, 0) / Object.keys(ventasPorProducto).length;

    const ventasPorCliente = {};
    ventas.forEach(v => {
        const cliente = v.cliente_nombre;
        ventasPorCliente[cliente] = (ventasPorCliente[cliente] || 0) + 1;
    });
    const promedioVentasPorCliente = Object.values(ventasPorCliente).reduce((a, b) => a + b, 0) / Object.keys(ventasPorCliente).length;

    const montoPorDia = {};
    ventas.forEach(v => {
        const dia = v.fecha_dia;
        montoPorDia[dia] = (montoPorDia[dia] || 0) + parseFloat(v.total_venta);
    });
    const promedioMontoPorDia = Object.values(montoPorDia).reduce((a, b) => a + b, 0) / Object.keys(montoPorDia).length;

    return {
        ventasPorDia: parseFloat(promedioVentasPorDia.toFixed(2)),
        ventasPorProducto: parseFloat(promedioVentasPorProducto.toFixed(2)),
        ventasPorCliente: parseFloat(promedioVentasPorCliente.toFixed(2)),
        montoPorDia: parseFloat(promedioMontoPorDia.toFixed(2))
    };
}

function calcularDesviosEstandar(ventas) {
    const ventasPorDia = {};
    ventas.forEach(v => {
        const dia = v.fecha_dia;
        ventasPorDia[dia] = (ventasPorDia[dia] || 0) + 1;
    });
    const valoresVentasDiarias = Object.values(ventasPorDia);
    const promedioVentasDiarias = valoresVentasDiarias.reduce((a, b) => a + b, 0) / valoresVentasDiarias.length;
    const varianzaVentasDiarias = valoresVentasDiarias.reduce((acc, val) => acc + Math.pow(val - promedioVentasDiarias, 2), 0) / valoresVentasDiarias.length;
    const desvioVentasDiarias = Math.sqrt(varianzaVentasDiarias);

    const montos = ventas.map(v => parseFloat(v.total_venta));
    const promedioMontos = montos.reduce((a, b) => a + b, 0) / montos.length;
    const varianzaMontos = montos.reduce((acc, monto) => acc + Math.pow(monto - promedioMontos, 2), 0) / montos.length;
    const desvioMontos = Math.sqrt(varianzaMontos);

    return {
        ventasDiarias: parseFloat(desvioVentasDiarias.toFixed(2)),
        montosVenta: parseFloat(desvioMontos.toFixed(2)),
        variabilidadPeriodos: parseFloat((desvioMontos / promedioMontos * 100).toFixed(2))
    };
}

function calcularCorrelaciones(ventas) {
    const precios = ventas.map(v => parseFloat(v.precio_unitario));
    const cantidades = ventas.map(v => v.cantidad);
    const correlacionPrecioCantidad = calcularCoeficienteCorrelacion(precios, cantidades);

    const ventasPorMetodoPago = {};
    ventas.forEach(v => {
        const metodo = v.metodo_pago;
        ventasPorMetodoPago[metodo] = (ventasPorMetodoPago[metodo] || 0) + parseFloat(v.total_venta);
    });

    const ventasPorDiaSemana = {};
    const dias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    ventas.forEach(v => {
        const dia = dias[v.dia_semana - 1] || 'Desconocido';
        ventasPorDiaSemana[dia] = (ventasPorDiaSemana[dia] || 0) + 1;
    });

    return {
        precioCantidad: parseFloat(correlacionPrecioCantidad.toFixed(4)),
        montoMetodoPago: ventasPorMetodoPago,
        diaSemanaVentas: ventasPorDiaSemana
    };
}

function calcularCoeficienteCorrelacion(x, y) {
    const n = x.length;
    if (n === 0) return 0;

    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((acc, val, i) => acc + val * y[i], 0);
    const sumX2 = x.reduce((acc, val) => acc + val * val, 0);
    const sumY2 = y.reduce((acc, val) => acc + val * val, 0);
    
    const numerator = n * sumXY - sumX * sumY;
    const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
    
    return denominator === 0 ? 0 : numerator / denominator;
}

function prepararDatosGraficos(ventas) {
    const ventasPorProducto = {};
    ventas.forEach(v => {
        const producto = v.producto_nombre;
        ventasPorProducto[producto] = (ventasPorProducto[producto] || 0) + v.cantidad;
    });

    const ventasPorCategoria = {};
    ventas.forEach(v => {
        const categoria = v.categoria_nombre || 'Sin categoría';
        ventasPorCategoria[categoria] = (ventasPorCategoria[categoria] || 0) + v.cantidad;
    });

    const ventasPorDia = {};
    ventas.forEach(v => {
        const dia = v.fecha_dia;
        ventasPorDia[dia] = (ventasPorDia[dia] || 0) + 1;
    });

    const correlacionPrecioCantidad = ventas.map(v => ({
        x: parseFloat(v.precio_unitario),
        y: v.cantidad,
        producto: v.producto_nombre
    }));

    const ventasPorMetodoPago = {};
    ventas.forEach(v => {
        const metodo = v.metodo_pago;
        ventasPorMetodoPago[metodo] = (ventasPorMetodoPago[metodo] || 0) + parseFloat(v.total_venta);
    });

    return {
        ventasPorProducto: Object.entries(ventasPorProducto).map(([nombre, cantidad]) => ({ nombre, cantidad })),
        ventasPorCategoria: Object.entries(ventasPorCategoria).map(([nombre, cantidad]) => ({ nombre, cantidad })),
        ventasPorDia: Object.entries(ventasPorDia).map(([fecha, cantidad]) => ({ fecha, cantidad })),
        correlacionPrecioCantidad,
        ventasPorMetodoPago: Object.entries(ventasPorMetodoPago).map(([metodo, monto]) => ({ metodo, monto }))
    };
}

module.exports = router;