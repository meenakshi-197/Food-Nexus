<?php
/**
 * FoodNexus - Donor Dashboard
 */
require_once 'config.php';
check_login('donor');

$donor_id = $_SESSION['user_id'];
$success_message = "";
$error_message = "";

// 1. Profile Update Handler
if (isset($_POST['update_profile'])) {
    $name = sanitize_input($_POST['name'] ?? '');
    $phone = sanitize_input($_POST['phone'] ?? '');
    $address = sanitize_input($_POST['address'] ?? '');
    $password = $_POST['password'] ?? '';
    
    if (empty($name) || empty($phone) || empty($address)) {
        $error_message = "Name, phone, and address are required.";
    } else {
        try {
            if (!empty($password)) {
                if (strlen($password) < 6) {
                    $error_message = "Password must be at least 6 characters long.";
                } else {
                    $hashed_pw = password_hash($password, PASSWORD_BCRYPT);
                    $stmt = $conn->prepare("UPDATE `donor` SET `name` = ?, `phone` = ?, `address` = ?, `password` = ? WHERE `donor_id` = ?");
                    $stmt->execute([$name, $phone, $address, $hashed_pw, $donor_id]);
                    $success_message = "Profile and password updated successfully!";
                }
            } else {
                $stmt = $conn->prepare("UPDATE `donor` SET `name` = ?, `phone` = ?, `address` = ? WHERE `donor_id` = ?");
                $stmt->execute([$name, $phone, $address, $donor_id]);
                $success_message = "Profile updated successfully!";
            }
            
            if (empty($error_message)) {
                $_SESSION['user_name'] = $name;
                $_SESSION['user_phone'] = $phone;
                $_SESSION['user_address'] = $address;
            }
        } catch (PDOException $e) {
            $error_message = "Update Failed: " . $e->getMessage();
        }
    }
}

// 2. Account Deletion Handler
if (isset($_POST['delete_account'])) {
    try {
        $stmt = $conn->prepare("DELETE FROM `donor` WHERE `donor_id` = ?");
        $stmt->execute([$donor_id]);
        
        // Destroy session and redirect
        $_SESSION = array();
        session_destroy();
        redirect('index.php?deleted=1');
    } catch (PDOException $e) {
        $error_message = "Failed to delete account: " . $e->getMessage();
    }
}

// 3. Fetch Donations History
$donations = [];
try {
    $stmt = $conn->prepare("SELECT * FROM `food_donation` WHERE `donor_id` = ? ORDER BY `created_at` DESC");
    $stmt->execute([$donor_id]);
    $donations = $stmt->fetchAll();
} catch (PDOException $e) {
    $error_message = "Failed to load donations: " . $e->getMessage();
}

include 'header.php';
?>

