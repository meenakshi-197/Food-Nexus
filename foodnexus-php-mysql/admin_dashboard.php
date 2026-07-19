<?php
/**
 * FoodNexus - Administrative Dashboard
 */
require_once 'config.php';
check_login('admin');

$success_message = "";
$error_message = "";

// 1. Handle Status Updates (Donations or Requests)
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Update Request Status (Triggers MySQL automatic updates on corresponding donation!)
    if (isset($_POST['update_request_status'])) {
        $request_id = $_POST['request_id'] ?? null;
        $new_status = $_POST['status'] ?? null;
        $remarks = sanitize_input($_POST['remarks'] ?? '');
        
        if ($request_id && $new_status) {
            try {
                $stmt = $conn->prepare("UPDATE `food_request` SET `status` = ?, `remarks` = ? WHERE `request_id` = ?");
                $stmt->execute([$new_status, $remarks, $request_id]);
                $success_message = "Request status successfully updated! Triggers processed automated status cascades.";
            } catch (PDOException $e) {
                $error_message = "Status update failed: " . $e->getMessage();
            }
        }
    }
    
    // Update Donation Status directly
    if (isset($_POST['update_donation_status'])) {
        $donation_id = $_POST['donation_id'] ?? null;
        $new_status = $_POST['status'] ?? null;
        
        if ($donation_id && $new_status) {
            try {
                $stmt = $conn->prepare("UPDATE `food_donation` SET `status` = ? WHERE `donation_id` = ?");
                $stmt->execute([$new_status, $donation_id]);
                $success_message = "Donation status successfully updated!";
            } catch (PDOException $e) {
                $error_message = "Donation status update failed: " . $e->getMessage();
            }
        }
    }

    // Delete User (Donor or Receiver)
    if (isset($_POST['delete_user'])) {
        $user_id = $_POST['user_id'] ?? null;
        $type = $_POST['user_type'] ?? null;
        
        if ($user_id && $type) {
            try {
                if ($type === 'donor') {
                    $stmt = $conn->prepare("DELETE FROM `donor` WHERE `donor_id` = ?");
                } else {
                    $stmt = $conn->prepare("DELETE FROM `receiver` WHERE `receiver_id` = ?");
                }
                $stmt->execute([$user_id]);
                $success_message = "User deleted successfully from database.";
            } catch (PDOException $e) {
                $error_message = "Failed to delete user: " . $e->getMessage();
            }
        }
    }
}

// 2. Fetch Dashboard Statistics
$stats = [
    'donors' => 0,
    'receivers' => 0,
    'donations' => 0,
    'available' => 0,
    'distributed' => 0
];
try {
    $stats['donors'] = $conn->query("SELECT COUNT(*) FROM `donor`")->fetchColumn();
    $stats['receivers'] = $conn->query("SELECT COUNT(*) FROM `receiver`")->fetchColumn();
    $stats['donations'] = $conn->query("SELECT COUNT(*) FROM `food_donation`")->fetchColumn();
    $stats['available'] = $conn->query("SELECT COUNT(*) FROM `food_donation` WHERE `status` = 'Available'")->fetchColumn();
    $stats['distributed'] = $conn->query("SELECT COUNT(*) FROM `food_donation` WHERE `status` = 'Distributed'")->fetchColumn();
} catch (PDOException $e) {
    $error_message = "Failed to load database stats: " . $e->getMessage();
}

// 3. Fetch All Users, Donations, and Requests
$donors_list = [];
$receivers_list = [];
$donations_list = [];
$requests_list = [];

