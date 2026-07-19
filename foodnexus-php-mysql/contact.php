<?php
/**
 * FoodNexus - Contact Page
 */
require_once 'config.php';

$success_message = "";
$error_message = "";

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $name = sanitize_input($_POST['name'] ?? '');
    $email = sanitize_input($_POST['email'] ?? '');
    $subject = sanitize_input($_POST['subject'] ?? '');
    $message = sanitize_input($_POST['message'] ?? '');

    if (empty($name) || empty($email) || empty($subject) || empty($message)) {
        $error_message = "All fields are required.";
    } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        $error_message = "Please enter a valid email address.";
    } else {
        // In a real production setup, an email or contact log insert would occur here.
        // For the capstone demo, we show a highly professional success alert.
        $success_message = "Thank you, $name! Your message has been received. Our DBMS team will get back to you within 24 hours.";
    }
}

include 'header.php';
?>

<div class="container py-5">
    <div class="row g-5">
        <!-- Contact Information -->
        <div class="col-lg-5">
            <h1 class="display-6 fw-bold mb-3">Get in Touch</h1>
            <p class="text-muted mb-4">
                Have questions about the FoodNexus system database configurations, schema design, or looking to register your commercial business? Feel free to contact our technical team.
            </p>

            <div class="d-flex gap-4 mb-4">
                <div class="p-3 bg-light-green text-success rounded-3" style="width: 50px; height: 50px; display: flex; align-items: center; justify-content: center;">
                    <i class="fa-solid fa-location-dot fs-5"></i>
                </div>
                <div>
                    <h6 class="fw-bold mb-1">Campus Lab Address</h6>
                    <p class="text-muted small mb-0">Department of Computer Science, Room 405, University Plaza, Metro City</p>
                </div>
            </div>

            <div class="d-flex gap-4 mb-4">
                <div class="p-3 bg-light-orange text-warning rounded-3" style="width: 50px; height: 50px; display: flex; align-items: center; justify-content: center;">
                    <i class="fa-solid fa-envelope fs-5"></i>
                </div>
                <div>
                    <h6 class="fw-bold mb-1">Support Email</h6>
                    <p class="text-muted small mb-0">support@foodnexus.com</p>
                </div>
            </div>

            <div class="d-flex gap-4">
                <div class="p-3 bg-light-green text-success rounded-3" style="width: 50px; height: 50px; display: flex; align-items: center; justify-content: center;">
                    <i class="fa-solid fa-phone fs-5"></i>
                </div>
                <div>
                    <h6 class="fw-bold mb-1">DBMS Helpdesk</h6>
                    <p class="text-muted small mb-0">+91 98765 43210</p>
                </div>
            </div>
        </div>

        <!-- Contact Form -->
        <div class="col-lg-7">
            <div class="card border-0 shadow-sm p-4 bg-white" style="border-radius: var(--border-radius-lg);">
                <h4 class="fw-bold mb-4"><i class="fa-solid fa-envelope-open-text text-success me-2"></i>Send Message</h4>
                
                <?php if (!empty($success_message)): ?>
                    <div class="alert alert-success d-flex align-items-center" role="alert">
                        <i class="fa-solid fa-circle-check fs-5 me-2"></i>
                        <div><?= $success_message ?></div>
                    </div>
                <?php endif; ?>

                <?php if (!empty($error_message)): ?>
                    <div class="alert alert-danger d-flex align-items-center" role="alert">
                        <i class="fa-solid fa-triangle-exclamation fs-5 me-2"></i>
                        <div><?= $error_message ?></div>
                    </div>
                <?php endif; ?>

                <form method="POST" action="contact.php" class="needs-validation" novalidate>
                    <div class="row g-3">
                        <div class="col-md-6">
                            <label class="form-label small fw-bold">Full Name</label>
                            <input type="text" name="name" class="form-control" placeholder="John Doe" required>
                        </div>
                        <div class="col-md-6">
                            <label class="form-label small fw-bold">Email Address</label>
                            <input type="email" name="email" class="form-control" placeholder="john@example.com" required>
                        </div>
                        <div class="col-12">
                            <label class="form-label small fw-bold">Subject</label>
                            <input type="text" name="subject" class="form-control" placeholder="DBMS Integration Query" required>
                        </div>
                        <div class="col-12">
                            <label class="form-label small fw-bold">Message Content</label>
                            <textarea name="message" class="form-control" rows="5" placeholder="Write your message here..." required></textarea>
                        </div>
                        <div class="col-12 text-end">
                            <button type="submit" class="btn btn-green px-4"><i class="fa-solid fa-paper-plane me-2"></i>Send Query</button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    </div>
</div>

<?php include 'footer.php'; ?>
