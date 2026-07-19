<?php
/**
 * FoodNexus - Edit Food Donation Posting
 */
require_once 'config.php';
check_login('donor');

$donor_id = $_SESSION['user_id'];
$error_message = "";
$donation_id = $_GET['id'] ?? null;

if (!$donation_id) {
    redirect('donor_dashboard.php');
}

// Fetch the donation and verify ownership
try {
    $stmt = $conn->prepare("SELECT * FROM `food_donation` WHERE `donation_id` = ? AND `donor_id` = ?");
    $stmt->execute([$donation_id, $donor_id]);
    $donation = $stmt->fetch();

    if (!$donation) {
        // Not found or not owned by this donor
        redirect('donor_dashboard.php');
    }

    if ($donation['status'] !== 'Available') {
        // Cannot edit once assigned or completed
        redirect('donor_dashboard.php?error_status=1');
    }
} catch (PDOException $e) {
    die("Database Error: " . $e->getMessage());
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $food_name = sanitize_input($_POST['food_name'] ?? '');
    $category = sanitize_input($_POST['category'] ?? '');
    $quantity = sanitize_input($_POST['quantity'] ?? '');
    $expiry_date = sanitize_input($_POST['expiry_date'] ?? '');
    $pickup_address = sanitize_input($_POST['pickup_address'] ?? '');

    if (empty($food_name) || empty($category) || empty($quantity) || empty($expiry_date) || empty($pickup_address)) {
        $error_message = "All fields are required.";
    } elseif (strtotime($expiry_date) < strtotime(date('Y-m-d'))) {
        $error_message = "The expiry date cannot be in the past.";
    } else {
        try {
            $stmt = $conn->prepare("UPDATE `food_donation` SET `food_name` = ?, `category` = ?, `quantity` = ?, `expiry_date` = ?, `pickup_address` = ? WHERE `donation_id` = ? AND `donor_id` = ?");
            $stmt->execute([$food_name, $category, $quantity, $expiry_date, $pickup_address, $donation_id, $donor_id]);

            redirect('donor_dashboard.php?success_edit=1');
        } catch (PDOException $e) {
            $error_message = "Update Failed: " . $e->getMessage();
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
                    <h4 class="fw-bold mb-0"><i class="fa-solid fa-pen-to-square text-success me-2"></i>Edit Donation Posting</h4>
                    <a href="donor_dashboard.php" class="btn btn-sm btn-outline-secondary"><i class="fa-solid fa-arrow-left me-1"></i>Back</a>
                </div>

                <?php if (!empty($error_message)): ?>
                    <div class="alert alert-danger d-flex align-items-center" role="alert">
                        <i class="fa-solid fa-triangle-exclamation fs-5 me-2"></i>
                        <div><?= $error_message ?></div>
                    </div>
                <?php endif; ?>

                <form method="POST" action="edit_donation.php?id=<?= $donation_id ?>">
                    <div class="mb-3">
                        <label class="form-label small fw-bold">Food Name / Items Description</label>
                        <input type="text" name="food_name" class="form-control" value="<?= htmlspecialchars($donation['food_name']) ?>" required>
                    </div>

                    <div class="row g-3 mb-3">
                        <div class="col-md-6">
                            <label class="form-label small fw-bold">Category</label>
                            <select name="category" class="form-select" required>
                                <option value="Cooked Food" <?= $donation['category'] === 'Cooked Food' ? 'selected' : '' ?>>Cooked Food</option>
                                <option value="Raw Ingredients" <?= $donation['category'] === 'Raw Ingredients' ? 'selected' : '' ?>>Raw Ingredients</option>
                                <option value="Packaged Food" <?= $donation['category'] === 'Packaged Food' ? 'selected' : '' ?>>Packaged Food</option>
                                <option value="Bakery" <?= $donation['category'] === 'Bakery' ? 'selected' : '' ?>>Bakery</option>
                                <option value="Dairy Products" <?= $donation['category'] === 'Dairy Products' ? 'selected' : '' ?>>Dairy Products</option>
                                <option value="Other" <?= $donation['category'] === 'Other' ? 'selected' : '' ?>>Other</option>
                            </select>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label small fw-bold">Quantity</label>
                            <input type="text" name="quantity" class="form-control" value="<?= htmlspecialchars($donation['quantity']) ?>" required>
                        </div>
                    </div>

                    <div class="mb-3">
                        <label class="form-label small fw-bold">Expiry/Best Before Date</label>
                        <input type="date" name="expiry_date" class="form-control" value="<?= $donation['expiry_date'] ?>" min="<?= date('Y-m-d') ?>" required>
                    </div>

                    <div class="mb-4">
                        <label class="form-label small fw-bold">Collection / Pickup Address</label>
                        <textarea name="pickup_address" class="form-control" rows="3" required><?= htmlspecialchars($donation['pickup_address']) ?></textarea>
                    </div>

                    <button type="submit" class="btn btn-green w-100 py-2"><i class="fa-solid fa-floppy-disk me-2"></i>Save Changes</button>
                </form>
            </div>
        </div>
    </div>
</div>

<?php include 'footer.php'; ?>
