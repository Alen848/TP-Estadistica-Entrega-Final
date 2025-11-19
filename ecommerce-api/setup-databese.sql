-- database-setup.sql
-- Script de creación de base de datos para el sistema e-commerce

CREATE DATABASE IF NOT EXISTS ecommerce_stats;
USE ecommerce_stats;

-- Tabla de categorías
CREATE TABLE categorias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT
);

-- Tabla de productos
CREATE TABLE productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    descripcion TEXT,
    precio_unitario DECIMAL(10, 2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    categoria_id INT,
    activo BOOLEAN DEFAULT TRUE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (categoria_id) REFERENCES categorias(id)
);

-- Tabla de zonas/ciudades
CREATE TABLE zonas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    provincia VARCHAR(100)
);

-- Tabla de clientes
CREATE TABLE clientes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    zona_id INT,
    edad INT,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    activo BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (zona_id) REFERENCES zonas(id)
);

-- Tabla de métodos de pago
CREATE TABLE metodos_pago (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    descripcion VARCHAR(255)
);

-- Tabla principal de ventas
CREATE TABLE ventas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    cliente_id INT NOT NULL,
    producto_id INT NOT NULL,
    cantidad INT NOT NULL,
    precio_unitario DECIMAL(10, 2) NOT NULL,
    total_venta DECIMAL(10, 2) NOT NULL,
    metodo_pago_id INT NOT NULL,
    dia_semana INT,
    mes INT,
    anio INT,
    FOREIGN KEY (cliente_id) REFERENCES clientes(id),
    FOREIGN KEY (producto_id) REFERENCES productos(id),
    FOREIGN KEY (metodo_pago_id) REFERENCES metodos_pago(id)
);

-- DATOS DE EJEMPLO

-- Insertar categorías
INSERT INTO categorias (nombre, descripcion) VALUES
('Electrónicos', 'Dispositivos electrónicos y gadgets'),
('Ropa', 'Prendas de vestir para hombres y mujeres'),
('Hogar', 'Artículos para el hogar y decoración');

-- Insertar métodos de pago
INSERT INTO metodos_pago (nombre, descripcion) VALUES
('Tarjeta Crédito', 'Pago con tarjeta de crédito'),
('Tarjeta Débito', 'Pago con tarjeta de débito'),
('Efectivo', 'Pago en efectivo'),
('Transferencia', 'Transferencia bancaria');

-- Insertar zonas
INSERT INTO zonas (nombre, provincia) VALUES
('CABA', 'Buenos Aires'),
('Zona Norte', 'Buenos Aires'),
('Zona Oeste', 'Buenos Aires'),
('Zona Sur', 'Buenos Aires');

-- Insertar productos
INSERT INTO productos (nombre, descripcion, precio_unitario, stock, categoria_id) VALUES
('Smartphone X', 'Teléfono inteligente última generación', 899.99, 50, 1),
('Laptop Pro', 'Laptop para trabajo y gaming', 1299.99, 30, 1),
('Remera Básica', 'Remera de algodón 100%', 25.50, 100, 2),
('Jeans Clásico', 'Jeans ajustados color azul', 89.99, 75, 2),
('Lámpara LED', 'Lámpara moderna para escritorio', 45.75, 40, 3),
('Auriculares Inalámbricos', 'Auriculares con cancelación de ruido', 199.99, 25, 1);

-- Insertar clientes
INSERT INTO clientes (nombre, apellido, email, zona_id, edad) VALUES
('Juan', 'Pérez', 'juan.perez@email.com', 1, 28),
('María', 'Gómez', 'maria.gomez@email.com', 2, 35),
('Carlos', 'López', 'carlos.lopez@email.com', 3, 42),
('Ana', 'Martínez', 'ana.martinez@email.com', 1, 31),
('Lucía', 'Fernández', 'lucia.fernandez@email.com', 4, 26);

-- Insertar ventas de ejemplo
INSERT INTO ventas (cliente_id, producto_id, cantidad, precio_unitario, total_venta, metodo_pago_id, fecha) VALUES
(1, 1, 1, 899.99, 899.99, 1, '2024-11-01 10:30:00'),
(2, 3, 2, 25.50, 51.00, 2, '2024-11-01 14:15:00'),
(3, 2, 1, 1299.99, 1299.99, 1, '2024-11-02 09:45:00'),
(1, 4, 1, 89.99, 89.99, 3, '2024-11-02 16:20:00'),
(4, 5, 3, 45.75, 137.25, 4, '2024-11-03 11:00:00'),
(5, 6, 1, 199.99, 199.99, 1, '2024-11-03 15:30:00'),
(2, 1, 1, 899.99, 899.99, 2, '2024-11-04 12:00:00'),
(3, 3, 5, 25.50, 127.50, 3, '2024-11-04 17:45:00'),
(1, 6, 2, 199.99, 399.98, 1, '2024-11-05 08:30:00'),
(4, 2, 1, 1299.99, 1299.99, 4, '2024-11-05 14:20:00');

-- Mostrar resumen de datos insertados
SELECT 
    (SELECT COUNT(*) FROM categorias) as total_categorias,
    (SELECT COUNT(*) FROM productos) as total_productos,
    (SELECT COUNT(*) FROM clientes) as total_clientes,
    (SELECT COUNT(*) FROM ventas) as total_ventas,
    (SELECT SUM(total_venta) FROM ventas) as ingreso_total;