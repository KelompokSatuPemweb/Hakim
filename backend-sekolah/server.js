const express = require('express');
const cors = require('cors');
const { Pool } = require('pg'); // Driver buat Postgres
const app = express();

// Middleware biar bisa terima JSON dan izin akses dari Web/Mobile
app.use(cors());
app.use(express.json());

// --- KONFIGURASI DATABASE POSTGRESQL ---
// Sesuaikan user & password dengan settingan pgAdmin kamu
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'sekolah_db', 
    password: 'password_kamu', 
    port: 5432,
});

// Cek koneksi ke Postgres pas server nyala
pool.connect((err) => {
    if (err) console.error("Database Postgres belum aktif:", err.message);
    else console.log("✅ PostgreSQL Terhubung & Siap Sinkron!");
});

// --- ROUTE API (HTTP PROTOCOL: GET, POST, PUT, DELETE) ---

// 1. GET: Ambil semua data buat ditampilin di tabel web/mobile
app.get('/api/audit', async (req, res) => {
    try {
        const hasil = await pool.query('SELECT * FROM audit_nilai ORDER BY id DESC');
        res.json(hasil.rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 2. POST: Kirim data baru (Sinkronisasi awal)
app.post('/api/audit', async (req, res) => {
    const { namaSiswa, kelas, t1, uts, uas, status } = req.body;
    try {
        const query = 'INSERT INTO audit_nilai (nama_siswa, kelas, t1, uts, uas, status) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *';
        const values = [namaSiswa, kelas, t1, uts, uas, status];
        const hasil = await pool.query(query, values);
        console.log("✅ Data Baru Masuk:", namaSiswa);
        res.status(201).json(hasil.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 3. PUT: Update data (Misal update nilai UTS/UAS yang baru masuk)
app.put('/api/audit/:id', async (req, res) => {
    const { id } = req.params;
    const { t1, uts, uas, status } = req.body;
    try {
        const query = 'UPDATE audit_nilai SET t1=$1, uts=$2, uas=$3, status=$4 WHERE id=$5 RETURNING *';
        const values = [t1, uts, uas, status, id];
        const hasil = await pool.query(query, values);
        console.log("🔄 Data ID " + id + " Berhasil Diupdate!");
        res.json(hasil.rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 4. DELETE: Hapus data (Sinkronisasi hapus client-server)
app.delete('/api/audit/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM audit_nilai WHERE id = $1', [id]);
        console.log("🗑️ Data ID " + id + " Terhapus!");
        res.json({ message: "Data berhasil dihapus dari server" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Biar bisa diakses semua (laptop & hp)
app.listen(3000, '0.0.0.0', () => {
    console.log("Server running di port 3000...");
});