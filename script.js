    // Fungsi untuk membuat Cookie
function setCookie(name, value, days) {
    const d = new Date();
    d.setTime(d.getTime() + (days * 24 * 60 * 60 * 1000));
    let expires = "expires=" + d.toUTCString();
    document.cookie = name + "=" + value + ";" + expires + ";path=/";
}

// Fungsi untuk mengambil Cookie
function getCookie(name) {
    let nameEQ = name + "=";
    let ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) == ' ') c = c.substring(1, c.length);
        if (c.indexOf(nameEQ) == 0) return c.substring(nameEQ.length, c.length);
    }
    return "";
}

//  Hitung Poin Pelanggaran Otomatis (Real-time)
const kategoriSelect = document.getElementById('kategoriPelanggaran');
const poinTambahanInput = document.getElementById('poinTambahan');

function updatePelanggaran() {
    const poinKategori = parseInt(kategoriSelect.value) || 0;
    const poinTambahan = parseInt(poinTambahanInput.value) || 0;
    const total = poinKategori + poinTambahan;

    document.getElementById('totalPoin').value = total;

    const statusField = document.getElementById('statusDisiplin');
    if (total >= 30) statusField.value = "Peringatan Keras";
    else if (total >= 15) statusField.value = "Perlu Pembinaan";
    else if (total > 0) statusField.value = "Teguran Ringan";
    else statusField.value = "Sangat Baik";
}
//Listener interaksi user
kategoriSelect.addEventListener('change', updatePelanggaran);
poinTambahanInput.addEventListener('input', updatePelanggaran);

// Event Listener Form Submit (Gabungan Logic Lama + API)
document.getElementById("nilaiForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    // Bagian cookies
    const guruValue = document.getElementById('guru').value;
    setCookie("last_guru", guruValue, 7); // Simpan nama guru selama 7 hari

    // Ambil data identitas
    const guru = document.getElementById('guru').value;
    const mapel = document.getElementById('mapel').value;
    const namaSiswa = document.getElementById('namaSiswa').value;
    const kelas = document.getElementById('kelas').value;

    // Ambil semua input number (untuk perhitungan rata-rata akademik)
    // Kita filter hanya untuk Tugas, UTS, dan UAS agar tidak tercampur poin pelanggaran
    const t1 = parseFloat(document.getElementById('tugas1').value) || 0;
    const t2 = parseFloat(document.getElementById('tugas2').value) || 0;
    const t3 = parseFloat(document.getElementById('tugas3').value) || 0;
    const uts = parseFloat(document.getElementById('uts').value) || 0;
    const uas = parseFloat(document.getElementById('uas').value) || 0;

    const rataRata = (t1 + t2 + t3 + uts + uas) / 5;

    // Tentukan Predikat & Status
    let predikat = "";
    let status = "";

    if (rataRata >= 90) { predikat = "A (Sangat Baik)"; status = "Lulus"; } 
    else if (rataRata >= 80) { predikat = "B (Baik)"; status = "Lulus"; } 
    else if (rataRata >= 70) { predikat = "C (Cukup)"; status = "Lulus"; } 
    else { predikat = "D (Kurang)"; status = "Tidak Lulus"; }

    const sakit = document.getElementById('sakit').value || 0;
    const izin = document.getElementById('izin').value || 0;
    const alfa = document.getElementById('alfa').value || 0;

    // Susun data lengkap (Payload) untuk dikirim ke Backend
    const payload = {
        guru, mapel, namaSiswa, kelas,
        kehadiran: { sakit, izin, alfa },
        akademik: { t1, t2, t3, uts, uas, rataRata: rataRata.toFixed(2), predikat, status },
        pelanggaran: {
            jenis: document.getElementById('jenisPelanggaran').value,
            totalPoin: document.getElementById('totalPoin').value,
            statusDisiplin: document.getElementById('statusDisiplin').value
        },
        waktuInput: new Date().toLocaleString()
    };

    // Tampilkan hasil di layar (UI)
    const output = document.getElementById("output");
    output.style.display = "block";
    output.innerHTML = `
        <h3>Hasil Audit Berhasil</h3>
        <p><strong>Siswa:</strong> ${namaSiswa} (${kelas})</p>
        <p><strong>Rata-rata Nilai:</strong> ${rataRata.toFixed(2)} (${predikat})</p>
        <p><strong>Status Disiplin:</strong> ${payload.pelanggaran.statusDisiplin}</p>
    `;

    let databaseSiswa = JSON.parse(localStorage.getItem('databaseSiswa')) || [];
    
    databaseSiswa.push(payload);

    localStorage.setItem('databaseSiswa', JSON.stringify(databaseSiswa));

    // Sinkronisasi ke Backend (Gunakan IP Laptopmu)
    try {
        const response = await fetch('http://localhost:3000/api/save-audit', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (response.ok) {
            alert("Data Berhasil Disimpan ke Server Kelompok!");
        } else {
            alert("Data Tersimpan di Layar, tapi Gagal Kirim ke Server.");
        }
    } catch (error) {
        console.error("Error API:", error);
        alert("Server tidak terdeteksi. Pastikan file 'server.js' di folder backend sudah running!");
    }

});

    //4. Navigasi dan render 
    function bukaHalaman(halaman) {
    window.history.pushState({ section: halaman }, "", `#${halaman}`);
    const divInput = document.getElementById('div-input');
    const divData = document.getElementById('div-data');

    if (halaman === 'input') {
        divInput.style.display = 'block';
        divData.style.display = 'none';
    } else {
        divInput.style.display = 'none';
        divData.style.display = 'block';
        renderTabel(); 
    }
}

