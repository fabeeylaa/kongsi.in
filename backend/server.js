import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { JSONFilePreset } from 'lowdb/node';

const app = express();
const PORT = 3001;
const SECRET_KEY = 'rahasia-belajar-jwt-123'; // nanti pindah ke .env

app.use(cors());
app.use(express.json());

const defaultData = { users: [], groups: [] };
const db = await JSONFilePreset('db.json', defaultData);

// Middleware: cek token buat protected routes
function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'Belum login' });

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    req.userId = decoded.userId;
    next();
  } catch {
    res.status(401).json({ error: 'Token gak valid' });
  }
}

// REGISTER
app.post('/register', async (req, res) => {
  const { username, password } = req.body;
  await db.read();

  const exists = db.data.users.find(u => u.username === username);
  if (exists) return res.status(400).json({ error: 'Username udah dipakai' });

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = { id: Date.now(), username, password: hashedPassword };
  db.data.users.push(newUser);
  await db.write();

  res.json({ message: 'Registrasi berhasil' });
});

// LOGIN
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  await db.read();

  const user = db.data.users.find(u => u.username === username);
  if (!user) return res.status(400).json({ error: 'Username gak ketemu' });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(400).json({ error: 'Password salah' });

  const token = jwt.sign({ userId: user.id }, SECRET_KEY, { expiresIn: '7d' });
  res.json({ token, username: user.username });
});

// GET semua grup milik user yang login (PROTECTED)
app.get('/groups', authMiddleware, async (req, res) => {
  await db.read();
  const myGroups = db.data.groups.filter(g => g.ownerId === req.userId);
  res.json(myGroups);
});

// POST bikin grup baru (PROTECTED)
app.post('/groups', authMiddleware, async (req, res) => {
  const { name, members } = req.body;
  const newGroup = {
    id: Date.now(),
    name,
    ownerId: req.userId,
    members, // array nama, misal ["Kamu", "Budi", "Sinta"]
    expenses: [] // nanti diisi transaksi
  };
  db.data.groups.push(newGroup);
  await db.write();
  res.json(newGroup);
});

// GET detail 1 grup (PROTECTED)
app.get('/groups/:id', authMiddleware, async (req, res) => {
  await db.read();
  const group = db.data.groups.find(g => g.id === Number(req.params.id));
  if (!group) return res.status(404).json({ error: 'Grup gak ketemu' });
  res.json(group);
});

// POST tambah pengeluaran ke grup (PROTECTED)
app.post('/groups/:id/expenses', authMiddleware, async (req, res) => {
  const { description, amount, paidBy, splitBetween } = req.body;
  await db.read();

  const group = db.data.groups.find(g => g.id === Number(req.params.id));
  if (!group) return res.status(404).json({ error: 'Grup gak ketemu' });

  const newExpense = {
    id: Date.now(),
    description,     // misal "Makan malam"
    amount,           // misal 200000
    paidBy,           // misal "Budi"
    splitBetween      // misal ["Budi", "Sinta", "Kamu"]
  };

  group.expenses.push(newExpense);
  await db.write();
  res.json(newExpense);
});

// DELETE hapus pengeluaran (PROTECTED)
app.delete('/groups/:groupId/expenses/:expenseId', authMiddleware, async (req, res) => {
  await db.read();
  const group = db.data.groups.find(g => g.id === Number(req.params.groupId));
  if (!group) return res.status(404).json({ error: 'Grup gak ketemu' });

  group.expenses = group.expenses.filter(e => e.id !== Number(req.params.expenseId));
  await db.write();
  res.json({ success: true });
});

app.listen(PORT, () => {
  console.log(`Server jalan di http://localhost:${PORT}`);
});