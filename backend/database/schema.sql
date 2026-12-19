CREATE DATABASE IF NOT EXISTS nutritrack;
USE nutritrack;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user','admin') NOT NULL DEFAULT 'user',
  daily_goal INT NOT NULL DEFAULT 2000,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS foods (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(60) DEFAULT 'Other',
  calories_per_100g DECIMAL(7,2) NOT NULL,
  protein DECIMAL(6,2) DEFAULT 0,
  carbs DECIMAL(6,2) DEFAULT 0,
  fat DECIMAL(6,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS meals (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  food_id INT NOT NULL,
  meal_type ENUM('breakfast','lunch','dinner','snack') NOT NULL,
  quantity_g DECIMAL(7,2) NOT NULL,
  calories INT NOT NULL,
  log_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (food_id) REFERENCES foods(id)
);

-- Sample food data (per 100 g): name, category, calories, protein, carbs, fat
INSERT INTO foods (name, category, calories_per_100g, protein, carbs, fat) VALUES
('Roti (Chapati)', 'Bread', 297, 9.0, 50.0, 7.0),
('Naan', 'Bread', 290, 9.0, 50.0, 5.0),
('Paratha', 'Bread', 326, 7.0, 45.0, 13.0),
('White Rice (boiled)', 'Grains', 130, 2.7, 28.0, 0.3),
('Chicken Biryani', 'Main Dish', 165, 8.0, 21.0, 5.5),
('Chicken Karahi', 'Main Dish', 190, 17.0, 4.0, 12.0),
('Daal (Lentils, cooked)', 'Main Dish', 116, 9.0, 20.0, 0.4),
('Aloo Gobi', 'Vegetable', 95, 2.5, 12.0, 4.5),
('Palak Paneer', 'Vegetable', 150, 7.0, 6.0, 11.0),
('Chana Masala', 'Main Dish', 164, 8.0, 27.0, 2.6),
('Seekh Kebab', 'Main Dish', 230, 18.0, 4.0, 16.0),
('Chicken Breast (grilled)', 'Meat', 165, 31.0, 0.0, 3.6),
('Beef (cooked)', 'Meat', 250, 26.0, 0.0, 15.0),
('Egg (boiled)', 'Dairy & Eggs', 155, 13.0, 1.1, 11.0),
('Omelette', 'Dairy & Eggs', 154, 11.0, 0.6, 12.0),
('Milk (full cream)', 'Dairy & Eggs', 61, 3.2, 4.8, 3.3),
('Yogurt (Dahi)', 'Dairy & Eggs', 61, 3.5, 4.7, 3.3),
('Lassi (sweet)', 'Drinks', 75, 2.5, 12.0, 2.0),
('Tea with milk & sugar', 'Drinks', 40, 1.0, 6.0, 1.2),
('Apple', 'Fruit', 52, 0.3, 14.0, 0.2),
('Banana', 'Fruit', 89, 1.1, 23.0, 0.3),
('Mango', 'Fruit', 60, 0.8, 15.0, 0.4),
('Orange', 'Fruit', 47, 0.9, 12.0, 0.1),
('Potato (boiled)', 'Vegetable', 87, 1.9, 20.0, 0.1),
('Samosa', 'Snack', 262, 4.0, 24.0, 17.0),
('Pakora', 'Snack', 280, 6.0, 25.0, 17.0),
('Biscuit (plain)', 'Snack', 450, 6.0, 70.0, 16.0),
('Almonds', 'Snack', 579, 21.0, 22.0, 50.0),
('Pizza (cheese slice)', 'Fast Food', 266, 11.0, 33.0, 10.0),
('Burger (chicken)', 'Fast Food', 250, 14.0, 26.0, 10.0),
('French Fries', 'Fast Food', 312, 3.4, 41.0, 15.0),
('Halwa Puri', 'Breakfast', 380, 5.0, 48.0, 19.0);
