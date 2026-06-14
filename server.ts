import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';

const app = express();
app.use(express.json());

const PORT = 3000;
const DB_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'db.json');

// Helper to ensure database directories and pre-seeded database exist
function initDb() {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }

  const initialData = {
    users: [
      {
        id: "admin-1",
        name: "System Administrator Operations", // min 20 chars
        email: "admin@storerate.com",
        password: "Admin123!",
        address: "HQ-7 Central Terminal Building, Security Level 4, Tech Corridor",
        role: "admin",
        createdAt: "2026-06-01T12:00:00Z"
      },
      {
        id: "owner-1",
        name: "Marcus Alexander Smith MD", // min 20 chars
        email: "owner@storerate.com",
        password: "Owner123!",
        address: "124 Fashion Ave, Metropolis, Business Plaza NY-10023",
        role: "owner",
        storeId: "store-1",
        createdAt: "2026-06-02T10:00:00Z"
      },
      {
        id: "owner-2",
        name: "Elizabeth Bennet-Darcy Owner", // min 20 chars
        email: "owner-green@storerate.com",
        password: "Owner123!",
        address: "88 Harvest Way, Springfield, Organic Center Building 12",
        role: "owner",
        storeId: "store-2",
        createdAt: "2026-06-03T11:00:00Z"
      },
      {
        id: "user-1",
        name: "John Alexander Smith Senior", // min 20 chars
        email: "user@storerate.com",
        password: "User123!",
        address: "Street, City, Zip Code, Manhattan New York, USA",
        role: "user",
        createdAt: "2026-06-04T09:00:00Z"
      },
      {
        id: "user-2",
        name: "Marcus Sterling Professional", // min 20 chars
        email: "marcus@storerate.com",
        password: "User123!",
        address: "45 Broadway Plaza, Retail & Service Tech District",
        role: "user",
        createdAt: "2026-06-05T09:30:00Z"
      },
      {
        id: "user-3",
        name: "Elena Rodriguez Local Guide", // min 20 chars
        email: "elena@storerate.com",
        password: "User123!",
        address: "99 Hillside Terrace, Springfield, OR 97477",
        role: "user",
        createdAt: "2026-06-06T14:15:00Z"
      },
      {
        id: "user-4",
        name: "James Dalton Enthusiastic Tester", // min 20 chars
        email: "james@storerate.com",
        password: "User123!",
        address: "Main St & 5th, Riverside Boulevard, CA 92501",
        role: "user",
        createdAt: "2026-06-07T16:45:00Z"
      }
    ],
    stores: [
      {
        id: "store-1",
        name: "Luxe Threads Boutique LLC", // min 20 chars
        email: "luxe@threads.com",
        address: "124 Fashion Ave, Metropolis, Business Plaza NY-10023",
        createdAt: "2026-06-02T10:00:00Z"
      },
      {
        id: "store-2",
        name: "Green Grocer Organic Cooperative", // min 20 chars
        email: "green@grocer.org",
        address: "88 Harvest Way, Springfield, Organic Center Building 12",
        createdAt: "2026-06-03T11:00:00Z"
      },
      {
        id: "store-3",
        name: "TechNexus Hub Electronics", // min 20 chars
        email: "nexus@techhub.com",
        address: "42 Silicon Drive, Tech City, Corridor Route 10A",
        createdAt: "2026-06-04T12:00:00Z"
      },
      {
        id: "store-4",
        name: "Grand Plaza Goods Department", // min 20 chars
        email: "plaza@goods.com",
        address: "Main St & 5th, Riverside Boulevard, CA 92501",
        createdAt: "2026-06-05T13:00:00Z"
      }
    ],
    ratings: [
      {
        id: "rating-1",
        storeId: "store-1",
        userId: "user-2",
        userName: "Marcus Sterling Professional",
        rating: 5,
        updatedAt: "2026-06-11T09:20:00Z"
      },
      {
        id: "rating-2",
        storeId: "store-1",
        userId: "user-3",
        userName: "Elena Rodriguez Local Guide",
        rating: 4,
        updatedAt: "2026-06-11T08:15:00Z"
      },
      {
        id: "rating-3",
        storeId: "store-1",
        userId: "user-4",
        userName: "James Dalton Enthusiastic Tester",
        rating: 5,
        updatedAt: "2026-06-10T15:30:00Z"
      },
      {
        id: "rating-4",
        storeId: "store-2",
        userId: "user-3",
        userName: "Elena Rodriguez Local Guide",
        rating: 3,
        updatedAt: "2026-06-11T07:45:00Z"
      },
      {
        id: "rating-5",
        storeId: "store-3",
        userId: "user-2",
        userName: "Marcus Sterling Professional",
        rating: 5,
        updatedAt: "2026-06-11T05:12:00Z"
      },
      {
        id: "rating-6",
        storeId: "store-3",
        userId: "user-3",
        userName: "Elena Rodriguez Local Guide",
        rating: 4,
        updatedAt: "2026-06-10T12:00:00Z"
      },
      {
        id: "rating-7",
        storeId: "store-4",
        userId: "user-4",
        userName: "James Dalton Enthusiastic Tester",
        rating: 4,
        updatedAt: "2026-06-09T18:30:00Z"
      }
    ]
  };

  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(initialData, null, 2), 'utf-8');
  }
}

