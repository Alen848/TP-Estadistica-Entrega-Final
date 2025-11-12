function calcularEstadisticas(ventas) {
    if (ventas.length === 0) {
        return {
            totalVentas: 0,
            promedioVenta: 0,
            desvioEstandar: 0,
            ventasPorDia: {},
            productoMasVendido: null,
            correlacionPrecioCantidad: 0
        };
    }
    
    // Medidas básicas
    const totalVentas = ventas.length;
    const montos = ventas.map(v => v.total_venta);
    const promedioVenta = montos.reduce((a, b) => a + b, 0) / totalVentas;
    
    // Desvío estándar
    const varianza = montos.reduce((acc, monto) => {
        return acc + Math.pow(monto - promedioVenta, 2);
    }, 0) / totalVentas;
    const desvioEstandar = Math.sqrt(varianza);
    
    // Ventas por día
    const ventasPorDia = {};
    ventas.forEach(venta => {
        const dia = new Date(venta.fecha).toLocaleDateString();
        ventasPorDia[dia] = (ventasPorDia[dia] || 0) + 1;
    });
    
    // Producto más vendido
    const productosCount = {};
    ventas.forEach(venta => {
        const producto = venta.producto_nombre;
        productosCount[producto] = (productosCount[producto] || 0) + venta.cantidad;
    });
    const productoMasVendido = Object.keys(productosCount).reduce((a, b) => 
        productosCount[a] > productosCount[b] ? a : b
    );
    
    // Correlación precio vs cantidad
    const precios = ventas.map(v => v.precio_unitario);
    const cantidades = ventas.map(v => v.cantidad);
    const correlacionPrecioCantidad = calcularCorrelacion(precios, cantidades);
    
    return {
        totalVentas,
        promedioVenta: parseFloat(promedioVenta.toFixed(2)),
        desvioEstandar: parseFloat(desvioEstandar.toFixed(2)),
        ventasPorDia,
        productoMasVendido,
        correlacionPrecioCantidad: parseFloat(correlacionPrecioCantidad.toFixed(4))
    };
}

function calcularCorrelacion(x, y) {
    const n = x.length;
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((acc, val, i) => acc + val * y[i], 0);
    const sumX2 = x.reduce((acc, val) => acc + val * val, 0);
    const sumY2 = y.reduce((acc, val) => acc + val * val, 0);
    
    const numerator = n * sumXY - sumX * sumY;
    const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
    
    return denominator === 0 ? 0 : numerator / denominator;
}

module.exports = { calcularEstadisticas, calcularCorrelacion };