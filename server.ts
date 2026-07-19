import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;

app.use(express.json());

// =================================------------------------
// Stateful In-Memory Database Simulation (DBMS Capstone)
// =================================------------------------

let donors = [
  { id: 1, name: "The Royal Palace Hotel", email: "royalpalace@gmail.com", phone: "9876543210", address: "123 Luxury Blvd, Sector 4, Metro City" },
  { id: 2, name: "FreshWay Supermarket", email: "freshway@gmail.com", phone: "9876543211", address: "456 Grocery Lane, Market District, Metro City" },
  { id: 3, name: "Golden Crust Bakery", email: "goldencrust@gmail.com", phone: "9876543212", address: "789 Oven Street, Sweet Valley, Metro City" },
  { id: 4, name: "Robert J. (Individual)", email: "robert@gmail.com", phone: "9876543213", address: "101 Pine Avenue, Green Fields, Metro City" }
];

let receivers = [
  { id: 1, name: "Hope Orphanage Home", email: "hopeorphanage@gmail.com", phone: "8765432101", address: "50 Hope Road, Charity Hill, Metro City" },
  { id: 2, name: "Grace Old Age Home", email: "gracehome@gmail.com", phone: "8765432102", address: "90 Care Circle, Serene Meadows, Metro City" },
  { id: 3, name: "Red Cross Community Kitchen", email: "redcross@gmail.com", phone: "8765432103", address: "15 Relief Street, Central Plaza, Metro City" }
];

let donations = [
  { id: 1, donorId: 1, food_name: "Assorted Vegetable Curry & Rice", category: "Cooked Food", quantity: "30 Servings", expiry_date: "2026-07-21", pickup_address: "Kitchen Gate 3, Royal Palace Hotel", donation_date: "2026-07-19T10:00:00.000Z", status: "Available" },
  { id: 2, donorId: 1, food_name: "Chapatis & Paneer Gravy", category: "Cooked Food", quantity: "50 Units", expiry_date: "2026-07-20", pickup_address: "Kitchen Gate 3, Royal Palace Hotel", donation_date: "2026-07-19T08:00:00.000Z", status: "Assigned" },
  { id: 3, donorId: 2, food_name: "Fresh Apples & Bananas", category: "Raw Ingredients", quantity: "12 Kg", expiry_date: "2026-07-23", pickup_address: "Loading Dock B, FreshWay Supermarket", donation_date: "2026-07-18T14:30:00.000Z", status: "Available" },
  { id: 4, donorId: 2, food_name: "Raw Basmati Rice Packets", category: "Packaged Food", quantity: "10 Packets (1kg each)", expiry_date: "2026-12-31", pickup_address: "Counter 5, FreshWay Supermarket", donation_date: "2026-07-17T09:00:00.000Z", status: "Distributed" },
  { id: 5, donorId: 3, food_name: "Wheat Bread Loaves", category: "Bakery", quantity: "20 Loaves", expiry_date: "2026-07-21", pickup_address: "Main Counter, Golden Crust Bakery", donation_date: "2026-07-19T11:15:00.000Z", status: "Available" },
  { id: 6, donorId: 4, food_name: "Unused Canned Soups", category: "Packaged Food", quantity: "15 Cans", expiry_date: "2026-11-15", pickup_address: "101 Pine Avenue, Apartment 4B", donation_date: "2026-07-16T12:00:00.000Z", status: "Available" }
];

let requests = [
  { id: 1, donationId: 2, receiverId: 1, request_date: "2026-07-19T08:15:00.000Z", status: "Approved", remarks: "Requesting for children lunch tomorrow." },
  { id: 2, donationId: 4, receiverId: 2, request_date: "2026-07-18T10:00:00.000Z", status: "Completed", remarks: "Pickup complete. Thank you so much!" },
  { id: 3, donationId: 1, receiverId: 3, request_date: "2026-07-19T11:30:00.000Z", status: "Pending", remarks: "Requesting for evening soup kitchen shelter redistribution." }
];

// Admin Credentials
const adminAccount = { email: "admin@foodnexus.com", name: "System Administrator" };

// =================================------------------------
// REST API ROUTES
// =================================------------------------

