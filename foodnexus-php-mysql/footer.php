</main>

<!-- Unified Footer -->
<footer class="footer mt-auto">
    <div class="container">
        <div class="row g-4 mb-4">
            <div class="col-lg-5 col-md-12">
                <h5 class="text-white mb-3">
                    <i class="fa-solid fa-bowl-food text-warning me-2"></i>FoodNexus
                </h5>
                <p class="text-secondary small">
                    FoodNexus is a centralized database-driven food redistribution portal designed to prevent food waste from commercial businesses and individuals by linking them with charitable institutions in real-time.
                </p>
                <div class="d-flex gap-3 fs-5 mt-3">
                    <a href="#" class="text-secondary hover-orange"><i class="fa-brands fa-facebook"></i></a>
                    <a href="#" class="text-secondary hover-orange"><i class="fa-brands fa-twitter"></i></a>
                    <a href="#" class="text-secondary hover-orange"><i class="fa-brands fa-instagram"></i></a>
                    <a href="#" class="text-secondary hover-orange"><i class="fa-brands fa-linkedin"></i></a>
                </div>
            </div>
            
            <div class="col-lg-3 col-md-6">
                <h6 class="text-white mb-3">Quick Navigation</h6>
                <ul class="list-unstyled mb-0">
                    <li class="mb-2"><a href="index.php" class="text-secondary text-decoration-none hover-white">Home Landing</a></li>
                    <li class="mb-2"><a href="about.php" class="text-secondary text-decoration-none hover-white">About Project</a></li>
                    <li class="mb-2"><a href="contact.php" class="text-secondary text-decoration-none hover-white">Get in Touch</a></li>
                    <li class="mb-2"><a href="login.php" class="text-secondary text-decoration-none hover-white">Login Portal</a></li>
                </ul>
            </div>
            
            <div class="col-lg-4 col-md-6">
                <h6 class="text-white mb-3">Academic Capstone Metadata</h6>
                <p class="text-secondary small mb-1"><strong>Course:</strong> DBMS Capstone Project (CS-301)</p>
                <p class="text-secondary small mb-1"><strong>Database System:</strong> MySQL 8.0</p>
                <p class="text-secondary small mb-1"><strong>Server Environment:</strong> XAMPP local host</p>
                <p class="text-secondary small mb-0"><strong>Status:</strong> Completed & Verified (3NF Normalized)</p>
            </div>
        </div>
        
        <hr class="border-secondary my-4">
        
        <div class="row align-items-center">
            <div class="col-md-6 text-center text-md-start small text-secondary">
                &copy; <?= date('Y') ?> FoodNexus. All rights reserved. Designed for College Academic Capstone.
            </div>
            <div class="col-md-6 text-center text-md-end small text-secondary">
                <span class="me-3"><i class="fa-solid fa-shield-halved me-1 text-success"></i> Secure Hashed Sessions</span>
                <span><i class="fa-solid fa-code me-1 text-warning"></i> SQL Prepared Statements</span>
            </div>
        </div>
    </div>
</footer>

<style>
    .hover-white:hover {
        color: #ffffff !important;
        padding-left: 4px;
        transition: all 0.2s ease;
    }
    .hover-orange:hover {
        color: var(--primary-orange) !important;
    }
</style>

<!-- Bootstrap 5 Bundle JS CDN with Popper -->
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>

</body>
</html>
