// app.js - Base de datos local para E-commerce Estadística II

// ===== BASE DE DATOS LOCAL =====
let baseDeDatos = {
    ventas: JSON.parse(localStorage.getItem('ventas')) || [],
    productos: JSON.parse(localStorage.getItem('productos')) || [
        { id: 1, nombre: "Laptop Gamer", precio: 1200, stock: 15, categoria: "Tecnología" },
        { id: 2, nombre: "Smartphone", precio: 800, stock: 30, categoria: "Tecnología" },
        { id: 3, nombre: "Auriculares Bluetooth", precio: 150, stock: 50, categoria: "Audio" },
        { id: 4, nombre: "Tablet", precio: 450, stock: 20, categoria: "Tecnología" },
        { id: 5, nombre: "Smartwatch", precio: 300, stock: 25, categoria: "Tecnología" },
        { id: 6, nombre: "Teclado Mecánico", precio: 120, stock: 40, categoria: "Periféricos" },
        { id: 7, nombre: "Mouse Inalámbrico", precio: 80, stock: 60, categoria: "Periféricos" },
        { id: 8, nombre: "Monitor 24\"", precio: 350, stock: 18, categoria: "Tecnología" }
    ],
    clientes: JSON.parse(localStorage.getItem('clientes')) || [
        { id: 1, nombre: "Ana García", email: "ana@email.com", edad: 28, zona: "Norte" },
        { id: 2, nombre: "Carlos López", email: "carlos@email.com", edad: 35, zona: "Sur" },
        { id: 3, nombre: "María Rodríguez", email: "maria@email.com", edad: 42, zona: "Este" },
        { id: 4, nombre: "Juan Martínez", email: "juan@email.com", edad: 31, zona: "Oeste" },
        { id: 5, nombre: "Laura Fernández", email: "laura@email.com", edad: 26, zona: "Norte" },
        { id: 6, nombre: "Diego Silva", email: "diego@email.com", edad: 38, zona: "Sur" }
    ],
    metodosPago: [
        { id: 1, nombre: "Tarjeta Crédito" },
        { id: 2, nombre: "Tarjeta Débito" },
        { id: 3, nombre: "Efectivo" },
        { id: 4, nombre: "Transferencia" }
    ]
};

// ===== FUNCIONES DE PERSISTENCIA =====
function guardarEnLocalStorage() {
    localStorage.setItem('ventas', JSON.stringify(baseDeDatos.ventas));
    localStorage.setItem('productos', JSON.stringify(baseDeDatos.productos));
    localStorage.setItem('clientes', JSON.stringify(baseDeDatos.clientes));
}

function inicializarDatosEjemplo() {
    // Si no hay ventas, crear algunas de ejemplo
    if (baseDeDatos.ventas.length === 0) {
        const ventasEjemplo = [
            { id: 1, fecha: '2024-01-15', clienteId: 1, productoId: 1, cantidad: 1, total: 1200, metodoPagoId: 1 },
            { id: 2, fecha: '2024-01-16', clienteId: 2, productoId: 2, cantidad: 2, total: 1600, metodoPagoId: 2 },
            { id: 3, fecha: '2024-01-17', clienteId: 3, productoId: 3, cantidad: 1, total: 150, metodoPagoId: 3 },
            { id: 4, fecha: '2024-01-18', clienteId: 4, productoId: 4, cantidad: 1, total: 450, metodoPagoId: 4 },
            { id: 5, fecha: '2024-01-19', clienteId: 5, productoId: 5, cantidad: 1, total: 300, metodoPagoId: 1 },
            { id: 6, fecha: '2024-01-20', clienteId: 6, productoId: 6, cantidad: 3, total: 360, metodoPagoId: 2 },
            { id: 7, fecha: '2024-01-21', clienteId: 1, productoId: 7, cantidad: 2, total: 160, metodoPagoId: 3 },
            { id: 8, fecha: '2024-01-22', clienteId: 2, productoId: 8, cantidad: 1, total: 350, metodoPagoId: 4 }
        ];
        baseDeDatos.ventas = ventasEjemplo;
        guardarEnLocalStorage();
    }
}