initDb();

function readDb() {
  try {
    const content = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(content);
  } catch (err) {
    console.error("Error reading database file", err);
    return { users: [], stores: [], ratings: [] };
  }
}

function writeDb(data: any) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error("Error writing database file", err);
  }
}

// Validation helper routines
function validateEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

function validatePassword(pwd: string): boolean {
  if (pwd.length < 8 || pwd.length > 16) return false;
  const hasUpper = /[A-Z]/.test(pwd);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pwd);
  return hasUpper && hasSpecial;
}

// 1. Unified Registration for User, Owner, and Admin
app.post('/api/register', (req, res) => {
  const { name, email, address, password, role, storeName, storeEmail, storeAddress } = req.body;

  const targetRole = role || 'user';

  if (!name || name.length < 3 || name.length > 60) {
    return res.status(400).json({ error: 'Name must be between 3 and 60 characters.' });
  }
  if (!email || !validateEmail(email)) {
    return res.status(400).json({ error: 'Invalid email address.' });
  }
  if (!address || address.length > 400) {
    return res.status(400).json({ error: 'Address can be up to 400 characters.' });
  }
  if (!password || !validatePassword(password)) {
    return res.status(400).json({ error: 'Password must be 8-16 characters, with at least 1 uppercase and 1 special character.' });
  }
  if (!['user', 'owner', 'admin'].includes(targetRole)) {
    return res.status(400).json({ error: 'Invalid role selection.' });
  }

  // For Store Owner registration, validate store details
  if (targetRole === 'owner') {
    if (!storeName || storeName.length < 3 || storeName.length > 60) {
      return res.status(400).json({ error: 'To register as an Owner, please supply a valid Store Name (3 to 60 characters).' });
    }
    if (!storeEmail || !validateEmail(storeEmail)) {
      return res.status(400).json({ error: 'To register as an Owner, please supply a valid Store Email.' });
    }
    if (!storeAddress || storeAddress.length > 400) {
      return res.status(400).json({ error: 'To register as an Owner, please supply a Store Address (up to 400 chars).' });
    }
  }

  const db = readDb();
  if (db.users.some((u: any) => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(400).json({ error: 'Email already registered.' });
  }

  let storeId = undefined;
  if (targetRole === 'owner') {
    const newStore = {
      id: 'store_' + Date.now(),
      name: storeName,
      email: storeEmail,
      address: storeAddress,
      createdAt: new Date().toISOString()
    };
    db.stores.push(newStore);
    storeId = newStore.id;
  }

  const newUser = {
    id: 'user_' + Date.now(),
    name,
    email,
    address,
    password,
    role: targetRole,
    storeId,
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);
  writeDb(db);

  // Return user without password
  const { password: _, ...userWithoutPassword } = newUser;
  res.json({ success: true, user: userWithoutPassword });
});

// 2. Login Endpoints
app.post('/api/login', (req, res) => {
  const { email, password, role } = req.body;

  if (!email || !password || !role) {
    return res.status(400).json({ error: 'Email, password, and role selection are required.' });
  }

  const db = readDb();
  const user = db.users.find(
    (u: any) =>
      u.email.toLowerCase() === email.toLowerCase() &&
      u.password === password &&
      u.role === role
  );

  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials or incorrect role mapping.' });
  }

  const { password: _, ...userWithoutPassword } = user;
  res.json({ success: true, user: userWithoutPassword });
});