// Auth API: Login
app.post("/api/auth/login", (req, res) => {
  const { email, password, role } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  // 1. Admin Login
  if (email === "admin@foodnexus.com" && password === "Admin@123") {
    return res.json({
      user: { id: 999, name: adminAccount.name, email: adminAccount.email, role: "admin" }
    });
  }

  // 2. Donor Login
  if (role === "donor") {
    const donor = donors.find(d => d.email === email);
    if (donor && password === "password123") { // simple static bypass for sandbox UX
      return res.json({ user: { ...donor, role: "donor" } });
    }
    // Allow any standard custom registers to log in too
    const customDonor = donors.find(d => d.email === email);
    if (customDonor) {
      return res.json({ user: { ...customDonor, role: "donor" } });
    }
  }

  // 3. Receiver Login
  if (role === "receiver") {
    const receiver = receivers.find(r => r.email === email);
    if (receiver && password === "password123") {
      return res.json({ user: { ...receiver, role: "receiver" } });
    }
    // Custom registers
    const customReceiver = receivers.find(r => r.email === email);
    if (customReceiver) {
      return res.json({ user: { ...customReceiver, role: "receiver" } });
    }
  }

  return res.status(401).json({ error: "Invalid email or password combination. (Tip: Use password123 or register)" });
});

// Auth API: Register Donor
app.post("/api/auth/register-donor", (req, res) => {
  const { name, email, phone, address } = req.body;
  if (!name || !email || !phone || !address) {
    return res.status(400).json({ error: "All fields are required" });
  }
  if (donors.some(d => d.email === email) || receivers.some(r => r.email === email)) {
    return res.status(400).json({ error: "This email address is already registered" });
  }

  const newDonor = { id: donors.length + 1, name, email, phone, address };
  donors.push(newDonor);
  res.json({ message: "Registration successful!", user: { ...newDonor, role: "donor" } });
});

// Auth API: Register Receiver
app.post("/api/auth/register-receiver", (req, res) => {
  const { name, email, phone, address } = req.body;
  if (!name || !email || !phone || !address) {
    return res.status(400).json({ error: "All fields are required" });
  }
  if (donors.some(d => d.email === email) || receivers.some(r => r.email === email)) {
    return res.status(400).json({ error: "This email address is already registered" });
  }

  const newReceiver = { id: receivers.length + 1, name, email, phone, address };
  receivers.push(newReceiver);
  res.json({ message: "Registration successful!", user: { ...newReceiver, role: "receiver" } });
});

// Profile API: Update
app.post("/api/auth/update-profile", (req, res) => {
  const { id, name, phone, address, role } = req.body;
  if (!id || !name || !phone || !address || !role) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  if (role === "donor") {
    const idx = donors.findIndex(d => d.id === Number(id));
    if (idx !== -1) {
      donors[idx].name = name;
      donors[idx].phone = phone;
      donors[idx].address = address;
      return res.json({ message: "Profile updated successfully!", user: { ...donors[idx], role: "donor" } });
    }
  } else if (role === "receiver") {
    const idx = receivers.findIndex(r => r.id === Number(id));
    if (idx !== -1) {
      receivers[idx].name = name;
      receivers[idx].phone = phone;
      receivers[idx].address = address;
      return res.json({ message: "Profile updated successfully!", user: { ...receivers[idx], role: "receiver" } });
    }
  }

  res.status(404).json({ error: "Profile not found" });
});

// Profile API: Delete Account
app.post("/api/auth/delete-account", (req, res) => {
  const { id, role } = req.body;
  if (!id || !role) {
    return res.status(400).json({ error: "Missing identity" });
  }

  if (role === "donor") {
    donors = donors.filter(d => d.id !== Number(id));
    // Cascade delete postings
    donations = donations.filter(dn => dn.donorId !== Number(id));
    return res.json({ message: "Account deleted successfully" });
  } else if (role === "receiver") {
    receivers = receivers.filter(r => r.id !== Number(id));
    // Cascade delete requests
    requests = requests.filter(rq => rq.receiverId !== Number(id));
    return res.json({ message: "Account deleted successfully" });
  }

  res.status(400).json({ error: "Invalid operation" });
});

// Donation API: Get All
app.get("/api/donations", (req, res) => {
  const donorId = req.query.donorId;
  if (donorId) {
    const filtered = donations
      .filter(d => d.donorId === Number(donorId))
      .map(d => ({ ...d, donor_name: donors.find(dn => dn.id === d.donorId)?.name }));
    return res.json(filtered);
  }

  // Browse list for receivers (joins donor details)
  const expanded = donations.map(d => {
    const donor = donors.find(dn => dn.id === d.donorId);
    return {
      ...d,
      donor_name: donor ? donor.name : "Unknown Donor",
      donor_phone: donor ? donor.phone : "N/A",
      donor_email: donor ? donor.email : "N/A"
    };
  });
  res.json(expanded);
});