<div class="container py-5">
    <div class="row g-4">
        <!-- Sidebar: View/Update Profile -->
        <div class="col-lg-4">
            <div class="card border-0 shadow-sm p-4 bg-white mb-4" style="border-radius: var(--border-radius-lg);">
                <h5 class="fw-bold mb-4"><i class="fa-solid fa-user-gear text-success me-2"></i>My Profile</h5>
                
                <?php if (!empty($success_message)): ?>
                    <div class="alert alert-success small py-2 mb-3" role="alert">
                        <?= $success_message ?>
                    </div>
                <?php endif; ?>
                
                <?php if (!empty($error_message)): ?>
                    <div class="alert alert-danger small py-2 mb-3" role="alert">
                        <?= $error_message ?>
                    </div>
                <?php endif; ?>

                <form method="POST" action="donor_dashboard.php">
                    <div class="mb-3">
                        <label class="form-label small fw-bold text-muted">Email Address</label>
                        <input type="text" class="form-control bg-light" value="<?= htmlspecialchars($_SESSION['user_email']) ?>" disabled>
                    </div>
                    <div class="mb-3">
                        <label class="form-label small fw-bold">Full Name</label>
                        <input type="text" name="name" class="form-control" value="<?= htmlspecialchars($_SESSION['user_name']) ?>" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label small fw-bold">Phone Number</label>
                        <input type="text" name="phone" class="form-control" value="<?= htmlspecialchars($_SESSION['user_phone']) ?>" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label small fw-bold">Pickup Address</label>
                        <textarea name="address" class="form-control" rows="3" required><?= htmlspecialchars($_SESSION['user_address']) ?></textarea>
                    </div>
                    <div class="mb-4">
                        <label class="form-label small fw-bold">Update Password <span class="text-muted small fw-normal">(Leave blank to keep current)</span></label>
                        <input type="password" name="password" class="form-control" placeholder="New Password">
                    </div>
                    
                    <button type="submit" name="update_profile" class="btn btn-green w-100 mb-3"><i class="fa-solid fa-user-check me-2"></i>Update Profile</button>
                </form>

                <hr>

                <!-- Delete Account Trigger -->
                <button class="btn btn-outline-danger w-100 btn-sm" data-bs-toggle="modal" data-bs-target="#deleteModal">
                    <i class="fa-solid fa-trash-can me-2"></i>Delete Account
                </button>
            </div>
        </div>

        <!-- Main Content Area: Donations Management -->
        <div class="col-lg-8">
            <div class="card border-0 shadow-sm p-4 bg-white" style="border-radius: var(--border-radius-lg);">
                <div class="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h4 class="fw-bold mb-1"><i class="fa-solid fa-clipboard-list text-success me-2"></i>Donation Management</h4>
                        <p class="text-muted small mb-0">List and track your posted surplus foods</p>
                    </div>
                    <a href="add_donation.php" class="btn btn-orange"><i class="fa-solid fa-circle-plus me-2"></i>Add Food Donation</a>
                </div>

                <!-- History Table -->
                <div class="table-responsive">
                    <table class="table table-hover align-middle">
                        <thead class="table-light text-muted small">
                            <tr>
                                <th>Food Details</th>
                                <th>Category</th>
                                <th>Quantity</th>
                                <th>Expiry Date</th>
                                <th class="text-center">Status</th>
                                <th class="text-end">Actions</th>
                            </tr>
                        </thead>
                        <tbody class="small">
                            <?php if (count($donations) === 0): ?>
                                <tr>
                                    <td colspan="6" class="text-center py-5 text-muted">
                                        <i class="fa-solid fa-box-open fs-1 text-light mb-3"></i>
                                        <p class="mb-0">You have not posted any food donations yet.</p>
                                    </td>
                                </tr>
                            <?php else: ?>
                                <?php foreach ($donations as $donation): ?>
                                    <tr>
                                        <td>
                                            <div class="fw-bold"><?= htmlspecialchars($donation['food_name']) ?></div>
                                            <div class="text-muted" style="font-size: 11px;">Posted: <?= date('Y-M-d', strtotime($donation['donation_date'])) ?></div>
                                        </td>
                                        <td><span class="badge bg-light text-dark border"><?= htmlspecialchars($donation['category']) ?></span></td>
                                        <td><strong><?= htmlspecialchars($donation['quantity']) ?></strong></td>
                                        <td>
                                            <?php 
                                                $expired = strtotime($donation['expiry_date']) < time();
                                                echo $expired ? '<span class="text-danger fw-bold">Expired</span>' : date('Y-M-d', strtotime($donation['expiry_date']));
                                            ?>
                                        </td>
                                        <td class="text-center">
                                            <?php if ($donation['status'] === 'Available'): ?>
                                                <span class="badge badge-available">Available</span>
                                            <?php elseif ($donation['status'] === 'Assigned'): ?>
                                                <span class="badge badge-assigned">Assigned</span>
                                            <?php else: ?>
                                                <span class="badge badge-distributed">Distributed</span>
                                            <?php endif; ?>
                                        </td>
                                        <td class="text-end">
                                            <?php if ($donation['status'] === 'Available'): ?>
                                                <a href="edit_donation.php?id=<?= $donation['donation_id'] ?>" class="btn btn-sm btn-outline-secondary me-1" title="Edit"><i class="fa-solid fa-pen-to-square"></i></a>
                                                <a href="delete_donation.php?id=<?= $donation['donation_id'] ?>" class="btn btn-sm btn-outline-danger" onclick="return confirm('Are you sure you want to delete this donation posting? This cannot be undone.');" title="Delete"><i class="fa-solid fa-trash-can"></i></a>
                                            <?php else: ?>
                                                <button class="btn btn-sm btn-light border text-muted" disabled title="Assigned/Distributed items cannot be changed"><i class="fa-solid fa-lock"></i></button>
                                            <?php endif; ?>
                                        </td>
                                    </tr>
                                <?php endforeach; ?>
                            <?php endif; ?>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Account Deletion Confirmation Modal -->
<div class="modal fade" id="deleteModal" tabindex="-1" aria-labelledby="deleteModalLabel" aria-hidden="true">
    <div class="modal-dialog">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title text-danger fw-bold" id="deleteModalLabel"><i class="fa-solid fa-triangle-exclamation me-2"></i>Critical Action Required</h5>
                <button type="button" class="btn-close" data-bs-redirect="modal" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body small text-muted">
                <p>Are you absolutely sure you want to delete your FoodNexus Donor account? This action is irreversible.</p>
                <p><strong>Note:</strong> Deleting your account will immediately delete all your active, assigned, and distributed donation history due to database cascading rules.</p>
            </div>
            <div class="modal-footer">
                <form method="POST" action="donor_dashboard.php">
                    <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Cancel</button>
                    <button type="submit" name="delete_account" class="btn btn-danger btn-sm">Yes, Delete Permanently</button>
                </form>
            </div>
        </div>
    </div>
</div>

<?php include 'footer.php'; ?>
