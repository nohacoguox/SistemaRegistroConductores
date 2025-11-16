-- Crear la base de datos (si no existe)
-- En muchos entornos, necesitarás crear la base de datos por separado.
-- Ejemplo: CREATE DATABASE transportista;

-- Conectarse a la base de datos 'transportista' antes de correr el siguiente comando.

-- Crear la tabla de conductores
CREATE TABLE conductores (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    apellido VARCHAR(50) NOT NULL,
    licencia VARCHAR(20) UNIQUE NOT NULL,
    telefono VARCHAR(15),
    fecha_registro DATE NOT NULL DEFAULT CURRENT_DATE
);

-- Insertar algunos datos de ejemplo (opcional)
INSERT INTO conductores (nombre, apellido, licencia, telefono) VALUES
('Juan', 'Pérez', 'GT123456', '555-1234'),
('Ana', 'Gomez', 'GT654321', '555-5678'),
('Luis', 'Martinez', 'GT789012', '555-9012');
