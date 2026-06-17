const express = require('express');
const path = require('path');
const bcrypt = require('bcrypt');
const session = require('express-session');
const SQLiteStore = require('connect-sqlite3')(session);
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(
  session({
    store: new SQLiteStore({ db: 'sessions.sqlite3', dir: __dirname }),
    secret: 'stellar-market-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 }
  })
);

app.use(async (req, res, next) => {
  if (!req.session.cart) {
    req.session.cart = [];
  }
  res.locals.user = req.session.user;
  res.locals.cartCount = req.session.cart.reduce((sum, item) => sum + item.quantity, 0);
  next();
});

function requireAuth(req, res, next) {
  if (!req.session.user) {
    return res.redirect('/login');
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.session.user || req.session.user.role !== 'admin') {
    return res.status(403).send('Access denied');
  }
  next();
}

app.get('/', async (req, res) => {
  const categories = await db.getCategories();
  const search = (req.query.search || '').trim();
  const category = req.query.category || '';
  const products = await db.getProducts({ search, category });
  res.render('index', { products, categories, selectedCategory: category, search });
});

app.get('/search', async (req, res) => {
  const categories = await db.getCategories();
  const search = (req.query.q || '').trim();
  const products = await db.getProducts({ search });
  res.render('index', { products, categories, selectedCategory: '', search });
});

app.get('/category/:category', async (req, res) => {
  const categories = await db.getCategories();
  const category = req.params.category;
  const products = await db.getProducts({ category });
  res.render('index', { products, categories, selectedCategory: category, search: '' });
});

app.get('/product/:id', async (req, res) => {
  const product = await db.getProduct(req.params.id);
  if (!product) {
    return res.status(404).send('Product not found');
  }
  res.render('product', { product });
});

app.post('/cart/add', async (req, res) => {
  const productId = Number(req.body.productId);
  const quantity = Math.max(1, Number(req.body.quantity) || 1);
  const product = await db.getProduct(productId);
  if (!product) {
    return res.redirect('/');
  }

  const cartItem = req.session.cart.find((item) => item.productId === productId);
  if (cartItem) {
    cartItem.quantity += quantity;
  } else {
    req.session.cart.push({ productId, quantity });
  }

  res.redirect('/cart');
});

app.get('/cart', async (req, res) => {
  const cartItems = await Promise.all(
    req.session.cart.map(async (item) => {
      const product = await db.getProduct(item.productId);
      if (!product) {
        return null;
      }
      return {
        ...product,
        quantity: item.quantity,
        subtotal: product.price * item.quantity
      };
    })
  );

  const filtered = cartItems.filter(Boolean);
  const total = filtered.reduce((sum, item) => sum + item.subtotal, 0);
  res.render('cart', { cartItems: filtered, total });
});

app.post('/cart/remove', (req, res) => {
  const productId = Number(req.body.productId);
  req.session.cart = req.session.cart.filter((item) => item.productId !== productId);
  res.redirect('/cart');
});

app.get('/checkout', requireAuth, async (req, res) => {
  const cartItems = await Promise.all(
    req.session.cart.map(async (item) => {
      const product = await db.getProduct(item.productId);
      if (!product) {
        return null;
      }
      return {
        ...product,
        quantity: item.quantity,
        subtotal: product.price * item.quantity
      };
    })
  );

  const filtered = cartItems.filter(Boolean);
  const total = filtered.reduce((sum, item) => sum + item.subtotal, 0);
  res.render('checkout', { cartItems: filtered, total });
});

app.post('/checkout', requireAuth, async (req, res) => {
  if (req.session.cart.length === 0) {
    return res.redirect('/cart');
  }

  const orderId = await db.createOrder(req.session.user.id, req.session.cart);
  req.session.cart = [];
  res.render('order-success', { orderId });
});

app.get('/orders', requireAuth, async (req, res) => {
  const orders = await db.getOrdersByUser(req.session.user.id);
  res.render('orders', { orders });
});

app.get('/admin', requireAuth, requireAdmin, async (req, res) => {
  const products = await db.getProducts();
  const orders = await db.getAllOrders();
  const categories = await db.getCategories();
  res.render('admin', { products, orders, categories });
});

app.post('/admin/product', requireAuth, requireAdmin, async (req, res) => {
  const { title, description, price, image, inventory, category } = req.body;
  await db.createProduct(title, description, Number(price), image, Number(inventory), category);
  res.redirect('/admin');
});

app.post('/admin/product/remove', requireAuth, requireAdmin, async (req, res) => {
  const productId = Number(req.body.productId);
  await db.deleteProduct(productId);
  res.redirect('/admin');
});

app.get('/register', (req, res) => {
  res.render('register', { error: null });
});

app.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.render('register', { error: 'Please complete every field.' });
  }

  const existing = await db.getUserByEmail(email);
  if (existing) {
    return res.render('register', { error: 'Email already in use.' });
  }

  const hashed = await bcrypt.hash(password, 10);
  const userId = await db.createUser(name, email, hashed);
  req.session.user = { id: userId, name, email, role: 'customer' };
  res.redirect('/');
});

app.get('/login', (req, res) => {
  res.render('login', { error: null });
});

app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await db.getUserByEmail(email);
  if (!user) {
    return res.render('login', { error: 'Invalid credentials.' });
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return res.render('login', { error: 'Invalid credentials.' });
  }

  req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role };
  res.redirect('/');
});

app.get('/logout', (req, res) => {
  req.session.destroy(() => res.redirect('/'));
});

app.listen(PORT, () => {
  console.log(`Stellar Market app running at http://localhost:${PORT}`);
});