// 3. Update Password
app.post('/api/users/update-password', (req, res) => {
  const { userId, currentPassword, newPassword } = req.body;

  if (!userId || !currentPassword || !newPassword) {
    return res.status(400).json({ error: 'All password fields are required.' });
  }

  if (!validatePassword(newPassword)) {
    return res.status(400).json({ error: 'New password must be 8-16 characters, with 1 uppercase and 1 special character.' });
  }

  const db = readDb();
  const userIndex = db.users.findIndex((u: any) => u.id === userId);

  if (userIndex === -1) {
    return res.status(404).json({ error: 'User not found.' });
  }

  if (db.users[userIndex].password !== currentPassword) {
    return res.status(400).json({ error: 'Incorrect current password.' });
  }

  db.users[userIndex].password = newPassword;
  writeDb(db);

  res.json({ success: true, message: 'Password updated successfully!' });
});

// 4. Stores Listing with cumulative ratings details
app.get('/api/stores', (req, res) => {
  const currentUserId = req.query.userId as string;
  const db = readDb();

  const storesWithRatings = db.stores.map((store: any) => {
    const storeRatings = db.ratings.filter((r: any) => r.storeId === store.id);
    const avgRating = storeRatings.length > 0
      ? parseFloat((storeRatings.reduce((sum: number, r: any) => sum + r.rating, 0) / storeRatings.length).toFixed(1))
      : 0;

    const userRatingObj = currentUserId ? storeRatings.find((r: any) => r.userId === currentUserId) : null;
    const userSubmittedRating = userRatingObj ? userRatingObj.rating : null;

    return {
      ...store,
      overallRating: avgRating,
      ratingsCount: storeRatings.length,
      userRating: userSubmittedRating
    };
  });

  res.json(storesWithRatings);
});

// 5. Submit & Modify Rating
app.post('/api/ratings', (req, res) => {
  const { storeId, userId, rating } = req.body;

  if (!storeId || !userId || rating === undefined) {
    return res.status(400).json({ error: 'Store, User, and Rating values are required.' });
  }

  const rValue = parseInt(rating, 10);
  if (rValue < 1 || rValue > 5) {
    return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
  }

  const db = readDb();
  const user = db.users.find((u: any) => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: 'User record not found.' });
  }

  const store = db.stores.find((s: any) => s.id === storeId);
  if (!store) {
    return res.status(404).json({ error: 'Store record not found.' });
  }

  const existingRatingIndex = db.ratings.findIndex(
    (r: any) => r.storeId === storeId && r.userId === userId
  );

  if (existingRatingIndex > -1) {
    // Modify existing
    db.ratings[existingRatingIndex].rating = rValue;
    db.ratings[existingRatingIndex].updatedAt = new Date().toISOString();
  } else {
    // Submit new
    db.ratings.push({
      id: 'rating_' + Date.now(),
      storeId,
      userId,
      userName: user.name,
      rating: rValue,
      updatedAt: new Date().toISOString()
    });
  }

  writeDb(db);
  res.json({ success: true, message: 'Rating saved successfully!' });
});

// 6. Admin User management LIST & CREATE (including listing ratings for Store Owners)
app.get('/api/admin/users', (req, res) => {
  const db = readDb();

  const usersDecorated = db.users.map((u: any) => {
    // If user is a Store Owner, compute their store's average rating
    let avgStoreRating = null;
    if (u.role === 'owner' && u.storeId) {
      const storeRatings = db.ratings.filter((r: any) => r.storeId === u.storeId);
      avgStoreRating = storeRatings.length > 0
        ? parseFloat((storeRatings.reduce((sum: number, r: any) => sum + r.rating, 0) / storeRatings.length).toFixed(1))
        : 0;
    }

    const { password: _, ...safeUser } = u;
    return {
      ...safeUser,
      rating: avgStoreRating // matching admin reqs: "If the user is a Store Owner, their Rating should also be displayed."
    };
  });

  res.json(usersDecorated);
});

