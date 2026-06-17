const path = require('path');
const sqlite3 = require('sqlite3');
const bcrypt = require('bcrypt');
const { open } = require('sqlite');

const DB_PATH = path.join(__dirname, 'database.sqlite3');

async function openDb() {
  return open({ filename: DB_PATH, driver: sqlite3.Database });
}

async function ensureColumn(db, table, column, definition) {
  const columns = await db.all(`PRAGMA table_info(${table})`);
  if (!columns.some((col) => col.name === column)) {
    await db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

async function initDb() {
  const db = await openDb();
  await db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      price REAL NOT NULL,
      image TEXT NOT NULL,
      inventory INTEGER NOT NULL,
      category TEXT NOT NULL DEFAULT 'General'
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer'
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      total REAL NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY(user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      FOREIGN KEY(order_id) REFERENCES orders(id),
      FOREIGN KEY(product_id) REFERENCES products(id)
    );
  `);

  await ensureColumn(db, 'products', 'category', "TEXT NOT NULL DEFAULT 'General'");
  await ensureColumn(db, 'users', 'role', "TEXT NOT NULL DEFAULT 'customer'");

  const { total } = await db.get('SELECT COUNT(*) AS total FROM products');
  if (total === 0) {
    const products = [
      { title: 'Premium Leather Tote', description: 'A stylish leather tote with room for laptop, phone, and daily essentials.', price: 84.99, image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=900&q=80', inventory: 24, category: 'Bags' },
      { title: 'Active Noise-Canceling Headphones', description: 'Immersive audio, long battery life, and a modern finish for everyday use.', price: 149.99, image: 'https://images.unsplash.com/photo-1512499617640-c2f999193a7b?auto=format&fit=crop&w=900&q=80', inventory: 30, category: 'Electronics' },
      { title: 'Smart Home Speaker', description: 'Voice-controlled speaker with premium sound and integrated home automation.', price: 99.99, image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=900&q=80', inventory: 18, category: 'Home' },
      { title: 'Sleek Sports Watch', description: 'Fitness tracking, notifications, and water resistance for active lifestyles.', price: 129.99, image: 'https://images.unsplash.com/photo-1519125323398-675f0ddb6308?auto=format&fit=crop&w=900&q=80', inventory: 22, category: 'Wearables' },
      { title: 'Modern Desk Lamp', description: 'LED desk lamp with adjustable brightness and clean minimal design.', price: 39.99, image: 'https://images.unsplash.com/photo-1493666438817-866a91353ca9?auto=format&fit=crop&w=900&q=80', inventory: 45, category: 'Home' },
      { title: 'Wireless Earbuds Pro', description: 'Compact earbuds with active noise cancellation and wireless charging case.', price: 79.99, image: 'https://images.unsplash.com/photo-1585386959984-a415522b7f4b?auto=format&fit=crop&w=900&q=80', inventory: 60, category: 'Electronics' },
      { title: 'Convertible Laptop Sleeve', description: 'Protective sleeve with extra pockets and water-resistant finish.', price: 29.99, image: 'https://images.unsplash.com/photo-1523475496153-3d6ccf21a1e2?auto=format&fit=crop&w=900&q=80', inventory: 80, category: 'Bags' },
      { title: 'Ergonomic Office Chair', description: 'Comfortable chair with lumbar support and breathable mesh.', price: 199.99, image: 'https://images.unsplash.com/photo-1562184552-84b0e8bb7f93?auto=format&fit=crop&w=900&q=80', inventory: 12, category: 'Office' },
      { title: 'Stainless Steel Water Bottle', description: 'Insulated bottle keeps drinks cold for 24 hours and hot for 12.', price: 24.99, image: 'https://images.unsplash.com/photo-1526406915892-4f5b6a2c9f46?auto=format&fit=crop&w=900&q=80', inventory: 120, category: 'Outdoors' },
      { title: 'Professional Camera Backpack', description: 'Padded compartments for camera gear and travel essentials.', price: 129.99, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80', inventory: 20, category: 'Bags' },
      { title: 'Portable Bluetooth Speaker', description: 'Rugged speaker with rich bass and long battery life.', price: 59.99, image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=900&q=80', inventory: 75, category: 'Electronics' },
      { title: 'Kitchen Knife Set', description: 'High-carbon stainless steel knives for professional home cooks.', price: 89.99, image: 'https://images.unsplash.com/photo-1542444459-db0f1d9b9d2b?auto=format&fit=crop&w=900&q=80', inventory: 40, category: 'Kitchen' },
      { title: 'Organic Cotton T-Shirt', description: 'Soft, breathable tee made from sustainable cotton.', price: 19.99, image: 'https://images.unsplash.com/photo-1523381215291-8d3cead13475?auto=format&fit=crop&w=900&q=80', inventory: 200, category: 'Apparel' },
      { title: 'Yoga Mat Pro', description: 'Non-slip yoga mat with extra cushioning for comfort.', price: 34.99, image: 'https://images.unsplash.com/photo-1543168256-4188115766b6?auto=format&fit=crop&w=900&q=80', inventory: 90, category: 'Fitness' },
      { title: 'LED Ring Light', description: 'Adjustable brightness for video calls and content creation.', price: 49.99, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80', inventory: 55, category: 'Electronics' },
      { title: 'Comfort Running Shoes', description: 'Lightweight shoes built for daily runs and training.', price: 74.99, image: 'https://images.unsplash.com/photo-1515548211757-4c1a1f8b1f3e?auto=format&fit=crop&w=900&q=80', inventory: 65, category: 'Apparel' },
      { title: 'Minimalist Wallet', description: 'Slim RFID-blocking wallet with quick access slots.', price: 24.99, image: 'https://images.unsplash.com/photo-1532634726-8b9fb99825ee?auto=format&fit=crop&w=900&q=80', inventory: 140, category: 'Accessories' },
      { title: 'Adjustable Standing Desk', description: 'Height-adjustable desk with quiet motor and memory presets.', price: 349.99, image: 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=900&q=80', inventory: 8, category: 'Office' },
      { title: 'Classic Sunglasses', description: 'UV protection with an iconic style for every occasion.', price: 29.99, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80', inventory: 60, category: 'Accessories' }
    ];

    const stmt = await db.prepare('INSERT INTO products (title, description, price, image, inventory, category) VALUES (?, ?, ?, ?, ?, ?)');
    for (const product of products) {
      await stmt.run(product.title, product.description, product.price, product.image, product.inventory, product.category);
    }
    await stmt.finalize();
  }

  const { total: userCount } = await db.get('SELECT COUNT(*) AS total FROM users');
  if (userCount === 0) {
    const adminPassword = await bcrypt.hash('Admin123!', 10);
    await db.run('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)', 'Stellar Market Admin', 'admin@stellar-market.tech', adminPassword, 'admin');
  }

  return db;
}

async function getProducts(filters = {}) {
  const db = await initDb();
  let query = 'SELECT * FROM products';
  const conditions = [];
  const params = [];

  if (filters.search) {
    conditions.push('(title LIKE ? OR description LIKE ?)');
    params.push(`%${filters.search}%`, `%${filters.search}%`);
  }

  if (filters.category) {
    conditions.push('category = ?');
    params.push(filters.category);
  }

  if (conditions.length) {
    query += ` WHERE ${conditions.join(' AND ')}`;
  }

  query += ' ORDER BY id DESC';
  return db.all(query, ...params);
}

async function getProduct(id) {
  const db = await initDb();
  return db.get('SELECT * FROM products WHERE id = ?', id);
}

async function getCategories() {
  const db = await initDb();
  return db.all('SELECT DISTINCT category FROM products ORDER BY category');
}

async function createProduct(title, description, price, image, inventory, category) {
  const db = await initDb();
  const result = await db.run(
    'INSERT INTO products (title, description, price, image, inventory, category) VALUES (?, ?, ?, ?, ?, ?)',
    title,
    description,
    price,
    image,
    inventory,
    category || 'General'
  );
  return result.lastID;
}

async function deleteProduct(id) {
  const db = await initDb();
  await db.run('DELETE FROM products WHERE id = ?', id);
}

async function getUserByEmail(email) {
  const db = await initDb();
  return db.get('SELECT * FROM users WHERE email = ?', email);
}

async function createUser(name, email, password, role = 'customer') {
  const db = await initDb();
  const result = await db.run('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)', name, email, password, role);
  return result.lastID;
}

async function createOrder(userId, cart) {
  const db = await initDb();
  const items = await Promise.all(
    cart.map(async (cartItem) => {
      const product = await getProduct(cartItem.productId);
      return { product, quantity: cartItem.quantity };
    })
  );

  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const order = await db.run('INSERT INTO orders (user_id, total, created_at) VALUES (?, ?, ?)', userId, total, new Date().toISOString());
  const orderId = order.lastID;

  const itemStmt = await db.prepare('INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)');
  for (const item of items) {
    await itemStmt.run(orderId, item.product.id, item.quantity, item.product.price);
  }
  await itemStmt.finalize();

  return orderId;
}

async function getOrdersByUser(userId) {
  const db = await initDb();
  const orders = await db.all('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', userId);
  for (const order of orders) {
    order.items = await db.all(
      `SELECT oi.quantity, oi.price, p.title FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = ?`,
      order.id
    );
  }
  return orders;
}

async function getAllOrders() {
  const db = await initDb();
  const orders = await db.all(
    `SELECT o.*, u.name AS user_name, u.email AS user_email
     FROM orders o
     JOIN users u ON o.user_id = u.id
     ORDER BY o.created_at DESC`
  );
  for (const order of orders) {
    order.items = await db.all(
      `SELECT oi.quantity, oi.price, p.title FROM order_items oi
       JOIN products p ON oi.product_id = p.id
       WHERE oi.order_id = ?`,
      order.id
    );
  }
  return orders;
}

module.exports = {
  getProducts,
  getProduct,
  getCategories,
  createProduct,
  deleteProduct,
  getUserByEmail,
  createUser,
  createOrder,
  getOrdersByUser,
  getAllOrders
};
