<?php
/**
 * FoodNexus - Receiver Dashboard
 */
require_once 'config.php';
check_login('receiver');

$receiver_id = $_SESSION['user_id'];
$success_message = "";
$error_message = "";

// 1. Handle Profile Update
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
                    $stmt = $conn->prepare("UPDATE `receiver` SET `name` = ?, `phone` = ?, `address` = ?, `password` = ? WHERE `receiver_id` = ?");
                    $stmt->execute([$name, $phone, $address, $hashed_pw, $receiver_id]);
                    $success_message = "Profile and password updated successfully!";
                }
            } else {
                $stmt = $conn->prepare("UPDATE `receiver` SET `name` = ?, `phone` = ?, `address` = ? WHERE `receiver_id` = ?");
                $stmt->execute([$name, $phone, $address, $receiver_id]);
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

// 2. Handle Account Deletion
if (isset($_POST['delete_account'])) {
    try {
        $stmt = $conn->prepare("DELETE FROM `receiver` WHERE `receiver_id` = ?");
        $stmt->execute([$receiver_id]);
        
        // Destroy session and redirect
        $_SESSION = array();
        session_destroy();
        redirect('index.php?deleted=1');
    } catch (PDOException $e) {
        $error_message = "Failed to delete account: " . $e->getMessage();
    }
}

// 3. Fetch Available Donations (excluding ones that are expired or not status='Available')
$available_donations = [];
try {
    // Querying the view created in our database schema!
    $stmt = $conn->query("SELECT * FROM `vw_available_donations` ORDER BY `donation_date` DESC");
    $available_donations = $stmt->fetchAll();
} catch (Exception $e) {
    // Fallback if view doesn't exist yet
    try {
        $stmt = $conn->query("SELECT fd.*, d.name AS donor_name, d.phone AS donor_phone, d.email AS donor_email 
                             FROM `food_donation` fd 
                             JOIN `donor` d ON fd.donor_id = d.donor_id 
                             WHERE fd.status = 'Available' AND fd.expiry_date >= CURDATE() 
                             ORDER BY fd.donation_date DESC");
        $available_donations = $stmt->fetchAll();
    } catch (PDOException $ex) {
        $error_message = "Failed to load available food: " . $ex->getMessage();
    }
}

// 4. Fetch Requests Submitted by this Receiver
$my_requests = [];
try {
    $stmt = $conn->prepare("SELECT fr.*, fd.food_name, fd.category, fd.quantity, d.name AS donor_name, d.phone AS donor_phone 
                            FROM `food_request` fr
                            JOIN `food_donation` fd ON fr.donation_id = fd.donation_id
                            JOIN `donor` d ON fd.donor_id = d.donor_id
                            WHERE fr.receiver_id = ? 
                            ORDER BY fr.request_date DESC");
    $stmt->execute([$receiver_id]);
    $my_requests = $stmt->fetchAll();
} catch (PDOException $e) {
    $error_message = "Failed to load requests: " . $e->getMessage();
}

// Helper list of donation_ids that have pending or approved requests from this receiver to toggle display button
$requested_ids = [];
foreach ($my_requests as $req) {
    if ($req['status'] === 'Pending' || $req['status'] === 'Approved') {
        $requested_ids[] = $req['donation_id'];
    }
}

include 'header.php';
?>

<div class="container py-5">
    <!-- Success/Info Alerts from redirections -->
    <?php if (isset($_GET['request_success'])): ?>
        <div class="alert alert-success alert-dismissible fade show d-flex align-items-center mb-4" role="alert">
            <i class="fa-solid fa-circle-check fs-5 me-2"></i>
            <div>Your food donation request was successfully submitted! The Admin and Donor will review it. Check status in 'My Requests' tab below.</div>
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    <?php endif; ?>

    <div class="row g-4">
        <!-- Sidebar: Profile & Actions -->
        <div class="col-lg-4">
            <div class="card border-0 shadow-sm p-4 bg-white mb-4" style="border-radius: var(--border-radius-lg);">
                <h5 class="fw-bold mb-4"><i class="fa-solid fa-hotel text-warning me-2"></i>Receiver Profile</h5>
                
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

                <form method="POST" action="receiver_dashboard.php">
                    <div class="mb-3">
                        <label class="form-label small fw-bold text-muted">Email Address</label>
                        <input type="text" class="form-control bg-light" value="<?= htmlspecialchars($_SESSION['user_email']) ?>" disabled>
                    </div>
                    <div class="mb-3">
                        <label class="form-label small fw-bold">Organization Name</label>
                        <input type="text" name="name" class="form-control" value="<?= htmlspecialchars($_SESSION['user_name']) ?>" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label small fw-bold">Contact Phone Number</label>
                        <input type="text" name="phone" class="form-control" value="<?= htmlspecialchars($_SESSION['user_phone']) ?>" required>
                    </div>
                    <div class="mb-3">
                        <label class="form-label small fw-bold">Delivery/Redistribution Address</label>
                        <textarea name="address" class="form-control" rows="3" required><?= htmlspecialchars($_SESSION['user_address']) ?></textarea>
                    </div>
                    <div class="mb-4">
                        <label class="form-label small fw-bold">Update Password <span class="text-muted small fw-normal">(Leave blank to keep current)</span></label>
                        <input type="password" name="password" class="form-control" placeholder="New Password">
                    </div>
                    
                    <button type="submit" name="update_profile" class="btn btn-orange w-100 mb-3"><i class="fa-solid fa-user-check me-2"></i>Update Profile</button>
                </form>

                <hr>

                <!-- Delete Account -->
                <button class="btn btn-outline-danger w-100 btn-sm" data-bs-toggle="modal" data-bs-target="#deleteModal">
                    <i class="fa-solid fa-trash-can me-2"></i>Delete Account
                </button>
            </div>
        </div>

        <!-- Main Content Area: Browsing Available Food & Request Tracker -->
        <div class="col-lg-8">
            <!-- Navigation Tabs for dashboard -->
            <ul class="nav nav-pills mb-4 gap-2" id="receiverTabs" role="tablist">
                <li class="nav-item" role="presentation">
                    <button class="nav-link active px-4 py-2" id="browse-tab" data-bs-toggle="pill" data-bs-target="#browsePanel" type="button" role="tab" aria-controls="browsePanel" aria-selected="true">
                        <i class="fa-solid fa-bowl-food me-2"></i>Browse Available Food
                    </button>
                </li>
                <li class="nav-item" role="presentation">
                    <button class="nav-link px-4 py-2" id="requests-tab" data-bs-toggle="pill" data-bs-target="#requestsPanel" type="button" role="tab" aria-controls="requestsPanel" aria-selected="false">
                        <i class="fa-solid fa-heart-circle-check me-2"></i>My Food Requests (<?= count($my_requests) ?>)
                    </button>
                </li>
            </ul>

            <div class="tab-content" id="receiverTabsContent">
                <!-- Tab 1: Available Food Grid -->
                <div class="tab-pane fade show active" id="browsePanel" role="tabpanel" aria-labelledby="browse-tab">
                    <div class="row g-3">
                        <?php if (count($available_donations) === 0): ?>
                            <div class="col-12 text-center py-5 bg-white rounded-4 shadow-sm">
                                <i class="fa-solid fa-circle-info fs-1 text-muted mb-3"></i>
                                <h5 class="fw-bold text-muted">No Available Food Right Now</h5>
                                <p class="text-muted small mb-0">Please check back later. Donors post items throughout the day.</p>
                            </div>
                        <?php else: ?>
                            <?php foreach ($available_donations as $donation): ?>
                                <div class="col-md-6">
                                    <div class="card h-100 border-0 shadow-sm bg-white" style="border-radius: var(--border-radius-lg); overflow: hidden;">
                                        <!-- Card Header: Category & Expiry -->
                                        <div class="p-3 bg-light border-bottom d-flex justify-content-between align-items-center">
                                            <span class="badge bg-success-subtle text-success border border-success-subtle rounded-pill small"><?= htmlspecialchars($donation['category']) ?></span>
                                            <span class="text-muted small" style="font-size: 11px;"><i class="fa-solid fa-clock me-1"></i>Exp: <?= date('M-d', strtotime($donation['expiry_date'])) ?></span>
                                        </div>
                                        
                                        <!-- Card Body -->
                                        <div class="card-body p-4">
                                            <h5 class="fw-bold mb-2 text-dark-color"><?= htmlspecialchars($donation['food_name']) ?></h5>
                                            <div class="mb-3">
                                                <span class="text-muted small d-block">Quantity Available:</span>
                                                <strong class="fs-5 text-gradient"><?= htmlspecialchars($donation['quantity']) ?></strong>
                                            </div>
                                            
                                            <div class="mb-3 small text-muted border-top pt-2">
                                                <div class="mb-1"><i class="fa-solid fa-hotel me-1 text-success"></i> <strong>Donor:</strong> <?= htmlspecialchars($donation['donor_name']) ?></div>
                                                <div class="mb-1"><i class="fa-solid fa-phone me-1 text-success"></i> <strong>Phone:</strong> <?= htmlspecialchars($donation['donor_phone']) ?></div>
                                                <div><i class="fa-solid fa-location-dot me-1 text-success"></i> <strong>Pickup:</strong> <?= htmlspecialchars($donation['pickup_address']) ?></div>
                                            </div>
                                        </div>

                                        <!-- Card Footer: Request Action -->
                                        <div class="card-footer p-3 bg-white border-0 text-center">
                                            <?php if (in_array($donation['donation_id'], $requested_ids)): ?>
                                                <button class="btn btn-secondary w-100 btn-sm py-2" disabled>
                                                    <i class="fa-solid fa-circle-check me-2"></i>Request Pending
                                                </button>
                                            <?php else: ?>
                                                <a href="request_food.php?id=<?= $donation['donation_id'] ?>" class="btn btn-orange w-100 btn-sm py-2">
                                                    <i class="fa-solid fa-paper-plane me-2"></i>Request This Food
                                                </a>
                                            <?php endif; ?>
                                        </div>
                                    </div>
                                </div>
                            <?php endforeach; ?>
                        <?php endif; ?>
                    </div>
                </div>

                <!-- Tab 2: Requests History Tracker -->
                <div class="tab-pane fade" id="requestsPanel" role="tabpanel" aria-labelledby="requests-tab">
                    <div class="card border-0 shadow-sm p-4 bg-white" style="border-radius: var(--border-radius-lg);">
                        <div class="table-responsive">
                            <table class="table table-hover align-middle">
                                <thead class="table-light text-muted small">
                                    <tr>
                                        <th>Requested Food</th>
                                        <th>Donor Info</th>
                                        <th>Submit Date</th>
                                        <th class="text-center">Status</th>
                                        <th>Remarks</th>
                                    </tr>
                                </thead>
                                <tbody class="small">
                                    <?php if (count($my_requests) === 0): ?>
                                        <tr>
                                            <td colspan="5" class="text-center py-5 text-muted">
                                                <i class="fa-solid fa-heart-crack fs-1 text-light mb-3"></i>
                                                <p class="mb-0">You have not submitted any food requests yet.</p>
                                            </td>
                                        </tr>
                                    <?php else: ?>
                                        <?php foreach ($my_requests as $request): ?>
                                            <tr>
                                                <td>
                                                    <div class="fw-bold"><?= htmlspecialchars($request['food_name']) ?></div>
                                                    <span class="badge bg-light text-dark border mt-1" style="font-size: 10px;"><?= htmlspecialchars($request['quantity']) ?> &bull; <?= htmlspecialchars($request['category']) ?></span>
                                                </td>
                                                <td>
                                                    <div class="fw-bold"><?= htmlspecialchars($request['donor_name']) ?></div>
                                                    <div class="text-muted small" style="font-size: 11px;"><?= htmlspecialchars($request['donor_phone']) ?></div>
                                                </td>
                                                <td><?= date('Y-M-d', strtotime($request['request_date'])) ?></td>
                                                <td class="text-center">
                                                    <?php if ($request['status'] === 'Pending'): ?>
                                                        <span class="badge bg-warning-subtle text-warning border border-warning-subtle rounded-pill">Pending Approval</span>
                                                    <?php elseif ($request['status'] === 'Approved'): ?>
                                                        <span class="badge badge-assigned rounded-pill">Approved (Ready)</span>
                                                    <?php elseif ($request['status'] === 'Completed'): ?>
                                                        <span class="badge badge-distributed rounded-pill">Completed (Distributed)</span>
                                                    <?php else: ?>
                                                        <span class="badge bg-danger-subtle text-danger border border-danger-subtle rounded-pill">Rejected</span>
                                                    <?php endif; ?>
                                                </td>
                                                <td class="text-muted small"><?= empty($request['remarks']) ? '-' : htmlspecialchars($request['remarks']) ?></td>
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
    </div>
</div>

<!-- Account Deletion Confirmation Modal -->
<div class="modal fade" id="deleteModal" tabindex="-1" aria-labelledby="deleteModalLabel" aria-hidden="true">
    <div class="modal-dialog">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title text-danger fw-bold" id="deleteModalLabel"><i class="fa-solid fa-triangle-exclamation me-2"></i>Critical Action Required</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body small text-muted">
                <p>Are you absolutely sure you want to delete your FoodNexus Receiver account? This action is irreversible.</p>
                <p><strong>Note:</strong> Deleting your account will immediately delete all your active, assigned, and completed food request history due to database cascading rules.</p>
            </div>
            <div class="modal-footer">
                <form method="POST" action="receiver_dashboard.php">
                    <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Cancel</button>
                    <button type="submit" name="delete_account" class="btn btn-danger btn-sm">Yes, Delete Permanently</button>
                </form>
            </div>
        </div>
    </div>
</div>

<?php include 'footer.php'; ?>
