# FoodNexus - Centralized Food Donation and Redistribution Management System

**DBMS Capstone Project**  
*Technology Stack: PHP (Backend), MySQL (Database), Bootstrap 5 (Responsive Frontend), Local Host (XAMPP)*

---

## 📋 Project Description
FoodNexus is a centralized web application designed to bridge the gap between food donors (restaurants, hotels, supermarkets, individuals) and receivers (NGOs, orphanages, old-age homes, charitable organizations). The system facilitates seamless donation posting, real-time request tracking, and admin monitoring to minimize food waste and optimize redistribution.

---

## 🛠️ Step-by-Step Local Setup Instructions (using XAMPP)

Follow these steps to run the PHP-MySQL application locally on your computer:

### Step 1: Install XAMPP
1. Download **XAMPP** for your operating system (Windows, macOS, or Linux) from the official website: [https://www.apachefriends.org/download.html](https://www.apachefriends.org/download.html).
2. Run the installer and proceed with the default settings (ensure both **Apache** and **MySQL** are selected for installation).
3. Open the **XAMPP Control Panel** once installation is complete.

### Step 2: Copy Project Files to XAMPP htdocs
1. Locate your local XAMPP directory (usually `C:\xampp` on Windows or `/Applications/XAMPP` on macOS).
2. Open the `htdocs` folder inside the `xampp` directory.
3. Create a new folder inside `htdocs` named `foodnexus`.
4. Copy all files from this directory (except this README if you wish, but keep the PHP files) and paste them directly into `C:\xampp\htdocs\foodnexus\`.
   *Your directory structure should look like:*
   ```text
   C:\xampp\htdocs\foodnexus\
     ├── config.php
     ├── index.php
     ├── login.php
     ├── register_donor.php
     ├── register_receiver.php
     ├── donor_dashboard.php
     ├── receiver_dashboard.php
     ├── admin_dashboard.php
     ├── add_donation.php
     ├── edit_donation.php
     ├── delete_donation.php
     ├── request_food.php
     ├── reports.php
     ├── logout.php
     ├── about.php
     ├── contact.php
     ├── header.php
     ├── footer.php
     └── foodnexus_db.sql
   ```

### Step 3: Start Services in XAMPP
1. Open the **XAMPP Control Panel**.
2. Click the **Start** button next to **Apache**.
3. Click the **Start** button next to **MySQL**.
4. Both services should now display a green background, indicating they are running.

### Step 4: Import the Database Schema
1. Open your web browser and navigate to: [http://localhost/phpmyadmin/](http://localhost/phpmyadmin/)
2. Click on the **Databases** tab at the top.
3. In the "Create database" field, type **`foodnexus_db`** and select collation `utf8mb4_general_ci`, then click **Create**.
4. Select the newly created `foodnexus_db` database from the left-hand sidebar.
5. Click on the **Import** tab at the top.
6. Click **Choose File** (or Browse) and select the **`foodnexus_db.sql`** file located inside your project folder (`C:\xampp\htdocs\foodnexus\foodnexus_db.sql`).
7. Scroll down to the bottom and click **Import** (or Go).
8. You should see a success message indicating that all SQL tables, indexes, triggers, and views were created successfully!

### Step 5: Run the Application
1. Open your browser and navigate to: [http://localhost/foodnexus/](http://localhost/foodnexus/)
2. You will be greeted by the FoodNexus Home Page!
3. You can now register as a Donor or Receiver, log in, make donations, request food, or log in as an Admin to test the system!

---

## 🔑 Default Admin Account
To log in as the System Administrator on the Login Page:
* **Email:** `admin@foodnexus.com`
* **Password:** `Admin@123`

---

## 📂 Key Features & Database Relational Highlights
* **3NF Database Normalization**: Tables are structured to eliminate redundancy and maintain database integrity.
* **Foreign Key Constraints**: Cascading deletes are configured between users and their respective donations/requests.
* **Automated MySQL Triggers**:
  * `trg_after_request_approved`: Automatically updates donation status to `'Assigned'` when an admin approves a request.
  * `trg_after_request_completed`: Automatically updates donation status to `'Distributed'` when a request is marked as completed/picked up.
* **MySQL Views**:
  * `vw_available_donations`: Simplifies queries on the receiver portal by displaying available donations with donor contact details.
  * `vw_request_history`: Groups requests with details about receiver and donor for administrative logs.
* **Prepared SQL Statements (PDO)**: Full backend protection against SQL Injection vulnerabilities.
* **Secure Password Hashing**: Done using standard PHP `password_hash()` (bcrypt).
