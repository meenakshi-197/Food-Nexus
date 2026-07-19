<?php
/**
 * FoodNexus - About Page (Project background and DBMS technical details)
 */
require_once 'config.php';
include 'header.php';
?>

<div class="container py-5">
    <!-- Main Intro -->
    <div class="row align-items-center g-5 mb-5">
        <div class="col-lg-6">
            <h1 class="display-5 fw-bold text-dark-color mb-3">About <span class="text-gradient">FoodNexus</span></h1>
            <h5 class="text-success fw-bold mb-4">DBMS Capstone Project &bull; Redefining Surplus Food Distribution</h5>
            <p class="text-gray-color lead mb-3">
                FoodNexus is a centralized food donation and redistribution platform designed to bridge the gap between commercial food establishments (donors) and charitable institutions (receivers).
            </p>
            <p class="text-muted small">
                Every year, metric tons of fresh cooked and packaged food from banquets, supermarkets, and restaurants are discarded due to minor planning mismatches, while community welfare homes struggle to find nutritious meals. FoodNexus solves this logistical and information bottleneck using a transaction-safe, highly optimized MySQL database.
            </p>
        </div>
        <div class="col-lg-6">
            <div class="card border-0 shadow-sm p-4 bg-white" style="border-radius: var(--border-radius-lg);">
                <h5 class="fw-bold mb-3"><i class="fa-solid fa-server text-success me-2"></i>System Specifications</h5>
                <table class="table table-sm table-borderless mb-0">
                    <tr>
                        <th class="ps-0 text-muted small" style="width: 140px;">Framework Model</th>
                        <td>Standard 3-Tier Web Architecture</td>
                    </tr>
                    <tr>
                        <th class="ps-0 text-muted small">Backend Language</th>
                        <td>PHP 8.x (object-oriented, PDO API)</td>
                    </tr>
                    <tr>
                        <th class="ps-0 text-muted small">Database Management</th>
                        <td>MySQL 8.0 / MariaDB 10.4</td>
                    </tr>
                    <tr>
                        <th class="ps-0 text-muted small">Database Design</th>
                        <td>Normalized up to 3rd Normal Form (3NF)</td>
                    </tr>
                    <tr>
                        <th class="ps-0 text-muted small">Authentication Guard</th>
                        <td>Blowfish Hashing (PHP standard <code>password_hash()</code>)</td>
                    </tr>
                    <tr>
                        <th class="ps-0 text-muted small">Hosting Server</th>
                        <td>Apache Localhost (via XAMPP Stack)</td>
                    </tr>
                </table>
            </div>
        </div>
    </div>

    <!-- DBMS Normalization Section -->
    <div class="bg-white p-5 rounded-4 shadow-sm border border-light mb-5">
        <h3 class="fw-bold text-center mb-4"><i class="fa-solid fa-network-wired text-warning me-2"></i>Database Normalization & 3NF Schema</h3>
        <p class="text-center text-muted max-w-2xl mx-auto mb-4">
            To ensure zero data redundancy and prevent insert, update, or delete anomalies during donation processing, the FoodNexus database has been normalized up to the <strong>Third Normal Form (3NF)</strong>.
        </p>
        
        <div class="row g-4 mt-2">
            <div class="col-md-4">
                <div class="p-4 bg-light rounded-3 h-100">
                    <h6 class="fw-bold text-success mb-2"><i class="fa-solid fa-check-double me-2"></i>1st Normal Form (1NF)</h6>
                    <p class="small text-muted mb-0">
                        All columns contain only atomic (indivisible) values. No repeating groups exist. Attributes such as addresses, coordinates, and contact phones are mapped to distinct, non-multivalued fields with set data widths.
                    </p>
                </div>
            </div>
            <div class="col-md-4">
                <div class="p-4 bg-light rounded-3 h-100">
                    <h6 class="fw-bold text-warning mb-2"><i class="fa-solid fa-check-double me-2"></i>2nd Normal Form (2NF)</h6>
                    <p class="small text-muted mb-0">
                        Meets all 1NF rules. In addition, all non-prime attributes are fully functionally dependent on the primary keys. Any partial dependencies have been removed by splitting tables into separate entities (e.g., separating Donor details from Food listings).
                    </p>
                </div>
            </div>
            <div class="col-md-4">
                <div class="p-4 bg-light rounded-3 h-100">
                    <h6 class="fw-bold text-success mb-2"><i class="fa-solid fa-check-double me-2"></i>3rd Normal Form (3NF)</h6>
                    <p class="small text-muted mb-0">
                        Meets all 2NF rules. No transitive functional dependencies exist. For example, the status of a donation relies strictly on the <code>donation_id</code> and isn't dependent on secondary foreign tables.
                    </p>
                </div>
            </div>
        </div>
    </div>
</div>

<?php include 'footer.php'; ?>