// ===== FUNCIONES DE LA INTERFAZ =====
function showTab(tabName) {
    // Ocultar todas las pestañas
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(tab => tab.classList.remove('active'));
    
    // Remover active de todas las pestañas
    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(tab => tab.classList.remove('active'));
    
    // Mostrar pestaña seleccionada
    document.getElementById(tabName).classList.add('active');
    
    // Activar tab clickeado
    event.target.classList.add('active');
    
    // Cargar datos específicos de cada pestaña
    switch(tabName) {
        case 'productos':
            cargarProductos();
            break;
        case 'clientes':
            cargarClientes();
            break;
        case 'estadisticas':
            cargarEstadisticasAvanzadas();
            break;
        case 'graficos':
            cargarGraficos();
            break;
    }
}

function limpiarFormulario() {
    document.getElementById('formVenta').reset();
    document.getElementById('mensajeVenta').innerHTML = '';
}

// ===== INICIALIZACIÓN =====
document.addEventListener('DOMContentLoaded', function() {
    inicializarDatosEjemplo();
    cargarSelects();
    cargarDashboard();
    cargarVentasRecientes();
});

function cargarSelects() {
    const selectCliente = document.getElementById('cliente');
    const selectProducto = document.getElementById('producto');
    
    // Limpiar selects
    selectCliente.innerHTML = '<option value="">Seleccionar cliente...</option>';
    selectProducto.innerHTML = '<option value="">Seleccionar producto...</option>';
    
    // Cargar clientes
    baseDeDatos.clientes.forEach(cliente => {
        const option = document.createElement('option');
        option.value = cliente.id;
        option.textContent = cliente.nombre;
        selectCliente.appendChild(option);
    });
    
    // Cargar productos
    baseDeDatos.productos.forEach(producto => {
        const option = document.createElement('option');
        option.value = producto.id;
        option.textContent = `${producto.nombre} - $${producto.precio}`;
        selectProducto.appendChild(option);
    });
}

// ===== GESTIÓN DE VENTAS =====
document.getElementById('formVenta').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const clienteId = parseInt(document.getElementById('cliente').value);
    const productoId = parseInt(document.getElementById('producto').value);
    const cantidad = parseInt(document.getElementById('cantidad').value);
    const metodoPagoId = parseInt(document.getElementById('metodoPago').value);
    
    // Validaciones
    if (!clienteId || !productoId || !cantidad || !metodoPagoId) {
        mostrarMensaje('Por favor complete todos los campos', 'error');
        return;
    }
    
    const producto = baseDeDatos.productos.find(p => p.id === productoId);
    if (!producto) {
        mostrarMensaje('Producto no encontrado', 'error');
        return;
    }
    
    if (cantidad > producto.stock) {
        mostrarMensaje(`Stock insuficiente. Stock disponible: ${producto.stock}`, 'error');
        return;
    }
    
    // Crear nueva venta
    const nuevaVenta = {
        id: baseDeDatos.ventas.length > 0 ? Math.max(...baseDeDatos.ventas.map(v => v.id)) + 1 : 1,
        fecha: new Date().toISOString().split('T')[0],
        clienteId: clienteId,
        productoId: productoId,
        cantidad: cantidad,
        total: producto.precio * cantidad,
        metodoPagoId: metodoPagoId
    };
    
    // Actualizar stock
    producto.stock -= cantidad;
    
    // Guardar venta
    baseDeDatos.ventas.push(nuevaVenta);
    guardarEnLocalStorage();
    
    mostrarMensaje('Venta registrada exitosamente!', 'exito');
    limpiarFormulario();
    cargarDashboard();
    cargarVentasRecientes();
    cargarSelects(); // Para actualizar stock en los selects
});

