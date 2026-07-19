<?php
/**
 * FoodNexus - Donor Registration Page
 */
require_once 'config.php';

$error_message = "";
$success_message = "";

if (isset($_SESSION['user_id'])) {
    redirect('index.php');
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $name = sanitize_input($_POST['name'] ?? '');
    $email = sanitize_input($_POST['email'] ?? '');
    $phone = sanitize_input($_POST['phone'] ?? '');
    $address = sanitize_input($_POST['address'] ?? '');
    $password = $_POST['password'] ?? '';
    $confirm_password = $_POST['confirm_password'] ?? '';

    // Validate inputs
    if (empty($name) || empty($email) || empty($phone) || empty($address) || empty($password)) {
        $error_message = "All fields are required.";
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $error_message = "Please enter a valid email address.";
    } elseif (strlen($password) < 6) {
        $error_message = "Password must be at least 6 characters long.";
    } elseif ($password !== $confirm_password) {
        $error_message = "Passwords do not match.";
    } else {
        try {
            // Check if email already exists in donor table
            $stmt = $conn->prepare("SELECT COUNT(*) FROM `donor` WHERE `email` = ?");
            $stmt->execute([$email]);
            $exists = $stmt->fetchColumn();

            // Also check receiver table to keep emails uniquely identifiable across login queries
            $stmt2 = $conn->prepare("SELECT COUNT(*) FROM `receiver` WHERE `email` = ?");
            $stmt2->execute([$email]);
            $exists2 = $stmt2->fetchColumn();

            if ($exists > 0 || $exists2 > 0) {
                $error_message = "This email address is already registered.";
            } else {
                // Hash Password using standard Blowfish algorithm (bcrypt)
                $hashed_password = password_hash($password, PASSWORD_BCRYPT);

                // Insert into donor table
                $stmt = $conn->prepare("INSERT INTO `donor` (`name`, `email`, `phone`, `address`, `password`) VALUES (?, ?, ?, ?, ?)");
                $stmt->execute([$name, $email, $phone, $address, $hashed_password]);

                $success_message = "Registration successful! You can now log in below.";
            }
        } catch (PDOException $e) {
            $error_message = "Database Error: " . $e->getMessage();
        }
    }
}

include 'header.php';
?>

<div class="container py-5">
    <div class="row justify-content-center">
        <div class="col-md-6">
            <div class="card border-0 shadow-sm p-4 bg-white" style="border-radius: var(--border-radius-lg);">
                <div class="text-center mb-4">
                    <div class="p-3 bg-light-green text-success d-inline-block rounded-circle mb-3" style="width: 60px; height: 60px;">
                        <i class="fa-solid fa-hand-holding-dollar fs-3"></i>
                    </div>
                    <h3 class="fw-bold text-dark-color mb-1">Donor Registration</h3>
                    <p class="text-muted small">Register your restaurant, hotel, supermarket, or individual donor profile</p>
                </div>

                <?php if (!empty($error_message)): ?>
                    <div class="alert alert-danger d-flex align-items-center" role="alert">
                        <i class="fa-solid fa-triangle-exclamation fs-5 me-2"></i>
                        <div class="small"><?= $error_message ?></div>
                    </div>
                <?php endif; ?>

                <?php if (!empty($success_message)): ?>
                    <div class="alert alert-success d-flex align-items-center" role="alert">
                        <i class="fa-solid fa-circle-check fs-5 me-2"></i>
                        <div><?= $success_message ?> <a href="login.php" class="alert-link fw-bold">Login here</a>.</div>
                    </div>
                <?php endif; ?>

                <form method="POST" action="register_donor.php" class="needs-validation" novalidate>
                    <div class="row g-3">
                        <div class="col-12">
                            <label class="form-label small fw-bold">Donor Name (Organization or Individual)</label>
                            <input type="text" name="name" class="form-control" placeholder="e.g. Royal Palace Hotel" required>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label small fw-bold">Email Address</label>
                            <input type="email" name="email" class="form-control" placeholder="contact@royalpalace.com" required>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label small fw-bold">Phone Number</label>
                            <input type="tel" name="phone" class="form-control" placeholder="e.g. 9876543210" required>
                        </div>
                        <div class="col-12">
                            <label class="form-label small fw-bold">Pickup Address</label>
                            <textarea name="address" class="form-control" rows="2" placeholder="Complete address for food collection..." required></textarea>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label small fw-bold">Password</label>
                            <input type="password" name="password" class="form-control" placeholder="Min. 6 chars" required>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label small fw-bold">Confirm Password</label>
                            <input type="password" name="confirm_password" class="form-control" placeholder="Re-type password" required>
                        </div>
                        <div class="col-12 text-end mt-4">
                            <button type="submit" class="btn btn-green w-100 py-2"><i class="fa-solid fa-user-plus me-2"></i>Create Donor Account</button>
                        </div>
                    </div>
                </form>

                <div class="text-center mt-3 border-top pt-3">
                    <p class="text-muted small mb-0">Already registered? <a href="login.php" class="text-success text-decoration-none fw-bold">Login instead</a></p>
                </div>
            </div>
        </div>
    </div>
</div>

<?php include 'footer.php'; ?>