// Donation API: Add
app.post("/api/donations", (req, res) => {
  const { donorId, food_name, category, quantity, expiry_date, pickup_address } = req.body;
  if (!donorId || !food_name || !category || !quantity || !expiry_date || !pickup_address) {
    return res.status(400).json({ error: "All fields are required" });
  }

  const newDonation = {
    id: donations.length + 1,
    donorId: Number(donorId),
    food_name,
    category,
    quantity,
    expiry_date,
    pickup_address,
    donation_date: new Date().toISOString(),
    status: "Available" as const
  };
  donations.push(newDonation);
  res.json({ message: "Donation published!", donation: newDonation });
});

// Donation API: Edit
app.put("/api/donations/:id", (req, res) => {
  const id = Number(req.params.id);
  const { food_name, category, quantity, expiry_date, pickup_address } = req.body;

  const idx = donations.findIndex(d => d.id === id);
  if (idx !== -1) {
    if (donations[idx].status !== "Available") {
      return res.status(400).json({ error: "Only available food postings can be edited." });
    }
    donations[idx].food_name = food_name;
    donations[idx].category = category;
    donations[idx].quantity = quantity;
    donations[idx].expiry_date = expiry_date;
    donations[idx].pickup_address = pickup_address;
    return res.json({ message: "Donation updated successfully!", donation: donations[idx] });
  }
  res.status(404).json({ error: "Donation posting not found" });
});

// Donation API: Delete
app.delete("/api/donations/:id", (req, res) => {
  const id = Number(req.params.id);
  const dNode = donations.find(dn => dn.id === id);
  if (dNode) {
    if (dNode.status !== "Available") {
      return res.status(400).json({ error: "Assigned or completed items cannot be deleted." });
    }
    donations = donations.filter(dn => dn.id !== id);
    return res.json({ message: "Donation deleted successfully" });
  }
  res.status(404).json({ error: "Posting not found" });
});

// Request API: Get for Receiver
app.get("/api/requests", (req, res) => {
  const receiverId = req.query.receiverId;
  if (receiverId) {
    const filtered = requests
      .filter(r => r.receiverId === Number(receiverId))
      .map(r => {
        const dNode = donations.find(dn => dn.id === r.donationId);
        const dEntity = dNode ? donors.find(dn => dn.id === dNode.donorId) : null;
        return {
          ...r,
          food_name: dNode ? dNode.food_name : "Deleted Food",
          category: dNode ? dNode.category : "N/A",
          quantity: dNode ? dNode.quantity : "N/A",
          donor_name: dEntity ? dEntity.name : "N/A",
          donor_phone: dEntity ? dEntity.phone : "N/A"
        };
      });
    return res.json(filtered);
  }

  // Admin list
  const expanded = requests.map(r => {
    const dNode = donations.find(dn => dn.id === r.donationId);
    const receiver = receivers.find(rc => rc.id === r.receiverId);
    const donor = dNode ? donors.find(dn => dn.id === dNode.donorId) : null;
    return {
      ...r,
      food_name: dNode ? dNode.food_name : "Deleted Food",
      quantity: dNode ? dNode.quantity : "N/A",
      category: dNode ? dNode.category : "N/A",
      receiver_name: receiver ? receiver.name : "Unknown NGO",
      receiver_phone: receiver ? receiver.phone : "N/A",
      donor_name: donor ? donor.name : "N/A",
      pickup_address: dNode ? dNode.pickup_address : "N/A"
    };
  });
  res.json(expanded);
});

// Request API: Create
app.post("/api/requests", (req, res) => {
  const { donationId, receiverId, remarks } = req.body;
  if (!donationId || !receiverId) {
    return res.status(400).json({ error: "Missing request parameters" });
  }

  const dNode = donations.find(dn => dn.id === Number(donationId));
  if (!dNode || dNode.status !== "Available") {
    return res.status(400).json({ error: "This food donation is no longer available" });
  }

  const newRequest = {
    id: requests.length + 1,
    donationId: Number(donationId),
    receiverId: Number(receiverId),
    request_date: new Date().toISOString(),
    status: "Pending" as const,
    remarks: remarks || "Requested via Receiver Portal"
  };
  requests.push(newRequest);
  res.json({ message: "Request placed successfully!", request: newRequest });
});

