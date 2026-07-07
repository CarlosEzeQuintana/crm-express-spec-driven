CREATE DATABASE IF NOT EXISTS customer_manage;

USE customer_manage;

CREATE TABLE IF NOT EXISTS customers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  address VARCHAR(255) NOT NULL,
  salary DECIMAL(10, 2) NOT NULL
);

CREATE TABLE IF NOT EXISTS interactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_id INT NOT NULL,
  description TEXT NOT NULL,
  interaction_date DATE NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);