// Admin Add User
app.post('/api/admin/users', (req, res) => {
  const { name, email, password, address, role, storeId } = req.body;

  if (!name || name.length < 3 || name.length > 60) {
    return res.status(400).json({ error: 'Name must be between 3 and 60 characters.' });
  }
  if (!email || !validateEmail(email)) {
    return res.status(400).json({ error: 'Invalid email address.' });
  }
  if (!password || !validatePassword(password)) {
    return res.status(400).json({ error: 'Password must be 8-16 characters, with 1 uppercase and 1 special character.' });
  }
  if (!address || address.length > 400) {
    return res.status(400).json({ error: 'Address can be up to 400 characters.' });
  }
  if (!role || !['admin', 'user', 'owner'].includes(role)) {
    return res.status(400).json({ error: 'Invalid/missing role.' });
  }

  const db = readDb();
  if (db.users.some((u: any) => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(400).json({ error: 'Email already registered.' });
  }

  const newUser: any = {
    id: 'user_' + Date.now(),
    name,
    email,
    address,
    password,
    role,
    createdAt: new Date().toISOString()
  };

  if (role === 'owner' && storeId) {
    newUser.storeId = storeId;
  }

  db.users.push(newUser);
  writeDb(db);

  const { password: _, ...safeUser } = newUser;
  res.json({ success: true, user: safeUser });
});

// Admin Add Store Link (New business listing)
app.post('/api/admin/stores', (req, res) => {
  const { name, email, address } = req.body;

  if (!name || name.length < 3 || name.length > 60) {
    return res.status(400).json({ error: 'Store Name must be between 3 and 60 characters.' });
  }
  if (!email || !validateEmail(email)) {
    return res.status(400).json({ error: 'Invalid store business email.' });
  }
  if (!address || address.length > 400) {
    return res.status(400).json({ error: 'Business address must be up to 400 characters.' });
  }

  const db = readDb();
  const newStore = {
    id: 'store_' + Date.now(),
    name,
    email,
    address,
    createdAt: new Date().toISOString()
  };

  db.stores.push(newStore);
  writeDb(db);

  res.json({ success: true, store: newStore });
});

// Admin Stats
app.get('/api/admin/stats', (req, res) => {
  const db = readDb();
  res.json({
    totalUsers: db.users.length,
    totalStores: db.stores.length,
    totalRatings: db.ratings.length
  });
});

// Activity logs
app.get('/api/admin/activity', (req, res) => {
  const db = readDb();
  // Sort ratings by date desc to simulate real activity feed
  const sortedRatings = [...db.ratings].sort(
    (a: any, b: any) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  const parsedActivity = sortedRatings.map((rating: any) => {
    const store = db.stores.find((s: any) => s.id === rating.storeId);
    return {
      id: rating.id,
      user: rating.userName,
      action: 'RATING',
      target: store ? store.name : 'Unknown Store',
      rating: rating.rating,
      time: rating.updatedAt
    };
  });

  res.json(parsedActivity);
});

// 7. Store Owner Dashboard Details
app.get('/api/owner/details/:userId', (req, res) => {
  const userId = req.params.userId;
  const db = readDb();

  const owner = db.users.find((u: any) => u.id === userId && u.role === 'owner');
  if (!owner) {
    return res.status(404).json({ error: 'Store owner record not found.' });
  }

  const storeId = owner.storeId;
  const store = storeId ? db.stores.find((s: any) => s.id === storeId) : null;

  if (!store && storeId) {
    return res.status(404).json({ error: 'Linked store could not be found.' });
  }

  // Get ratings submitted for this specific store
  const storeRatings = storeId ? db.ratings.filter((r: any) => r.storeId === storeId) : [];

  const avgRating = storeRatings.length > 0
    ? parseFloat((storeRatings.reduce((sum: number, r: any) => sum + r.rating, 0) / storeRatings.length).toFixed(1))
    : 0;

  // View list of users who submitted reviews
  const usersWhoRated = storeRatings.map((rating: any) => {
    const ratingUser = db.users.find((u: any) => u.id === rating.userId);
    return {
      userId: rating.userId,
      userName: rating.userName,
      rating: rating.rating,
      userEmail: ratingUser ? ratingUser.email : 'Unknown Email',
      userAddress: ratingUser ? ratingUser.address : 'Unknown Address',
      updatedAt: rating.updatedAt
    };
  });

  res.json({
    storeName: store ? store.name : 'No store linked',
    address: store ? store.address : 'N/A',
    averageRating: avgRating,
    ratingsCount: storeRatings.length,
    usersWhoRated
  });
});

// 8. Update Owner Profile (Owner edits their details and store details)
app.post('/api/owner/update-profile', (req, res) => {
  const { userId, name, email, address, storeName, storeAddress } = req.body;

  if (!userId) {
    return res.status(400).json({ error: 'User ID is required.' });
  }

  const db = readDb();
  const userIndex = db.users.findIndex((u: any) => u.id === userId);
  if (userIndex === -1) {
    return res.status(404).json({ error: 'Owner not found.' });
  }

  const user = db.users[userIndex];
  if (user.role !== 'owner') {
    return res.status(400).json({ error: 'This route is for Store Owners only.' });
  }

  // Set validations
  if (name && (name.length < 3 || name.length > 60)) {
    return res.status(400).json({ error: 'Name must be between 3 and 60 characters.' });
  }
  if (email && !validateEmail(email)) {
    return res.status(400).json({ error: 'Invalid email address.' });
  }
  if (address && address.length > 400) {
    return res.status(400).json({ error: 'Address must be up to 400 characters.' });
  }

  // Update Owner properties
  if (name) user.name = name;
  if (email) user.email = email;
  if (address) user.address = address;

  // Update Linked Store
  if (user.storeId) {
    const storeIndex = db.stores.findIndex((s: any) => s.id === user.storeId);
    if (storeIndex > -1) {
      if (storeName) {
        if (storeName.length < 3 || storeName.length > 60) {
          return res.status(400).json({ error: 'Store Name must be between 3 and 60 characters.' });
        }
        db.stores[storeIndex].name = storeName;
      }
      if (storeAddress) {
        if (storeAddress.length > 400) {
          return res.status(400).json({ error: 'Store Address must be up to 400 characters.' });
        }
        db.stores[storeIndex].address = storeAddress;
      }
    }
  }

  db.users[userIndex] = user;
  writeDb(db);

  const { password: _, ...safeUser } = user;
  res.json({ success: true, message: 'Profile updated successfully!', user: safeUser });
});

// Admin endpoint: DELETE dynamic user
app.delete('/api/admin/users/:id', (req, res) => {
  const db = readDb();
  const userId = req.params.id;

  const user = db.users.find((u: any) => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }

  // Prevent self-deletion of final admin
  if (user.role === 'admin' && db.users.filter((u: any) => u.role === 'admin').length <= 1) {
    return res.status(400).json({ error: 'Cannot delete the only remaining Administrator' });
  }

  // Delete user from db.users
  db.users = db.users.filter((u: any) => u.id !== userId);

  // If Owner, delete their store + rating listings
  if (user.role === 'owner' && user.storeId) {
    db.stores = db.stores.filter((s: any) => s.id !== user.storeId);
    db.ratings = db.ratings.filter((r: any) => r.storeId !== user.storeId);
  }

  // Delete their ratings if user role
  if (user.role === 'user') {
    db.ratings = db.ratings.filter((r: any) => r.userId !== userId);
  }

  writeDb(db);
  res.json({ success: true, message: 'User deleted successfully.' });
});

// Admin endpoint: DELETE dynamic store
app.delete('/api/admin/stores/:id', (req, res) => {
  const db = readDb();
  const storeId = req.params.id;

  const store = db.stores.find((s: any) => s.id === storeId);
  if (!store) {
    return res.status(404).json({ error: 'Store not found.' });
  }

  db.stores = db.stores.filter((s: any) => s.id !== storeId);
  db.ratings = db.ratings.filter((r: any) => r.storeId !== storeId);

  // De-associate Owner from storeId
  db.users = db.users.map((u: any) => {
    if (u.role === 'owner' && u.storeId === storeId) {
      return { ...u, storeId: undefined };
    }
    return u;
  });

  writeDb(db);
  res.json({ success: true, message: 'Store deleted successfully.' });
});

async function startServer() {
  // Vite as middleware setup for client files in development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`StoreRate full-stack server running on http://localhost:${PORT}`);
  });
}

startServer();
