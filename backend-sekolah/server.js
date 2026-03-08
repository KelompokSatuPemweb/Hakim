const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;


app.use(cors()); 
app.use(bodyParser.json());

let dataAudit = [];

app.post('/api/save-audit', (req, res) => {
    const { namaTugas, status, catatan, tanggal } = req.body;

    if (!namaTugas || !status) {
        return res.status(400).json({ 
            success: false, 
            message: 'Nama tugas dan status harus diisi!' 
        });
    }

    const newAudit = {
        id: dataAudit.length + 1,
        namaTugas,
        status,
        catatan,
        tanggal: tanggal || new Date().toISOString()
    };

    dataAudit.push(newAudit);
    console.log('Data Audit Masuk:', newAudit);

    res.status(200).json({
        success: true,
        message: 'Data audit berhasil disimpan ke server!',
        data: newAudit
    });
});


app.get('/', (req, res) => {
    res.send('Server API Guru berjalan lancar!');
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`-------------------------------------------`);
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`Akses dari HP gunakan IP laptop kamu!`);
    console.log(`-------------------------------------------`);
});