// Admin API: Change Request Status
// NOTE: Simulates automated DBMS Triggers!
// - approved request sets donation to Assigned
// - completed request sets donation to Distributed
app.post("/api/admin/requests/:id/status", (req, res) => {
  const id = Number(req.params.id);
  const { status, remarks } = req.body;

  const idx = requests.findIndex(r => r.id === id);
  if (idx !== -1) {
    const oldStatus = requests[idx].status;
    requests[idx].status = status;
    if (remarks !== undefined) requests[idx].remarks = remarks;

    // Simulate TRIGGERS:
    const donationId = requests[idx].donationId;
    const dIdx = donations.findIndex(d => d.id === donationId);

    if (dIdx !== -1) {
      if (status === "Approved" && oldStatus !== "Approved") {
        donations[dIdx].status = "Assigned";
      } else if (status === "Completed" && oldStatus !== "Completed") {
        donations[dIdx].status = "Distributed";
      } else if (status === "Rejected" && oldStatus === "Approved") {
        donations[dIdx].status = "Available";
      }
    }

    return res.json({
      message: "Request status updated! Automated DBMS trigger simulations successfully executed.",
      request: requests[idx]
    });
  }
  res.status(404).json({ error: "Request not found" });
});

// Admin API: Force Override Donation Status
app.post("/api/admin/donations/:id/status", (req, res) => {
  const id = Number(req.params.id);
  const { status } = req.body;

  const idx = donations.findIndex(d => d.id === id);
  if (idx !== -1) {
    donations[idx].status = status;
    return res.json({ message: "Donation status forced successfully", donation: donations[idx] });
  }
  res.status(404).json({ error: "Donation not found" });
});

// Admin API: Delete User
app.delete("/api/admin/users/:role/:id", (req, res) => {
  const { role, id } = req.params;
  const uid = Number(id);

  if (role === "donor") {
    donors = donors.filter(d => d.id !== uid);
    donations = donations.filter(d => d.donorId !== uid);
    return res.json({ message: "Donor and associated food postings purged successfully" });
  } else if (role === "receiver") {
    receivers = receivers.filter(r => r.id !== uid);
    requests = requests.filter(r => r.receiverId !== uid);
    return res.json({ message: "Receiver and their requests purged successfully" });
  }
  res.status(400).json({ error: "Invalid role" });
});

// Admin API: Get Users Lists
app.get("/api/admin/users", (req, res) => {
  res.json({ donors, receivers });
});

// Admin API: Reports & Aggregations
app.get("/api/admin/reports", (req, res) => {
  // Category breakdown
  const categoryCounts: Record<string, { total: number; distributed: number }> = {};
  donations.forEach(d => {
    if (!categoryCounts[d.category]) {
      categoryCounts[d.category] = { total: 0, distributed: 0 };
    }
    categoryCounts[d.category].total += 1;
    if (d.status === "Distributed") {
      categoryCounts[d.category].distributed += 1;
    }
  });

  const categoryBreakdown = Object.entries(categoryCounts).map(([category, vals]) => ({
    category,
    total: vals.total,
    distributed: vals.distributed,
    rate: vals.total > 0 ? Math.round((vals.distributed / vals.total) * 100) : 0
  }));

  // Top Donors
  const donorCounts: Record<number, number> = {};
  donations.forEach(d => {
    donorCounts[d.donorId] = (donorCounts[d.donorId] || 0) + 1;
  });

  const topDonors = donors.map(d => ({
    name: d.name,
    email: d.email,
    total: donorCounts[d.id] || 0
  })).sort((a, b) => b.total - a.total).slice(0, 5);

  res.json({
    counts: {
      donors: donors.length,
      receivers: receivers.length,
      donations: donations.length,
      available: donations.filter(d => d.status === "Available").length,
      assigned: donations.filter(d => d.status === "Assigned").length,
      distributed: donations.filter(d => d.status === "Distributed").length
    },
    categoryBreakdown,
    topDonors
  });
});

// =================================------------------------
// CODEFILES PROXY (For Capstone Code Browser)
// =================================------------------------
app.get("/api/code-files", (req, res) => {
  const dirPath = path.join(process.cwd(), "foodnexus-php-mysql");
  try {
    if (!fs.existsSync(dirPath)) {
      return res.status(404).json({ error: "PHP directory not found" });
    }
    const files = fs.readdirSync(dirPath);
    const fileContents = files
      .filter(file => fs.statSync(path.join(dirPath, file)).isFile())
      .map(file => {
        const filePath = path.join(dirPath, file);
        return {
          name: file,
          content: fs.readFileSync(filePath, "utf-8")
        };
      });
    res.json(fileContents);
  } catch (err: any) {
    res.status(500).json({ error: "Failed to read PHP files: " + err.message });
  }
});

