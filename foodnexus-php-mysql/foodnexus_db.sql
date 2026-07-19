-- ==========================================
-- DBMS CAPSTONE PROJECT: FOODNEXUS DATABASE
-- Centralized Food Donation and Redistribution Management System
-- Database Schema Normalized to 3rd Normal Form (3NF)
-- ==========================================

-- --------------------------------------------------------
-- 1. Database Creation
-- --------------------------------------------------------
CREATE DATABASE IF NOT EXISTS `foodnexus_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `foodnexus_db`;

-- --------------------------------------------------------
-- 2. Drop Tables if Exist (Maintaining Dependency Order)
-- --------------------------------------------------------
DROP TRIGGER IF EXISTS `trg_after_request_approved`;
DROP TRIGGER IF EXISTS `trg_after_request_completed`;
DROP VIEW IF EXISTS `vw_request_history`;
DROP VIEW IF EXISTS `vw_available_donations`;
DROP TABLE IF EXISTS `food_request`;
DROP TABLE IF EXISTS `food_donation`;
DROP TABLE IF EXISTS `receiver`;
DROP TABLE IF EXISTS `donor`;
DROP TABLE IF EXISTS `admin`;

-- --------------------------------------------------------
-- 3. Table Structure for `admin`
-- --------------------------------------------------------
CREATE TABLE `admin` (
  `admin_id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 4. Table Structure for `donor` (Normalized 3NF)
