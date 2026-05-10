const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;
const DB_FILE = path.join(__dirname, 'db.json');
const UPLOADS_DIR = path.join(__dirname, 'public', 'uploads');

// Ensure directories exist
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Default DB
const defaultDB = {
  products: [
    { id: 1, name: "Réfrigérateur Samsung 350L", cat: "Réfrigérateurs", price: 85000, oldPrice: 95000, desc: "Réfrigérateur No-Frost, 350L, classe A++. Garantie 2 ans.", icon: "❄️", badge: "Promo", image: null },
    { id: 2, name: "Machine à laver LG 7kg", cat: "Machines à laver", price: 62000, oldPrice: null, desc: "Lave-linge frontal 7kg, 1200tr/min, 15 programmes.", icon: "🌀", badge: "", image: null },
    { id: 3, name: "TV Samsung 55\" 4K Smart", cat: "TV & Audio", price: 120000, oldPrice: 135000, desc: "Smart TV 4K UHD, HDR, Wi-Fi intégré, Netflix prêt.", icon: "📺", badge: "Promo", image: null },
    { id: 4, name: "Climatiseur Condor 18000 BTU", cat: "Climatiseurs", price: 75000, oldPrice: null, desc: "Split mural inverter, chaud/froid, télécommande incluse.", icon: "❄️", badge: "Nouveau", image: null },
    { id: 5, name: "Cuisinière Brandt 60cm", cat: "Cuisine", price: 55000, oldPrice: 60000, desc: "Cuisinière 4 feux gaz + four électrique, inox.", icon: "🍳", badge: "", image: null },
    { id: 6, name: "Aspirateur Rowenta", cat: "Petit électroménager", price: 18000, oldPrice: null, desc: "Sans sac, 2200W, filtre HEPA.", icon: "🧹", badge: "Nouveau", image: null }
  ],
  orders: [],
  settings: { cibNumber: "", cibOwner: "", adminPassword: "nacer2024" },
  nextId: 7
};

function readDB() {
  try {
    if (!fs.existsSync(DB_FILE)) { fs.writeFileSync(DB_FILE, JSON.stringify(defaultDB, null, 2)); return defaultDB; }
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch (e) { return defaultDB; }
}

function writeDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// Multer storage for product images
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `product_${Date.now()}${ext}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(UPLOADS_DIR));

// ===== PRODUCTS =====
app.get('/api/products', (req, res) => {
  const db = readDB();
  res.json(db.products);
});

app.post('/api/products', upload.single('image'), (req, res) => {
  const db = readDB();
  const { name, cat, price, oldPrice, desc, icon, badge } = req.body;
  const product = {
    id: db.nextId++,
    name, cat,
    price: parseInt(price),
    oldPrice: oldPrice ? parseInt(oldPrice) : null,
    desc, icon, badge,
    image: req.file ? `/uploads/${req.file.filename}` : null
  };
  db.products.push(product);
  writeDB(db);
  res.json(product);
});

app.put('/api/products/:id', upload.single('image'), (req, res) => {
  const db = readDB();
  const idx = db.products.findIndex(p => p.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const { name, cat, price, oldPrice, desc, icon, badge } = req.body;
  // Delete old image if new one uploaded
  if (req.file && db.products[idx].image) {
    const oldPath = path.join(__dirname, 'public', db.products[idx].image);
    if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
  }
  db.products[idx] = {
    ...db.products[idx],
    name, cat,
    price: parseInt(price),
    oldPrice: oldPrice ? parseInt(oldPrice) : null,
    desc, icon, badge,
    image: req.file ? `/uploads/${req.file.filename}` : db.products[idx].image
  };
  writeDB(db);
  res.json(db.products[idx]);
});

app.delete('/api/products/:id', (req, res) => {
  const db = readDB();
  const idx = db.products.findIndex(p => p.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  if (db.products[idx].image) {
    const imgPath = path.join(__dirname, 'public', db.products[idx].image);
    if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
  }
  db.products.splice(idx, 1);
  writeDB(db);
  res.json({ success: true });
});

app.delete('/api/products/:id/image', (req, res) => {
  const db = readDB();
  const idx = db.products.findIndex(p => p.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  if (db.products[idx].image) {
    const imgPath = path.join(__dirname, 'public', db.products[idx].image);
    if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    db.products[idx].image = null;
    writeDB(db);
  }
  res.json({ success: true });
});

// ===== ORDERS =====
app.get('/api/orders', (req, res) => {
  const db = readDB();
  res.json(db.orders);
});

app.post('/api/orders', (req, res) => {
  const db = readDB();
  const order = {
    id: Date.now(),
    num: db.orders.length + 1,
    ...req.body,
    status: 'new',
    date: new Date().toLocaleDateString('fr-DZ'),
    createdAt: new Date().toISOString()
  };
  db.orders.unshift(order);
  writeDB(db);
  res.json(order);
});

app.put('/api/orders/:id/status', (req, res) => {
  const db = readDB();
  const order = db.orders.find(o => o.id === parseInt(req.params.id));
  if (!order) return res.status(404).json({ error: 'Not found' });
  order.status = req.body.status;
  writeDB(db);
  res.json(order);
});

app.delete('/api/orders/:id', (req, res) => {
  const db = readDB();
  db.orders = db.orders.filter(o => o.id !== parseInt(req.params.id));
  writeDB(db);
  res.json({ success: true });
});

// ===== SETTINGS =====
app.get('/api/settings', (req, res) => {
  const db = readDB();
  const { adminPassword, ...safe } = db.settings;
  res.json(safe);
});

app.put('/api/settings', (req, res) => {
  const db = readDB();
  db.settings = { ...db.settings, ...req.body };
  writeDB(db);
  res.json({ success: true });
});

app.post('/api/admin/login', (req, res) => {
  const db = readDB();
  if (req.body.password === db.settings.adminPassword) {
    res.json({ success: true });
  } else {
    res.status(401).json({ error: 'Incorrect password' });
  }
});

// Serve index.html for all non-API routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => console.log(`✅ Nacer Ménage server running on port ${PORT}`));
