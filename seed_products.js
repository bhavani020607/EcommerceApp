const db = require('./db');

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

(async () => {
  try {
    const existing = await db.getProducts();
    const existingTitles = new Set(existing.map((p) => p.title));
    let inserted = 0;
    for (const p of products) {
      if (!existingTitles.has(p.title)) {
        await db.createProduct(p.title, p.description, p.price, p.image, p.inventory, p.category);
        inserted++;
      }
    }
    console.log('Seed complete. Inserted:', inserted);
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
})();
