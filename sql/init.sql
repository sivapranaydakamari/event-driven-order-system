CREATE DATABASE IF NOT EXISTS orderdb;

CREATE USER IF NOT EXISTS 'user'@'%' IDENTIFIED BY 'password';
GRANT ALL PRIVILEGES ON orderdb.* TO 'user'@'%';
FLUSH PRIVILEGES;

USE orderdb;

CREATE TABLE orders (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36),
  items JSON,
  status VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE inventory (
  sku VARCHAR(50) PRIMARY KEY,
  name VARCHAR(255),
  stock INT
);

INSERT INTO inventory VALUES
('SKU1', 'Product 1', 50),
('SKU2', 'Product 2', 30),
('SKU3', 'Product 3', 20),
('SKU4', 'Product 4', 10),
('SKU5', 'Product 5', 15);

CREATE TABLE outbox_events (
  id VARCHAR(36) PRIMARY KEY,
  aggregate_type VARCHAR(50),
  aggregate_id VARCHAR(50),
  event_type VARCHAR(50),
  payload JSON,
  processed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE processed_events (
  consumer_id VARCHAR(50),
  event_id VARCHAR(36),
  processed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (consumer_id, event_id)
);