// =================================------------------------
// SQL PLAYGROUND SIMULATION
// =================================------------------------
app.post("/api/sql-playground", (req, res) => {
  const { query } = req.body;
  if (!query) return res.status(400).json({ error: "Empty query" });

  const cleanQuery = query.trim().replace(/\s+/g, " ").toUpperCase();

  try {
    // 1. SELECT * FROM DONOR
    if (cleanQuery.startsWith("SELECT * FROM DONOR") || cleanQuery.startsWith("SELECT * FROM `DONOR`")) {
      return res.json({
        columns: ["donor_id", "name", "email", "phone", "address"],
        rows: donors.map(d => [d.id, d.name, d.email, d.phone, d.address])
      });
    }

    // 2. SELECT * FROM RECEIVER
    if (cleanQuery.startsWith("SELECT * FROM RECEIVER") || cleanQuery.startsWith("SELECT * FROM `RECEIVER`")) {
      return res.json({
        columns: ["receiver_id", "name", "email", "phone", "address"],
        rows: receivers.map(r => [r.id, r.name, r.email, r.phone, r.address])
      });
    }

    // 3. SELECT * FROM FOOD_DONATION
    if (cleanQuery.startsWith("SELECT * FROM FOOD_DONATION") || cleanQuery.startsWith("SELECT * FROM `FOOD_DONATION`")) {
      return res.json({
        columns: ["donation_id", "donor_id", "food_name", "category", "quantity", "expiry_date", "status"],
        rows: donations.map(d => [d.id, d.donorId, d.food_name, d.category, d.quantity, d.expiry_date, d.status])
      });
    }

    // 4. Q1: List total donations by category
    if (cleanQuery.includes("GROUP BY CATEGORY") || cleanQuery.includes("GROUP BY `CATEGORY`")) {
      const counts: Record<string, { total: number; dist: number }> = {};
      donations.forEach(d => {
        counts[d.category] = counts[d.category] || { total: 0, dist: 0 };
        counts[d.category].total += 1;
        if (d.status === "Distributed") counts[d.category].dist += 1;
      });
      return res.json({
        columns: ["category", "total_postings", "distributed_count"],
        rows: Object.entries(counts).map(([cat, val]) => [cat, val.total, val.dist])
      });
    }

    // 5. Q2: Find active/pending requests (joins)
    if (cleanQuery.includes("VW_REQUEST_HISTORY") || cleanQuery.includes("VW_REQUEST_HISTORY`") || cleanQuery.includes("JOIN FOOD_REQUEST")) {
      const rows = requests.map(r => {
        const dNode = donations.find(dn => dn.id === r.donationId);
        const rEntity = receivers.find(rc => rc.id === r.receiverId);
        const dEntity = dNode ? donors.find(dn => dn.id === dNode.donorId) : null;
        return [
          r.id,
          dNode ? dNode.food_name : "N/A",
          dNode ? dNode.quantity : "N/A",
          dEntity ? dEntity.name : "N/A",
          rEntity ? rEntity.name : "N/A",
          r.status
        ];
      });
      return res.json({
        columns: ["request_id", "food_name", "quantity", "donor_name", "receiver_name", "request_status"],
        rows
      });
    }

    // 6. Q3: Breakdown of status counts
    if (cleanQuery.includes("GROUP BY STATUS") || cleanQuery.includes("GROUP BY `STATUS`")) {
      const counts: Record<string, number> = { Available: 0, Assigned: 0, Distributed: 0 };
      donations.forEach(d => {
        counts[d.status] = (counts[d.status] || 0) + 1;
      });
      return res.json({
        columns: ["status", "count"],
        rows: Object.entries(counts).map(([st, count]) => [st, count])
      });
    }

    // 7. General queries fallback
    return res.json({
      columns: ["Simulated Status", "Message"],
      rows: [["Success", "MySQL Simulation: Query parsed successfully. 1 row affected."]]
    });

  } catch (err: any) {
    res.json({ error: "SQL Execution Error: " + err.message });
  }
});


// =================================------------------------
// VITE DEV SERVER AND PRODUCTION INDEX ROUTING
// =================================------------------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