function mostrarMensaje(mensaje, tipo) {
    const divMensaje = document.getElementById('mensajeVenta');
    divMensaje.textContent = mensaje;
    divMensaje.className = `mensaje ${tipo}`;
    
    setTimeout(() => {
        divMensaje.textContent = '';
        divMensaje.className = 'mensaje';
    }, 5000);
}

// ===== CARGA DE DATOS EN TABLAS =====
function cargarProductos() {
    const tbody = document.querySelector('#tablaProductos tbody');
    tbody.innerHTML = '';
    
    baseDeDatos.productos.forEach(producto => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${producto.id}</td>
            <td>${producto.nombre}</td>
            <td>$${producto.precio}</td>
            <td>${producto.stock}</td>
            <td>${producto.categoria}</td>
        `;
        tbody.appendChild(tr);
    });
}

function cargarClientes() {
    const tbody = document.querySelector('#tablaClientes tbody');
    tbody.innerHTML = '';
    
    baseDeDatos.clientes.forEach(cliente => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${cliente.id}</td>
            <td>${cliente.nombre}</td>
            <td>${cliente.email}</td>
            <td>${cliente.edad}</td>
            <td>${cliente.zona}</td>
        `;
        tbody.appendChild(tr);
    });
}

function cargarVentasRecientes() {
    const tbody = document.querySelector('#tablaVentas tbody');
    tbody.innerHTML = '';
    
    const ventasOrdenadas = [...baseDeDatos.ventas].sort((a, b) => b.id - a.id).slice(0, 10);
    
    ventasOrdenadas.forEach(venta => {
        const cliente = baseDeDatos.clientes.find(c => c.id === venta.clienteId);
        const producto = baseDeDatos.productos.find(p => p.id === venta.productoId);
        const metodoPago = baseDeDatos.metodosPago.find(m => m.id === venta.metodoPagoId);
        
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${venta.id}</td>
            <td>${venta.fecha}</td>
            <td>${cliente ? cliente.nombre : 'N/A'}</td>
            <td>${producto ? producto.nombre : 'N/A'}</td>
            <td>${venta.cantidad}</td>
            <td>$${venta.total}</td>
            <td>${metodoPago ? metodoPago.nombre : 'N/A'}</td>
        `;
        tbody.appendChild(tr);
    });
}

// ===== DASHBOARD Y ESTADÍSTICAS =====
function cargarDashboard() {
    // Total ventas
    const totalVentas = baseDeDatos.ventas.length;
    document.getElementById('totalVentas').textContent = totalVentas;
    
    // Promedio por venta
    const promedio = baseDeDatos.ventas.length > 0 ? 
        baseDeDatos.ventas.reduce((sum, venta) => sum + venta.total, 0) / baseDeDatos.ventas.length : 0;
    document.getElementById('promedioVenta').textContent = `$${promedio.toFixed(2)}`;
    
    // Producto más vendido
    const ventasPorProducto = {};
    baseDeDatos.ventas.forEach(venta => {
        ventasPorProducto[venta.productoId] = (ventasPorProducto[venta.productoId] || 0) + venta.cantidad;
    });
    
    let productoTopId = null;
    let maxVentas = 0;
    Object.keys(ventasPorProducto).forEach(productoId => {
        if (ventasPorProducto[productoId] > maxVentas) {
            maxVentas = ventasPorProducto[productoId];
            productoTopId = parseInt(productoId);
        }
    });
    
    const productoTop = baseDeDatos.productos.find(p => p.id === productoTopId);
    document.getElementById('productoTop').textContent = productoTop ? productoTop.nombre : '-';
    
    // Desvío estándar
    const montos = baseDeDatos.ventas.map(v => v.total);
    const desvio = calcularDesvioEstandar(montos);
    document.getElementById('desvioEstandar').textContent = desvio.toFixed(2);
}

function cargarEstadisticasAvanzadas() {
    // Medias y promedios
    const ventasPorDia = agruparVentasPorDia();
    const promedioVentasDia = Object.keys(ventasPorDia).length > 0 ? 
        Object.values(ventasPorDia).reduce((a, b) => a + b, 0) / Object.keys(ventasPorDia).length : 0;
    document.getElementById('promedioVentasDia').textContent = promedioVentasDia.toFixed(1);
    
    const ventasPorProducto = agruparVentasPorProducto();
    const promedioVentasProducto = Object.keys(ventasPorProducto).length > 0 ? 
        Object.values(ventasPorProducto).reduce((a, b) => a + b, 0) / Object.keys(ventasPorProducto).length : 0;
    document.getElementById('promedioVentasProducto').textContent = promedioVentasProducto.toFixed(1);
    
    const ventasPorCliente = agruparVentasPorCliente();
    const promedioVentasCliente = Object.keys(ventasPorCliente).length > 0 ? 
        Object.values(ventasPorCliente).reduce((a, b) => a + b, 0) / Object.keys(ventasPorCliente).length : 0;
    document.getElementById('promedioVentasCliente').textContent = promedioVentasCliente.toFixed(1);
    
    const montoPromedioDia = baseDeDatos.ventas.length > 0 ? 
        baseDeDatos.ventas.reduce((sum, venta) => sum + venta.total, 0) / Object.keys(ventasPorDia).length : 0;
    document.getElementById('promedioMontoDia').textContent = `$${montoPromedioDia.toFixed(2)}`;
    
    // Desvíos estándar
    const ventasDiarias = Object.values(ventasPorDia);
    document.getElementById('desvioVentasDiarias').textContent = calcularDesvioEstandar(ventasDiarias).toFixed(2);
    
    const montosVenta = baseDeDatos.ventas.map(v => v.total);
    document.getElementById('desvioMontosVenta').textContent = calcularDesvioEstandar(montosVenta).toFixed(2);
    
    // Coeficiente de variación
    const mediaMontos = montosVenta.length > 0 ? montosVenta.reduce((a, b) => a + b) / montosVenta.length : 0;
    const coefVariacion = mediaMontos > 0 ? (calcularDesvioEstandar(montosVenta) / mediaMontos) * 100 : 0;
    document.getElementById('coefVariacion').textContent = `${coefVariacion.toFixed(1)}%`;
    
    // Correlación
    const correlacion = calcularCorrelacionPrecioCantidad();
    document.getElementById('correlacionPrecioCantidad').textContent = correlacion.toFixed(3);
    
    let interpretacion = '-';
    if (Math.abs(correlacion) > 0.7) interpretacion = 'Correlación fuerte';
    else if (Math.abs(correlacion) > 0.3) interpretacion = 'Correlación moderada';
    else interpretacion = 'Correlación débil';
    
    if (correlacion > 0) interpretacion += ' positiva';
    else if (correlacion < 0) interpretacion += ' negativa';
    
    document.getElementById('interpretacionCorrelacion').textContent = interpretacion;
    
    // Ventas por método de pago
    cargarVentasPorMetodoPago();
    
    // Ventas por día de la semana
    cargarVentasPorDiaSemana();
}

// ===== FUNCIONES ESTADÍSTICAS =====
function calcularDesvioEstandar(array) {
    if (array.length === 0) return 0;
    
    const mean = array.reduce((a, b) => a + b) / array.length;
    const squaredDiffs = array.map(value => Math.pow(value - mean, 2));
    const variance = squaredDiffs.reduce((a, b) => a + b) / array.length;
    
    return Math.sqrt(variance);
}

function calcularCorrelacionPrecioCantidad() {
    const precios = [];
    const cantidades = [];
    
    baseDeDatos.ventas.forEach(venta => {
        const producto = baseDeDatos.productos.find(p => p.id === venta.productoId);
        if (producto) {
            precios.push(producto.precio);
            cantidades.push(venta.cantidad);
        }
    });
    
    if (precios.length === 0) return 0;
    
    const meanPrecio = precios.reduce((a, b) => a + b) / precios.length;
    const meanCantidad = cantidades.reduce((a, b) => a + b) / cantidades.length;
    
    let numerator = 0;
    let denomPrecio = 0;
    let denomCantidad = 0;
    
    for (let i = 0; i < precios.length; i++) {
        numerator += (precios[i] - meanPrecio) * (cantidades[i] - meanCantidad);
        denomPrecio += Math.pow(precios[i] - meanPrecio, 2);
        denomCantidad += Math.pow(cantidades[i] - meanCantidad, 2);
    }
    
    return numerator / Math.sqrt(denomPrecio * denomCantidad);
}

function agruparVentasPorDia() {
    const ventasPorDia = {};
    baseDeDatos.ventas.forEach(venta => {
        ventasPorDia[venta.fecha] = (ventasPorDia[venta.fecha] || 0) + 1;
    });
    return ventasPorDia;
}

function agruparVentasPorProducto() {
    const ventasPorProducto = {};
    baseDeDatos.ventas.forEach(venta => {
        ventasPorProducto[venta.productoId] = (ventasPorProducto[venta.productoId] || 0) + venta.cantidad;
    });
    return ventasPorProducto;
}

function agruparVentasPorCliente() {
    const ventasPorCliente = {};
    baseDeDatos.ventas.forEach(venta => {
        ventasPorCliente[venta.clienteId] = (ventasPorCliente[venta.clienteId] || 0) + 1;
    });
    return ventasPorCliente;
}

function cargarVentasPorMetodoPago() {
    const ventasPorMetodo = {};
    baseDeDatos.ventas.forEach(venta => {
        ventasPorMetodo[venta.metodoPagoId] = (ventasPorMetodo[venta.metodoPagoId] || 0) + 1;
    });
    
    const container = document.getElementById('ventasMetodoPago');
    container.innerHTML = '';
    
    Object.keys(ventasPorMetodo).forEach(metodoId => {
        const metodo = baseDeDatos.metodosPago.find(m => m.id === parseInt(metodoId));
        const div = document.createElement('div');
        div.className = 'detalle-item';
        div.innerHTML = `
            <span>${metodo ? metodo.nombre : 'Desconocido'}</span>
            <strong>${ventasPorMetodo[metodoId]} ventas</strong>
        `;
        container.appendChild(div);
    });
}

function cargarVentasPorDiaSemana() {
    const diasSemana = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const ventasPorDia = {};
    
    baseDeDatos.ventas.forEach(venta => {
        const fecha = new Date(venta.fecha);
        const dia = fecha.getDay();
        ventasPorDia[dia] = (ventasPorDia[dia] || 0) + 1;
    });
    
    const container = document.getElementById('ventasDiaSemana');
    container.innerHTML = '';
    
    diasSemana.forEach((dia, index) => {
        const div = document.createElement('div');
        div.className = 'detalle-item';
        div.innerHTML = `
            <span>${dia}</span>
            <strong>${ventasPorDia[index] || 0} ventas</strong>
        `;
        container.appendChild(div);
    });
}

// ===== GRÁFICOS =====
function cargarGraficos() {
    // Ventas por producto
    const ventasPorProducto = agruparVentasPorProducto();
    const labelsProductos = Object.keys(ventasPorProducto).map(id => {
        const producto = baseDeDatos.productos.find(p => p.id === parseInt(id));
        return producto ? producto.nombre : 'Producto ' + id;
    });
    const dataProductos = Object.values(ventasPorProducto);
    
    new Chart(document.getElementById('graficoVentasProducto'), {
        type: 'bar',
        data: {
            labels: labelsProductos,
            datasets: [{
                label: 'Cantidad Vendida',
                data: dataProductos,
                backgroundColor: 'rgba(54, 162, 235, 0.8)',
                borderColor: 'rgba(54, 162, 235, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Ventas por Producto'
                }
            }
        }
    });
    
    // Ventas por categoría
    const ventasPorCategoria = {};
    baseDeDatos.ventas.forEach(venta => {
        const producto = baseDeDatos.productos.find(p => p.id === venta.productoId);
        if (producto) {
            ventasPorCategoria[producto.categoria] = (ventasPorCategoria[producto.categoria] || 0) + venta.cantidad;
        }
    });
    
    new Chart(document.getElementById('graficoVentasCategoria'), {
        type: 'pie',
        data: {
            labels: Object.keys(ventasPorCategoria),
            datasets: [{
                data: Object.values(ventasPorCategoria),
                backgroundColor: [
                    'rgba(255, 99, 132, 0.8)',
                    'rgba(54, 162, 235, 0.8)',
                    'rgba(255, 206, 86, 0.8)',
                    'rgba(75, 192, 192, 0.8)',
                    'rgba(153, 102, 255, 0.8)'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Ventas por Categoría'
                }
            }
        }
    });
    
    // Ventas por día
    const ventasPorDia = agruparVentasPorDia();
    const sortedDates = Object.keys(ventasPorDia).sort();
    const last7Dates = sortedDates.slice(-7);
    
    new Chart(document.getElementById('graficoVentasDia'), {
        type: 'line',
        data: {
            labels: last7Dates,
            datasets: [{
                label: 'Ventas por Día',
                data: last7Dates.map(date => ventasPorDia[date]),
                borderColor: 'rgba(75, 192, 192, 1)',
                backgroundColor: 'rgba(75, 192, 192, 0.2)',
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Ventas por Día (Últimos 7 días)'
                }
            }
        }
    });
    
    // Correlación Precio vs Cantidad
    const precios = [];
    const cantidades = [];
    
    baseDeDatos.ventas.forEach(venta => {
        const producto = baseDeDatos.productos.find(p => p.id === venta.productoId);
        if (producto) {
            precios.push(producto.precio);
            cantidades.push(venta.cantidad);
        }
    });
    
    new Chart(document.getElementById('graficoCorrelacion'), {
        type: 'scatter',
        data: {
            datasets: [{
                label: 'Precio vs Cantidad',
                data: precios.map((precio, index) => ({
                    x: precio,
                    y: cantidades[index]
                })),
                backgroundColor: 'rgba(255, 99, 132, 0.8)'
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Correlación: Precio vs Cantidad Vendida'
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Precio ($)'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: 'Cantidad Vendida'
                    }
                }
            }
        }
    });
    
    // Ventas por método de pago
    const ventasPorMetodo = {};
    baseDeDatos.ventas.forEach(venta => {
        ventasPorMetodo[venta.metodoPagoId] = (ventasPorMetodo[venta.metodoPagoId] || 0) + 1;
    });
    
    const labelsMetodos = Object.keys(ventasPorMetodo).map(id => {
        const metodo = baseDeDatos.metodosPago.find(m => m.id === parseInt(id));
        return metodo ? metodo.nombre : 'Método ' + id;
    });
    
    new Chart(document.getElementById('graficoMetodoPago'), {
        type: 'doughnut',
        data: {
            labels: labelsMetodos,
            datasets: [{
                data: Object.values(ventasPorMetodo),
                backgroundColor: [
                    'rgba(255, 99, 132, 0.8)',
                    'rgba(54, 162, 235, 0.8)',
                    'rgba(255, 206, 86, 0.8)',
                    'rgba(75, 192, 192, 0.8)'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: 'Ventas por Método de Pago'
                }
            }
        }
    });
}

// ===== BÚSQUEDA =====
function buscarProductos() {
    const busqueda = document.getElementById('buscarProducto').value.toLowerCase();
    const productosFiltrados = baseDeDatos.productos.filter(producto => 
        producto.nombre.toLowerCase().includes(busqueda)
    );
    
    const tbody = document.querySelector('#tablaProductos tbody');
    tbody.innerHTML = '';
    
    productosFiltrados.forEach(producto => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${producto.id}</td>
            <td>${producto.nombre}</td>
            <td>$${producto.precio}</td>
            <td>${producto.stock}</td>
            <td>${producto.categoria}</td>
        `;
        tbody.appendChild(tr);
    });
}