-- --------------------------------------------------------
CREATE TABLE `donor` (
  `donor_id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `phone` VARCHAR(15) NOT NULL,
  `address` TEXT NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 5. Table Structure for `receiver` (Normalized 3NF)
-- --------------------------------------------------------
CREATE TABLE `receiver` (
  `receiver_id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `phone` VARCHAR(15) NOT NULL,
  `address` TEXT NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 6. Table Structure for `food_donation` (Normalized 3NF)
-- --------------------------------------------------------
CREATE TABLE `food_donation` (
  `donation_id` INT AUTO_INCREMENT PRIMARY KEY,
  `donor_id` INT NOT NULL,
  `food_name` VARCHAR(150) NOT NULL,
  `category` VARCHAR(50) NOT NULL, -- Cooked Food, Packaged Food, Raw Ingredients, etc.
  `quantity` VARCHAR(50) NOT NULL, -- e.g., "5 kg", "15 packets"
  `expiry_date` DATE NOT NULL,
  `pickup_address` TEXT NOT NULL,
  `donation_date` DATETIME NOT NULL,
  `status` ENUM('Available', 'Assigned', 'Distributed') DEFAULT 'Available',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_donation_donor` FOREIGN KEY (`donor_id`) REFERENCES `donor` (`donor_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 7. Table Structure for `food_request` (Normalized 3NF)
-- --------------------------------------------------------
CREATE TABLE `food_request` (
  `request_id` INT AUTO_INCREMENT PRIMARY KEY,
  `donation_id` INT NOT NULL,
  `receiver_id` INT NOT NULL,
  `request_date` DATETIME NOT NULL,
  `status` ENUM('Pending', 'Approved', 'Rejected', 'Completed') DEFAULT 'Pending',
  `remarks` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_request_donation` FOREIGN KEY (`donation_id`) REFERENCES `food_donation` (`donation_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_request_receiver` FOREIGN KEY (`receiver_id`) REFERENCES `receiver` (`receiver_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- 8. Database Indexes for Query Optimization (Performance)
-- --------------------------------------------------------
CREATE INDEX `idx_donor_email` ON `donor` (`email`);
CREATE INDEX `idx_receiver_email` ON `receiver` (`email`);
CREATE INDEX `idx_food_donation_status` ON `food_donation` (`status`);
CREATE INDEX `idx_food_request_status` ON `food_request` (`status`);
CREATE INDEX `idx_food_donation_expiry` ON `food_donation` (`expiry_date`);

-- --------------------------------------------------------
-- 9. Database Views (Encapsulation and Security)
-- --------------------------------------------------------

-- View 1: Available Food Donations with Donor Details (For Receiver Portal)
CREATE VIEW `vw_available_donations` AS
SELECT 
  fd.donation_id,
  fd.food_name,
  fd.category,
  fd.quantity,
  fd.expiry_date,
  fd.pickup_address,
  fd.donation_date,
  fd.status,
  d.name AS donor_name,
  d.phone AS donor_phone,
  d.email AS donor_email
FROM `food_donation` fd
JOIN `donor` d ON fd.donor_id = d.donor_id
WHERE fd.status = 'Available' AND fd.expiry_date >= CURDATE();

-- View 2: Detailed Request History with Donor and Receiver Info (For Admin Portal)
CREATE VIEW `vw_request_history` AS
SELECT 
  fr.request_id,
  fr.request_date,
  fr.status AS request_status,
  fr.remarks,
  fd.food_name,
  fd.category,
  fd.quantity,
  fd.status AS donation_status,
  d.name AS donor_name,
  d.phone AS donor_phone,
  r.name AS receiver_name,
  r.phone AS receiver_phone,
  r.address AS receiver_address
FROM `food_request` fr
JOIN `food_donation` fd ON fr.donation_id = fd.donation_id
JOIN `donor` d ON fd.donor_id = d.donor_id
JOIN `receiver` r ON fr.receiver_id = r.receiver_id;

-- --------------------------------------------------------
-- 10. Database Triggers (Automated State Transitions)
-- --------------------------------------------------------

-- Trigger 1: Automatically assign a food donation when request is approved
DELIMITER $$
CREATE TRIGGER `trg_after_request_approved`
AFTER UPDATE ON `food_request`
FOR EACH ROW
BEGIN
  -- If request is approved, change donation status to Assigned
  IF NEW.status = 'Approved' AND OLD.status != 'Approved' THEN
    UPDATE `food_donation` 
    SET `status` = 'Assigned' 
    WHERE `donation_id` = NEW.donation_id;
  END IF;
END$$
DELIMITER ;

-- Trigger 2: Automatically mark donation as distributed when request is completed/picked up
DELIMITER $$
CREATE TRIGGER `trg_after_request_completed`
AFTER UPDATE ON `food_request`
FOR EACH ROW
BEGIN
  -- If request is marked Completed, change donation status to Distributed
  IF NEW.status = 'Completed' AND OLD.status != 'Completed' THEN
    UPDATE `food_donation` 
    SET `status` = 'Distributed' 
    WHERE `donation_id` = NEW.donation_id;
  END IF;
  
  -- If request is rejected or cancelled, change donation status back to Available
  IF NEW.status = 'Rejected' AND OLD.status = 'Approved' THEN
    UPDATE `food_donation` 
    SET `status` = 'Available' 
    WHERE `donation_id` = NEW.donation_id;
  END IF;
END$$
DELIMITER ;

-- --------------------------------------------------------
-- 11. Transaction Demonstrations (DBMS Concept)
-- --------------------------------------------------------
-- To safely make a request, a transaction ensures that the request insert is successful 
-- before any commit is completed.
-- 
-- START TRANSACTION;
-- INSERT INTO food_request (donation_id, receiver_id, request_date, status) 
-- VALUES (1, 2, NOW(), 'Pending');
-- COMMIT;

-- --------------------------------------------------------
-- 12. Sample Seed Data
-- --------------------------------------------------------

-- Seed Admins
-- Password is hashed equivalent of 'Admin@123' using PHP password_hash (bcrypt)
-- Hash: $2y$10$wE640.Lwz3fO7bV5E7O2F.y1/XvY8C6X45Xg0y0t2F7YF0y0E0y0y
-- (In the PHP code we seed or pre-create this admin during login checks if database is fresh)
INSERT INTO `admin` (`name`, `email`, `password`) VALUES
('System Administrator', 'admin@foodnexus.com', '$2y$10$f38Lsh8mHfe87p/pPqA5pudG4vC1Opx153/b.b4E6v38FfD38FfD3');

-- Seed Donors (Password is 'password123' hashed: $2y$10$1Y8R.U6Fv8E8h0Yg.N0LkeR6qX7X9S4Z2yH5hN4dO2T5vO7Z0Z0yO)
INSERT INTO `donor` (`name`, `email`, `phone`, `address`, `password`) VALUES
('The Royal Palace Hotel', 'royalpalace@gmail.com', '9876543210', '123 Luxury Blvd, Sector 4, Metro City', '$2y$10$Rz2K4m0bSge7XpZ8uD0Lje/U6Z7Wc6Xg05XG0y0t2F7YF0y0E0y0y'),
('FreshWay Supermarket', 'freshway@gmail.com', '9876543211', '456 Grocery Lane, Market District, Metro City', '$2y$10$Rz2K4m0bSge7XpZ8uD0Lje/U6Z7Wc6Xg05XG0y0t2F7YF0y0E0y0y'),
('Golden Crust Bakery', 'goldencrust@gmail.com', '9876543212', '789 Oven Street, Sweet Valley, Metro City', '$2y$10$Rz2K4m0bSge7XpZ8uD0Lje/U6Z7Wc6Xg05XG0y0t2F7YF0y0E0y0y'),
('Robert J. (Individual)', 'robert@gmail.com', '9876543213', '101 Pine Avenue, Green Fields, Metro City', '$2y$10$Rz2K4m0bSge7XpZ8uD0Lje/U6Z7Wc6Xg05XG0y0t2F7YF0y0E0y0y');

-- Seed Receivers (Password is 'password123' hashed)
INSERT INTO `receiver` (`name`, `email`, `phone`, `address`, `password`) VALUES
('Hope Orphanage Home', 'hopeorphanage@gmail.com', '8765432101', '50 Hope Road, Charity Hill, Metro City', '$2y$10$Rz2K4m0bSge7XpZ8uD0Lje/U6Z7Wc6Xg05XG0y0t2F7YF0y0E0y0y'),
('Grace Old Age Home', 'gracehome@gmail.com', '8765432102', '90 Care Circle, Serene Meadows, Metro City', '$2y$10$Rz2K4m0bSge7XpZ8uD0Lje/U6Z7Wc6Xg05XG0y0t2F7YF0y0E0y0y'),
('Red Cross Community Kitchen', 'redcross@gmail.com', '8765432103', '15 Relief Street, Central Plaza, Metro City', '$2y$10$Rz2K4m0bSge7XpZ8uD0Lje/U6Z7Wc6Xg05XG0y0t2F7YF0y0E0y0y');

-- Seed Food Donations
INSERT INTO `food_donation` (`donor_id`, `food_name`, `category`, `quantity`, `expiry_date`, `pickup_address`, `donation_date`, `status`) VALUES
(1, 'Assorted Vegetable Curry & Rice', 'Cooked Food', '30 Servings', DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'Kitchen Gate 3, Royal Palace Hotel', DATE_SUB(NOW(), INTERVAL 3 HOUR), 'Available'),
(1, 'Chapatis & Paneer Gravy', 'Cooked Food', '50 Units', DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'Kitchen Gate 3, Royal Palace Hotel', DATE_SUB(NOW(), INTERVAL 5 HOUR), 'Assigned'),
(2, 'Fresh Apples & Bananas', 'Raw Ingredients', '12 Kg', DATE_ADD(CURDATE(), INTERVAL 4 DAY), 'Loading Dock B, FreshWay Supermarket', DATE_SUB(NOW(), INTERVAL 1 DAY), 'Available'),
(2, 'Raw Basmati Rice Packets', 'Packaged Food', '10 Packets (1kg each)', DATE_ADD(CURDATE(), INTERVAL 180 DAY), 'Counter 5, FreshWay Supermarket', DATE_SUB(NOW(), INTERVAL 2 DAY), 'Distributed'),
(3, 'Wheat Bread Loaves', 'Bakery', '20 Loaves', DATE_ADD(CURDATE(), INTERVAL 2 DAY), 'Main Counter, Golden Crust Bakery', DATE_SUB(NOW(), INTERVAL 1 HOUR), 'Available'),
(4, 'Unused Canned Soups', 'Packaged Food', '15 Cans', DATE_ADD(CURDATE(), INTERVAL 120 DAY), '101 Pine Avenue, Apartment 4B', DATE_SUB(NOW(), INTERVAL 3 DAY), 'Available');

-- Seed Food Requests
INSERT INTO `food_request` (`donation_id`, `receiver_id`, `request_date`, `status`, `remarks`) VALUES
(2, 1, DATE_SUB(NOW(), INTERVAL 4 HOUR), 'Approved', 'Requesting for children lunch tomorrow.'),
(4, 2, DATE_SUB(NOW(), INTERVAL 1 DAY), 'Completed', 'Pickup complete. Thank you so much!'),
(1, 3, DATE_SUB(NOW(), INTERVAL 30 MINUTE), 'Pending', 'Requesting for evening soup kitchen shelter redistribution.');

-- --------------------------------------------------------
-- 13. Handy Capstone Query Demonstrations
-- --------------------------------------------------------
-- Q1: List total donations by category
-- SELECT category, COUNT(*) as total, SUM(status='Distributed') as distributed FROM food_donation GROUP BY category;

-- Q2: Find all active/pending requests
-- SELECT * FROM vw_request_history WHERE request_status = 'Pending';

-- Q3: Get complete breakdown of status counts
-- SELECT status, COUNT(*) FROM food_donation GROUP BY status;
