<?php
/**
 * FoodNexus - Add Food Donation Posting
 */
require_once 'config.php';
check_login('donor');

$error_message = "";
$success_message = "";
$donor_id = $_SESSION['user_id'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $food_name = sanitize_input($_POST['food_name'] ?? '');
    $category = sanitize_input($_POST['category'] ?? '');
    $quantity = sanitize_input($_POST['quantity'] ?? '');
    $expiry_date = sanitize_input($_POST['expiry_date'] ?? '');
    $pickup_address = sanitize_input($_POST['pickup_address'] ?? '');

    // Validate inputs
    if (empty($food_name) || empty($category) || empty($quantity) || empty($expiry_date) || empty($pickup_address)) {
        $error_message = "All fields are required.";
    } elseif (strtotime($expiry_date) < strtotime(date('Y-m-d'))) {
        $error_message = "The expiry date cannot be in the past.";
    } else {
        try {
            // Insert into food_donation table using PDO prepared statements
            $stmt = $conn->prepare("INSERT INTO `food_donation` (`donor_id`, `food_name`, `category`, `quantity`, `expiry_date`, `pickup_address`, `donation_date`, `status`) VALUES (?, ?, ?, ?, ?, ?, NOW(), 'Available')");
            $stmt->execute([$donor_id, $food_name, $category, $quantity, $expiry_date, $pickup_address]);

            redirect('donor_dashboard.php?success_add=1');
        } catch (PDOException $e) {
            $error_message = "Failed to save donation: " . $e->getMessage();
        }
    }
}

include 'header.php';
?>

<div class="container py-5">
    <div class="row justify-content-center">
        <div class="col-md-7">
            <div class="card border-0 shadow-sm p-4 bg-white" style="border-radius: var(--border-radius-lg);">
                <div class="d-flex justify-content-between align-items-center mb-4">
                    <h4 class="fw-bold mb-0"><i class="fa-solid fa-circle-plus text-success me-2"></i>Post Excess Food</h4>
                    <a href="donor_dashboard.php" class="btn btn-sm btn-outline-secondary"><i class="fa-solid fa-arrow-left me-1"></i>Back to Dashboard</a>
                </div>

                <?php if (!empty($error_message)): ?>
                    <div class="alert alert-danger d-flex align-items-center" role="alert">
                        <i class="fa-solid fa-triangle-exclamation fs-5 me-2"></i>
                        <div><?= $error_message ?></div>
                    </div>
                <?php endif; ?>

                <form method="POST" action="add_donation.php">
                    <div class="mb-3">
                        <label class="form-label small fw-bold">Food Name / Items Description</label>
                        <input type="text" name="food_name" class="form-control" placeholder="e.g. Mixed Rice & Curry, Chocolate Muffins" required>
                    </div>

                    <div class="row g-3 mb-3">
                        <div class="col-md-6">
                            <label class="form-label small fw-bold">Category</label>
                            <select name="category" class="form-select" required>
                                <option value="" selected disabled>Select Category</option>
                                <option value="Cooked Food">Cooked Food</option>
                                <option value="Raw Ingredients">Raw Ingredients</option>
                                <option value="Packaged Food">Packaged Food</option>
                                <option value="Bakery">Bakery</option>
                                <option value="Dairy Products">Dairy Products</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label small fw-bold">Quantity (e.g., servings, weights, count)</label>
                            <input type="text" name="quantity" class="form-control" placeholder="e.g. 30 servings, 10 kg, 24 units" required>
                        </div>
                    </div>

                    <div class="mb-3">
                        <label class="form-label small fw-bold">Expiry/Best Before Date</label>
                        <input type="date" name="expiry_date" class="form-control" min="<?= date('Y-m-d') ?>" required>
                        <span class="text-muted small" style="font-size: 11px;"><i class="fa-solid fa-triangle-exclamation text-warning me-1"></i>Ensure expiry date gives receivers enough time for redistribution.</span>
                    </div>

                    <div class="mb-4">
                        <label class="form-label small fw-bold">Collection / Pickup Address</label>
                        <textarea name="pickup_address" class="form-control" rows="3" required><?= htmlspecialchars($_SESSION['user_address']) ?></textarea>
                        <span class="text-muted small" style="font-size: 11px;">Specify if pickup is from a secondary gate, loading dock, or main entrance.</span>
                    </div>

                    <button type="submit" class="btn btn-green w-100 py-2"><i class="fa-solid fa-check me-2"></i>Publish Donation Post</button>
                </form>
            </div>
        </div>
    </div>
</div>

<?php include 'footer.php'; ?>