function renderTabel() {
    const database = JSON.parse(localStorage.getItem('databaseSiswa')) || [];
    const tbody = document.getElementById('tabelBody');
    tbody.innerHTML = ''; 

    database.forEach(item => {
        tbody.innerHTML += `
            <tr style="border-bottom: 1px solid #ddd; font-size: 13px;">
                <td style="padding: 10px; border: 1px solid #ddd;">${item.waktuInput}</td>
                <td style="padding: 10px; border: 1px solid #ddd;">
                    <b>Guru:</b> ${item.guru}<br>
                    <b>Mapel:</b> ${item.mapel}
                </td>
                <td style="padding: 10px; border: 1px solid #ddd;">
                    <b>Nama:</b> ${item.namaSiswa}<br>
                    <b>Kelas:</b> ${item.kelas}
                </td>
                <td style="padding: 10px; border: 1px solid #ddd;">
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 4px; margin-top: 4px;">
                 <span>   S: ${item.kehadiran?.sakit || 0} </span>
                 <span>   I: ${item.kehadiran?.izin || 0}  </span>
                </span>   A: ${item.alfa || 0} </span>
                </td>
                </div>
                <td style="padding: 10px; border: 1px solid #ddd;">
                    <b>Jenis:</b> ${item.pelanggaran.jenis || '-'}<br>
                    <b>Total Poin:</b> ${item.pelanggaran.totalPoin}
                </td>
                <td style="padding: 10px; border: 1px solid #ddd;">
                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px;">
                  <b>  <span>Tugas1: ${item.akademik.t1}</span>
                    <span>Tugas2: ${item.akademik.t2}</span>
                    <span>Tugas3: ${item.akademik.t3}</span> </b>
                </div>
                <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 4px; margin-top: 4px;">
                  <b>  <span>UTS: ${item.akademik.uts} </span> </b>
                  <b> <span>UAS: ${item.akademik.uas} </span> </b>
                  <b> <span>Rata rata: ${item.akademik.rataRata}</span> </b>
                </div>
                </td>
                <td style="padding: 10px; border: 1px solid #ddd; font-weight: bold;">
                    ${item.akademik.status} / ${item.pelanggaran.statusDisiplin}
                </td>
            </tr>`;
    });

    // Mengisi otomatis nama guru dari Cookie saat halaman dimuat
window.onload = function() {
    const savedGuru = getCookie("last_guru");
    if (savedGuru) {
        document.getElementById('guru').value = savedGuru;
    }
        };
}