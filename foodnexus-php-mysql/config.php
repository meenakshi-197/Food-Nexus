<?php
/**
 * FoodNexus - Centralized Food Donation and Redistribution Management System
 * Database Configuration and Session Initializer
 */

// Define database connection parameters
define('DB_HOST', 'localhost');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_NAME', 'foodnexus_db');

// Start the session securely if not already started
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

try {
    // Create PDO connection
    $conn = new PDO("mysql:host=" . DB_HOST, DB_USER, DB_PASS);
    
    // Set PDO error mode to exception
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $conn->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    
    // Create database if not exists and select it
    $conn->exec("CREATE DATABASE IF NOT EXISTS `" . DB_NAME . "` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci");
    $conn->exec("USE `" . DB_NAME . "`");
    
} catch (PDOException $e) {
    die("<div style='padding: 20px; font-family: Arial; background-color: #f8d7da; color: #721c24; border: 1px solid #f5c6cb;'>
            <h4>Database Connection Failed!</h4>
            <p>Error: " . htmlspecialchars($e->getMessage()) . "</p>
            <p><strong>Note:</strong> Please make sure that your XAMPP MySQL service is running and configured correctly.</p>
         </div>");
}

/**
 * Clean user input to prevent XSS attacks
 */
function sanitize_input($data) {
    return htmlspecialchars(trim($data), ENT_QUOTES, 'UTF-8');
}

/**
 * Redirect utility function
 */
function redirect($url) {
    header("Location: " . $url);
    exit();
}

/**
 * Helper to check login status and user role
 */
function check_login($role = null) {
    if (!isset($_SESSION['user_id']) || !isset($_SESSION['user_type'])) {
        redirect('login.php');
    }
    if ($role && $_SESSION['user_type'] !== $role) {
        redirect('login.php');
    }
}
?>
