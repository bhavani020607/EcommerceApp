const path = require('path');
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

const DB_PATH = path.join(__dirname, 'database.sqlite3');

const images = {
  'Classic Sunglasses': 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1200&q=80',
  'Minimalist Wallet': 'https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&w=1200&q=80',
  'Comfort Running Shoes': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80',
  'Yoga Mat Pro': 'https://images.unsplash.com/photo-1540574163026-643ea20ade25?auto=format&fit=crop&w=1200&q=80',
  'Organic Cotton T-Shirt': 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1200&q=80',
  'Kitchen Knife Set': 'https://images.unsplash.com/photo-1520085609604-0267f2e3b3eb?auto=format&fit=crop&w=1200&q=80',
  'Stainless Steel Water Bottle': 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=80',
  'Ergonomic Office Chair': 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=80',
  'Convertible Laptop Sleeve': 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
  'Wireless Earbuds Pro': 'https://images.unsplash.com/photo-1518444020933-5e4b6b3a1a0f?auto=format&fit=crop&w=1200&q=80',
  'Active Noise-Canceling Headphones': 'https://images.unsplash.com/photo-1518443874862-4c6f3b1e1e2a?auto=format&fit=crop&w=1200&q=80'
};

(async () => {
  const db = await open({ filename: DB_PATH, driver: sqlite3.Database });
  let updated = 0;
  for (const [title, url] of Object.entries(images)) {
    const res = await db.run('UPDATE products SET image = ? WHERE title = ?', url, title);
    if (res.changes && res.changes > 0) updated += res.changes;
  }
  console.log('Updated images for products:', updated);
  await db.close();
})();
