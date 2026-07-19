<?php
/**
 * FoodNexus - Common Navigation Header
 */
require_once 'config.php';
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>FoodNexus - Centralized Food Donation and Redistribution Management System</title>
    <!-- Bootstrap 5 CSS CDN -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <!-- FontAwesome Icons CDN -->
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet">
    <!-- Google Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    
    <style>
        :root {
            --primary-green: #2e7d32;
            --light-green: #e8f5e9;
            --primary-orange: #f57c00;
            --light-orange: #fff3e0;
            --dark-color: #1e293b;
            --gray-color: #64748b;
            --border-radius-lg: 12px;
            --border-radius-sm: 8px;
        }
        
        body {
            font-family: 'Plus Jakarta Sans', sans-serif;
            background-color: #f8fafc;
            color: var(--dark-color);
            min-height: 100vh;
            display: flex;
            flex-direction: column;
        }

        /* Nav Branding */
        .navbar-brand {
            font-weight: 800;
            font-size: 1.5rem;
            color: var(--primary-green) !important;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .brand-orange {
            color: var(--primary-orange);
        }

        /* Nav Links */
        .navbar {
            background-color: #ffffff !important;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
            border-bottom: 1px solid #e2e8f0;
            padding: 15px 0;
        }
        .nav-link {
            font-weight: 500;
            color: var(--dark-color) !important;
            padding: 8px 16px !important;
            border-radius: var(--border-radius-sm);
            transition: all 0.3s ease;
        }
        .nav-link:hover {
            color: var(--primary-green) !important;
            background-color: var(--light-green);
        }
        .nav-link.active {
            color: var(--primary-green) !important;
            background-color: var(--light-green);
            font-weight: 600;
        }

        /* Buttons styling */
        .btn-green {
            background-color: var(--primary-green);
            color: #ffffff;
            font-weight: 600;
            border-radius: var(--border-radius-sm);
            padding: 8px 20px;
            transition: all 0.3s ease;
            border: none;
        }
        .btn-green:hover {
            background-color: #1b5e20;
            color: #ffffff;
            transform: translateY(-2px);
        }
        .btn-orange {
            background-color: var(--primary-orange);
            color: #ffffff;
            font-weight: 600;
            border-radius: var(--border-radius-sm);
            padding: 8px 20px;
            transition: all 0.3s ease;
            border: none;
        }
        .btn-orange:hover {
            background-color: #e65100;
            color: #ffffff;
            transform: translateY(-2px);
        }
        .btn-outline-green {
            border: 2px solid var(--primary-green);
            color: var(--primary-green);
            font-weight: 600;
            border-radius: var(--border-radius-sm);
            padding: 6px 18px;
            transition: all 0.3s ease;
        }
        .btn-outline-green:hover {
            background-color: var(--primary-green);
            color: #ffffff;
        }

        /* Dashboard specific side rail spacing */
        main {
            flex: 1;
        }

        /* Typography spacing helper */
        .text-gradient {
            background: linear-gradient(135deg, var(--primary-green) 0%, var(--primary-orange) 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
        
        .badge-available {
            background-color: var(--light-green);
            color: var(--primary-green);
            border: 1px solid rgba(46, 125, 50, 0.2);
        }
        .badge-assigned {
            background-color: var(--light-orange);
            color: var(--primary-orange);
            border: 1px solid rgba(245, 124, 0, 0.2);
        }
        .badge-distributed {
            background-color: #e2e8f0;
            color: #475569;
            border: 1px solid #cbd5e1;
        }

        .footer {
            background-color: var(--dark-color);
            color: #cbd5e1;
            padding: 40px 0 20px 0;
            margin-top: auto;
        }
    </style>
</head>
<body>

<!-- Responsive Navbar -->
<nav class="navbar navbar-expand-lg navbar-light sticky-top">
    <div class="container">
        <a class="navbar-brand" href="index.php">
            <i class="fa-solid fa-bowl-food text-gradient fs-3"></i>
            <span>Food<span class="brand-orange">Nexus</span></span>
        </a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
            <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="navbarNav">
            <ul class="navbar-nav me-auto mb-2 mb-lg-0">
                <li class="nav-item">
                    <a class="nav-link <?= basename($_SERVER['PHP_SELF']) == 'index.php' ? 'active' : '' ?>" href="index.php">Home</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link <?= basename($_SERVER['PHP_SELF']) == 'about.php' ? 'active' : '' ?>" href="about.php">About</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link <?= basename($_SERVER['PHP_SELF']) == 'contact.php' ? 'active' : '' ?>" href="contact.php">Contact</a>
                </li>
            </ul>
            <div class="d-flex align-items-center gap-3">
                <?php if (isset($_SESSION['user_id'])): ?>
                    <!-- Logged In Links -->
                    <?php if ($_SESSION['user_type'] === 'donor'): ?>
                        <a href="donor_dashboard.php" class="btn btn-outline-green"><i class="fa-solid fa-chart-line me-2"></i>Dashboard</a>
                    <?php elseif ($_SESSION['user_type'] === 'receiver'): ?>
                        <a href="receiver_dashboard.php" class="btn btn-outline-green"><i class="fa-solid fa-hand-holding-heart me-2"></i>Receiver Portal</a>
                    <?php elseif ($_SESSION['user_type'] === 'admin'): ?>
                        <a href="admin_dashboard.php" class="btn btn-orange"><i class="fa-solid fa-user-shield me-2"></i>Admin Area</a>
                    <?php endif; ?>
                    
                    <span class="text-muted d-none d-md-inline">| Hi, <?= htmlspecialchars($_SESSION['user_name']) ?></span>
                    <a href="logout.php" class="btn btn-danger btn-sm"><i class="fa-solid fa-right-from-bracket"></i></a>
                <?php else: ?>
                    <!-- Guest Links -->
                    <a href="login.php" class="btn btn-outline-green">Sign In</a>
                    <div class="dropdown">
                        <button class="btn btn-orange dropdown-toggle" type="button" id="regDropdown" data-bs-toggle="dropdown" aria-expanded="false">
                            Register
                        </button>
                        <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="regDropdown">
                            <li><a class="dropdown-item" href="register_donor.php"><i class="fa-solid fa-hand-holding-dollar text-success me-2"></i>Register as Food Donor</a></li>
                            <li><a class="dropdown-item" href="register_receiver.php"><i class="fa-solid fa-hands-helping text-warning me-2"></i>Register as Receiver (NGO/Orphanage)</a></li>
                        </ul>
                    </div>
                <?php endif; ?>
            </div>
        </div>
    </div>
</nav>

<main>
