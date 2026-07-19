<?php
/**
 * FoodNexus - Delete Food Donation Action Handler
 */
require_once 'config.php';
check_login('donor');

$donor_id = $_SESSION['user_id'];
$donation_id = $_GET['id'] ?? null;

if ($donation_id) {
    try {
        // Prepare delete query checking both donation ID and donor ID ownership
        $stmt = $conn->prepare("DELETE FROM `food_donation` WHERE `donation_id` = ? AND `donor_id` = ? AND `status` = 'Available'");
        $stmt->execute([$donation_id, $donor_id]);
        
        if ($stmt->rowCount() > 0) {
            redirect('donor_dashboard.php?deleted_success=1');
        } else {
            // Either donation not owned, not found, or status was not 'Available'
            redirect('donor_dashboard.php?delete_failed=1');
        }
    } catch (PDOException $e) {
        die("Database error during deletion: " . $e->getMessage());
    }
} else {
    redirect('donor_dashboard.php');
}
?>
