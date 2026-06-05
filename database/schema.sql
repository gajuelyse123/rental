CREATE DATABASE IF NOT EXISTS VRS;
USE VRS;

CREATE TABLE IF NOT EXISTS users (
  userId INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  gender ENUM('male', 'female', 'other') NOT NULL,
  role ENUM('admin', 'customer') NOT NULL DEFAULT 'customer',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS customers (
  customerId INT AUTO_INCREMENT PRIMARY KEY,
  userId INT NOT NULL UNIQUE,
  full_name VARCHAR(100) NOT NULL,
  national_ID VARCHAR(50) NOT NULL UNIQUE,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(100) NOT NULL,
  address TEXT,
  FOREIGN KEY (userId) REFERENCES users(userId) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS vehicles (
  vehicleId INT AUTO_INCREMENT PRIMARY KEY,
  plate_number VARCHAR(20) NOT NULL UNIQUE,
  brand VARCHAR(50) NOT NULL,
  model VARCHAR(50) NOT NULL,
  year INT NOT NULL,
  vehicle_type VARCHAR(50) NOT NULL,
  purchase_price DECIMAL(12, 2) NOT NULL,
  status ENUM('available', 'unavailable', 'maintenance') NOT NULL DEFAULT 'available',
  createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS reservation_rentals (
  reserveId INT AUTO_INCREMENT PRIMARY KEY,
  customerId INT NOT NULL,
  vehicleId INT NOT NULL,
  recordedBy INT NOT NULL,
  reservation_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  return_date DATE DEFAULT NULL,
  reservation_status ENUM('reserved', 'in_use', 'completed', 'cancelled') NOT NULL DEFAULT 'reserved',
  rental_fee DECIMAL(10, 2) NOT NULL,
  rental_status ENUM('waiting', 'in_progress', 'completed', 'cancelled') NOT NULL DEFAULT 'waiting',
  cancelled_at TIMESTAMP NULL DEFAULT NULL,
  FOREIGN KEY (customerId) REFERENCES customers(customerId) ON DELETE CASCADE,
  FOREIGN KEY (vehicleId) REFERENCES vehicles(vehicleId) ON DELETE CASCADE,
  FOREIGN KEY (recordedBy) REFERENCES users(userId)
);

-- Seed admin account (password: admin123 hashed with bcrypt)
INSERT INTO users (username, password, gender, role)
VALUES ('admin', '$2b$10$wDZJIOrHnOSoXR9Tg7OkgOmllgkXKrIqko4K5uZJUn.RsKI8/7D/2', 'male', 'admin')
ON DUPLICATE KEY UPDATE username = username;

-- Seed sample vehicles
INSERT INTO vehicles (plate_number, brand, model, year, vehicle_type, purchase_price, status) VALUES
('ABC-1234', 'Toyota', 'Camry', 2022, 'Sedan', 25000.00, 'available'),
('XYZ-5678', 'Honda', 'Civic', 2023, 'Sedan', 22000.00, 'available'),
('DEF-9012', 'Ford', 'Mustang', 2021, 'Coupe', 35000.00, 'available'),
('GHI-3456', 'Jeep', 'Wrangler', 2023, 'SUV', 40000.00, 'available'),
('JKL-7890', 'Nissan', 'Altima', 2022, 'Sedan', 24000.00, 'available')
ON DUPLICATE KEY UPDATE plate_number = plate_number;