try {
    $donors_list = $conn->query("SELECT * FROM `donor` ORDER BY `created_at` DESC")->fetchAll();
    $receivers_list = $conn->query("SELECT * FROM `receiver` ORDER BY `created_at` DESC")->fetchAll();
    
    $donations_list = $conn->query("SELECT fd.*, d.name AS donor_name FROM `food_donation` fd JOIN `donor` d ON fd.donor_id = d.donor_id ORDER BY fd.created_at DESC")->fetchAll();
    
    // Querying the visual view created in our database schema!
    $requests_list = $conn->query("SELECT * FROM `vw_request_history` ORDER BY `request_date` DESC")->fetchAll();
} catch (Exception $e) {
    // Fallback if view doesn't exist
    try {
        $requests_list = $conn->query("SELECT fr.*, fd.food_name, fd.category, fd.quantity, d.name AS donor_name, r.name AS receiver_name 
                                       FROM `food_request` fr 
                                       JOIN `food_donation` fd ON fr.donation_id = fd.donation_id 
                                       JOIN `donor` d ON fd.donor_id = d.donor_id 
                                       JOIN `receiver` r ON fr.receiver_id = r.receiver_id 
                                       ORDER BY fr.request_date DESC")->fetchAll();
    } catch (PDOException $ex) {
        $error_message = "Failed to load details: " . $ex->getMessage();
    }
}

include 'header.php';
?>

<div class="container-fluid py-4 px-4">
    <div class="d-flex justify-content-between align-items-center mb-4">
        <div>
            <h2 class="fw-bold mb-1">Administrative Dashboard</h2>
            <p class="text-muted small mb-0">Centralized Database Coordination & Integrity Management Panel</p>
        </div>
        <a href="reports.php" class="btn btn-green"><i class="fa-solid fa-file-invoice-with-usd me-2"></i>Generate Reports</a>
    </div>

    <?php if (!empty($success_message)): ?>
        <div class="alert alert-success alert-dismissible fade show d-flex align-items-center mb-4" role="alert">
            <i class="fa-solid fa-circle-check fs-5 me-2"></i>
            <div><?= $success_message ?></div>
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    <?php endif; ?>

    <?php if (!empty($error_message)): ?>
        <div class="alert alert-danger alert-dismissible fade show d-flex align-items-center mb-4" role="alert">
            <i class="fa-solid fa-triangle-exclamation fs-5 me-2"></i>
            <div><?= $error_message ?></div>
            <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
    <?php endif; ?>

    <!-- 1. Stats Cards Rows -->
    <div class="row g-3 mb-4">
        <div class="col-lg-2 col-md-4 col-6">
            <div class="card border-0 shadow-sm p-3 text-center h-100 bg-white">
                <div class="p-2 bg-light-green text-success d-inline-block rounded-circle mx-auto mb-2" style="width: 45px; height: 45px;">
                    <i class="fa-solid fa-hand-holding-dollar fs-5"></i>
                </div>
                <h4 class="fw-bold mb-0"><?= $stats['donors'] ?></h4>
                <span class="text-muted" style="font-size: 11px;">Total Donors</span>
            </div>
        </div>
        <div class="col-lg-2 col-md-4 col-6">
            <div class="card border-0 shadow-sm p-3 text-center h-100 bg-white">
                <div class="p-2 bg-light-orange text-warning d-inline-block rounded-circle mx-auto mb-2" style="width: 45px; height: 45px;">
                    <i class="fa-solid fa-hands-holding fs-5"></i>
                </div>
                <h4 class="fw-bold mb-0"><?= $stats['receivers'] ?></h4>
                <span class="text-muted" style="font-size: 11px;">Total Receivers</span>
            </div>
        </div>
        <div class="col-lg-2 col-md-4 col-6">
            <div class="card border-0 shadow-sm p-3 text-center h-100 bg-white">
                <div class="p-2 bg-light-green text-success d-inline-block rounded-circle mx-auto mb-2" style="width: 45px; height: 45px;">
                    <i class="fa-solid fa-utensils fs-5"></i>
                </div>
                <h4 class="fw-bold mb-0"><?= $stats['donations'] ?></h4>
                <span class="text-muted" style="font-size: 11px;">Total Donations</span>
            </div>
        </div>
        <div class="col-lg-2 col-md-4 col-6">
            <div class="card border-0 shadow-sm p-3 text-center h-100 bg-white" style="border-top: 3px solid var(--primary-green) !important;">
                <div class="p-2 bg-light-green text-success d-inline-block rounded-circle mx-auto mb-2" style="width: 45px; height: 45px;">
                    <i class="fa-solid fa-box-open fs-5"></i>
                </div>
                <h4 class="fw-bold mb-0"><?= $stats['available'] ?></h4>
                <span class="text-muted" style="font-size: 11px;">Available Food</span>
            </div>
        </div>
        <div class="col-lg-2 col-md-4 col-6">
            <div class="card border-0 shadow-sm p-3 text-center h-100 bg-white" style="border-top: 3px solid var(--primary-orange) !important;">
                <div class="p-2 bg-light-orange text-warning d-inline-block rounded-circle mx-auto mb-2" style="width: 45px; height: 45px;">
                    <i class="fa-solid fa-truck-ramp-box fs-5"></i>
                </div>
                <h4 class="fw-bold mb-0"><?= $stats['distributed'] ?></h4>
                <span class="text-muted" style="font-size: 11px;">Distributed Food</span>
            </div>
        </div>
        <div class="col-lg-2 col-md-4 col-6">
            <div class="card border-0 shadow-sm p-3 text-center h-100 bg-white">
                <div class="p-2 bg-danger-subtle text-danger d-inline-block rounded-circle mx-auto mb-2" style="width: 45px; height: 45px;">
                    <i class="fa-solid fa-shield-halved fs-5"></i>
                </div>
                <h4 class="fw-bold mb-0">Active</h4>
                <span class="text-muted" style="font-size: 11px;">DB Connection</span>
            </div>
        </div>
    </div>

    <!-- 2. Accordions / Tabbed Sections for Detailed Management -->
    <div class="row g-4">
        <!-- Left Side: Requests Queue (Highest Action Priority) -->
        <div class="col-xl-8 col-lg-12">
            <div class="card border-0 shadow-sm p-4 bg-white mb-4" style="border-radius: var(--border-radius-lg);">
                <h5 class="fw-bold mb-3"><i class="fa-solid fa-bell-concierge text-success me-2"></i>Redistribution Requests Queue</h5>
                <p class="text-muted small">Process requests submitted by Receivers. Approving/completing a request will fire active database triggers updating donation listings.</p>
                
                <div class="table-responsive">
                    <table class="table table-hover align-middle">
                        <thead class="table-light text-muted small">
                            <tr>
                                <th>Requested Item</th>
                                <th>Receiver NGO</th>
                                <th>Donor Entity</th>
                                <th>Submit Date</th>
                                <th class="text-center">Status</th>
                                <th class="text-end">Actions</th>
                            </tr>
                        </thead>
                        <tbody class="small">
                            <?php if (count($requests_list) === 0): ?>
                                <tr>
                                    <td colspan="6" class="text-center py-4 text-muted">No food requests recorded yet.</td>
                                </tr>
                            <?php else: ?>
                                <?php foreach ($requests_list as $req): ?>
                                    <tr>
                                        <td>
                                            <div class="fw-bold"><?= htmlspecialchars($req['food_name']) ?></div>
                                            <span class="badge bg-light text-dark border" style="font-size: 10px;"><?= htmlspecialchars($req['quantity']) ?></span>
                                        </td>
                                        <td>
                                            <div class="fw-bold"><?= htmlspecialchars($req['receiver_name']) ?></div>
                                            <div class="text-muted" style="font-size: 10px;"><?= htmlspecialchars($req['receiver_phone'] ?? '') ?></div>
                                        </td>
                                        <td><?= htmlspecialchars($req['donor_name']) ?></td>
                                        <td><?= date('Y-M-d', strtotime($req['request_date'])) ?></td>
                                        <td class="text-center">
                                            <?php 
                                            $st = $req['request_status'] ?? $req['status'];
                                            if ($st === 'Pending'): ?>
                                                <span class="badge bg-warning text-dark">Pending</span>
                                            <?php elseif ($st === 'Approved'): ?>
                                                <span class="badge bg-success">Approved</span>
                                            <?php elseif ($st === 'Completed'): ?>
                                                <span class="badge bg-secondary">Completed</span>
                                            <?php else: ?>
                                                <span class="badge bg-danger">Rejected</span>
                                            <?php endif; ?>
                                        </td>
                                        <td class="text-end">
                                            <button class="btn btn-xs btn-outline-secondary py-1 px-2" data-bs-toggle="modal" data-bs-target="#requestModal_<?= $req['request_id'] ?>"><i class="fa-solid fa-edit me-1"></i>Manage</button>
                                        </td>
                                    </tr>

                                    <!-- Request Management Modal -->
                                    <div class="modal fade" id="requestModal_<?= $req['request_id'] ?>" tabindex="-1">
                                        <div class="modal-dialog">
                                            <div class="modal-content text-start">
                                                <div class="modal-header">
                                                    <h5 class="modal-title fw-bold"><i class="fa-solid fa-sliders text-success me-2"></i>Coordinate Request #<?= $req['request_id'] ?></h5>
                                                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                                                </div>
                                                <form method="POST" action="admin_dashboard.php">
                                                    <div class="modal-body small">
                                                        <input type="hidden" name="request_id" value="<?= $req['request_id'] ?>">
                                                        <div class="p-3 bg-light rounded-3 mb-3">
                                                            <div class="mb-1"><strong>Food Item:</strong> <?= htmlspecialchars($req['food_name']) ?> (<?= htmlspecialchars($req['quantity']) ?>)</div>
                                                            <div class="mb-1"><strong>Receiver:</strong> <?= htmlspecialchars($req['receiver_name']) ?></div>
                                                            <div><strong>Donor Address:</strong> <?= htmlspecialchars($req['receiver_address'] ?? $req['pickup_address'] ?? 'Primary Location') ?></div>
                                                        </div>
                                                        <div class="mb-3">
                                                            <label class="form-label fw-bold">Set Request Status</label>
                                                            <select name="status" class="form-select" required>
                                                                <option value="Pending" <?= $st === 'Pending' ? 'selected' : '' ?>>Pending Review</option>
                                                                <option value="Approved" <?= $st === 'Approved' ? 'selected' : '' ?>>Approve (Triggers 'Assigned' status on donation)</option>
                                                                <option value="Completed" <?= $st === 'Completed' ? 'selected' : '' ?>>Completed (Triggers 'Distributed' status on donation)</option>
                                                                <option value="Rejected" <?= $st === 'Rejected' ? 'selected' : '' ?>>Reject / Cancel</option>
                                                            </select>
                                                        </div>
                                                        <div class="mb-2">
                                                            <label class="form-label fw-bold">Remarks / Instructions</label>
                                                            <textarea name="remarks" class="form-control" rows="3" placeholder="e.g. Pickup arranged for 4:00 PM."><?= htmlspecialchars($req['remarks'] ?? '') ?></textarea>
                                                        </div>
                                                    </div>
                                                    <div class="modal-footer">
                                                        <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">Close</button>
                                                        <button type="submit" name="update_request_status" class="btn btn-green btn-sm">Save Coordination</button>
                                                    </div>
                                                </form>
                                            </div>
                                        </div>
                                    </div>
                                <?php endforeach; ?>
                            <?php endif; ?>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Donations Inventory -->
            <div class="card border-0 shadow-sm p-4 bg-white" style="border-radius: var(--border-radius-lg);">
                <h5 class="fw-bold mb-3"><i class="fa-solid fa-warehouse text-success me-2"></i>Global Food Donations Log</h5>
                <div class="table-responsive">
                    <table class="table table-hover align-middle">
                        <thead class="table-light text-muted small">
                            <tr>
                                <th>Donation Info</th>
                                <th>Donor Entity</th>
                                <th>Expiry Date</th>
                                <th class="text-center">Status</th>
                                <th class="text-end">Force Status Override</th>
                            </tr>
                        </thead>
                        <tbody class="small">
                            <?php if (count($donations_list) === 0): ?>
                                <tr>
                                    <td colspan="5" class="text-center py-3 text-muted">No food donations logged in database.</td>
                                </tr>
                            <?php else: ?>
                                <?php foreach ($donations_list as $donation): ?>
                                    <tr>
                                        <td>
                                            <div class="fw-bold"><?= htmlspecialchars($donation['food_name']) ?></div>
                                            <span class="badge bg-light text-dark border" style="font-size: 10px;"><?= htmlspecialchars($donation['category']) ?> &bull; <?= htmlspecialchars($donation['quantity']) ?></span>
                                        </td>
                                        <td><?= htmlspecialchars($donation['donor_name']) ?></td>
                                        <td><?= date('Y-M-d', strtotime($donation['expiry_date'])) ?></td>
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
                                            <form method="POST" action="admin_dashboard.php" class="d-inline-block">
                                                <input type="hidden" name="donation_id" value="<?= $donation['donation_id'] ?>">
                                                <select name="status" class="form-select form-select-sm d-inline-block w-auto py-0 px-2" onchange="this.form.submit()" style="font-size: 11px;">
                                                    <option selected disabled>Change To</option>
                                                    <option value="Available">Available</option>
                                                    <option value="Assigned">Assigned</option>
                                                    <option value="Distributed">Distributed</option>
                                                </select>
                                                <input type="hidden" name="update_donation_status" value="1">
                                            </form>
                                        </td>
                                    </tr>
                                <?php endforeach; ?>
                            <?php endif; ?>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <!-- Right Side: User Accounts Listing -->
        <div class="col-xl-4 col-lg-12">
            <!-- Donors -->
            <div class="card border-0 shadow-sm p-4 bg-white mb-4" style="border-radius: var(--border-radius-lg);">
                <h5 class="fw-bold mb-3"><i class="fa-solid fa-id-badge text-success me-2"></i>Active Food Donors (<?= count($donors_list) ?>)</h5>
                <div class="list-group list-group-flush" style="max-height: 350px; overflow-y: auto;">
                    <?php if (count($donors_list) === 0): ?>
                        <div class="text-center py-3 text-muted small">No donors registered yet.</div>
                    <?php else: ?>
                        <?php foreach ($donors_list as $donor): ?>
                            <div class="list-group-item px-0 py-2 border-bottom">
                                <div class="d-flex justify-content-between align-items-center">
                                    <div>
                                        <div class="fw-bold small"><?= htmlspecialchars($donor['name']) ?></div>
                                        <div class="text-muted" style="font-size: 10px;"><i class="fa-solid fa-envelope me-1"></i><?= htmlspecialchars($donor['email']) ?> | <i class="fa-solid fa-phone me-1"></i><?= htmlspecialchars($donor['phone']) ?></div>
                                    </div>
                                    <form method="POST" action="admin_dashboard.php" onsubmit="return confirm('Deleting this donor will immediately purge their entire donation history due to Foreign Key ON DELETE CASCADE database rules. Confirm deletion?');">
                                        <input type="hidden" name="user_id" value="<?= $donor['donor_id'] ?>">
                                        <input type="hidden" name="user_type" value="donor">
                                        <button type="submit" name="delete_user" class="btn btn-xs btn-outline-danger py-0 px-2 fs-7" title="Delete Account"><i class="fa-solid fa-user-minus"></i></button>
                                    </form>
                                </div>
                            </div>
                        <?php endforeach; ?>
                    <?php endif; ?>
                </div>
            </div>

            <!-- Receivers -->
            <div class="card border-0 shadow-sm p-4 bg-white" style="border-radius: var(--border-radius-lg);">
                <h5 class="fw-bold mb-3"><i class="fa-solid fa-id-badge text-warning me-2"></i>Receiving Welfare Homes (<?= count($receivers_list) ?>)</h5>
                <div class="list-group list-group-flush" style="max-height: 350px; overflow-y: auto;">
                    <?php if (count($receivers_list) === 0): ?>
                        <div class="text-center py-3 text-muted small">No receivers registered yet.</div>
                    <?php else: ?>
                        <?php foreach ($receivers_list as $receiver): ?>
                            <div class="list-group-item px-0 py-2 border-bottom">
                                <div class="d-flex justify-content-between align-items-center">
                                    <div>
                                        <div class="fw-bold small"><?= htmlspecialchars($receiver['name']) ?></div>
                                        <div class="text-muted" style="font-size: 10px;"><i class="fa-solid fa-envelope me-1"></i><?= htmlspecialchars($receiver['email']) ?> | <i class="fa-solid fa-phone me-1"></i><?= htmlspecialchars($receiver['phone']) ?></div>
                                    </div>
                                    <form method="POST" action="admin_dashboard.php" onsubmit="return confirm('Deleting this receiver will immediately purge their entire request history. Confirm deletion?');">
                                        <input type="hidden" name="user_id" value="<?= $receiver['receiver_id'] ?>">
                                        <input type="hidden" name="user_type" value="receiver">
                                        <button type="submit" name="delete_user" class="btn btn-xs btn-outline-danger py-0 px-2 fs-7" title="Delete Account"><i class="fa-solid fa-user-minus"></i></button>
                                    </form>
                                </div>
                            </div>
                        <?php endforeach; ?>
                    <?php endif; ?>
                </div>
            </div>
        </div>
    </div>
</div>

<?php include 'footer.php'; ?>
