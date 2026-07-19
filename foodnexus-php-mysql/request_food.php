<?php
/**
 * FoodNexus - Process Food Request Action Handler
 */
require_once 'config.php';
check_login('receiver');

$receiver_id = $_SESSION['user_id'];
$donation_id = $_GET['id'] ?? null;

if ($donation_id) {
    try {
        // Step 1: Verify the donation still exists and is 'Available'
        $stmt = $conn->prepare("SELECT * FROM `food_donation` WHERE `donation_id` = ? AND `status` = 'Available' AND `expiry_date` >= CURDATE()");
        $stmt->execute([$donation_id]);
        $donation = $stmt->fetch();

        if ($donation) {
            // Step 2: Check if this receiver has already requested this exact donation
            $check_req = $conn->prepare("SELECT COUNT(*) FROM `food_request` WHERE `donation_id` = ? AND `receiver_id` = ? AND `status` IN ('Pending', 'Approved')");
            $check_req->execute([$donation_id, $receiver_id]);
            $already_requested = $check_req->fetchColumn();

            if ($already_requested == 0) {
                // Step 3: Insert request within a database Transaction block (demonstrating safe transactions)
                $conn->beginTransaction();
                
                $ins_req = $conn->prepare("INSERT INTO `food_request` (`donation_id`, `receiver_id`, `request_date`, `status`, `remarks`) VALUES (?, ?, NOW(), 'Pending', 'Automatic request submitted via Receiver Portal.')");
                $ins_req->execute([$donation_id, $receiver_id]);
                
                $conn->commit();
                
                redirect('receiver_dashboard.php?request_success=1');
            } else {
                // Already requested
                redirect('receiver_dashboard.php?already_requested=1');
            }
        } else {
            // Food not available or expired
            redirect('receiver_dashboard.php?unavailable=1');
        }

    } catch (PDOException $e) {
        if ($conn->inTransaction()) {
            $conn->rollBack();
        }
        die("Transaction failed: " . $e->getMessage());
    }
} else {
    redirect('receiver_dashboard.php');
}
?>
