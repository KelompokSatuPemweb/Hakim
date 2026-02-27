document.getElementById("nilaiForm").addEventListener("submit", function(e) {
    e.preventDefault();

    // Ambil semua input number
    const numberInputs = document.querySelectorAll("input[type='number']");
    let total = 0;
    let count = 0;

    numberInputs.forEach(input => {
        let value = parseFloat(input.value);

        if (!isNaN(value)) {
            total += value;
            count++;
        }
    });

    if (count === 0) {
        alert("Masukkan minimal satu nilai!");
        return;
    }

    let rataRata = total / count;

    // Tentukan Predikat
    let predikat = "";
    let status = "";

    if (rataRata >= 90) {
        predikat = "A (Sangat Baik)";
        status = "Lulus";
    } 
    else if (rataRata >= 80) {
        predikat = "B (Baik)";
        status = "Lulus";
    } 
    else if (rataRata >= 70) {
        predikat = "C (Cukup)";
        status = "Lulus";
    } 
    else {
        predikat = "D (Kurang)";
        status = "Tidak Lulus";
    }

    // Masukkan ke input Hasil Akhir (kalau ada)
    const rataInput = document.querySelector("input[readonly]");
    if (rataInput) {
        rataInput.value = rataRata.toFixed(2);
    }

    const predikatSelect = document.querySelectorAll("select");
    predikatSelect.forEach(select => {
        if (select.options[0].text.includes("Sangat Baik")) {
            select.value = predikat;
        }
        if (select.options[0].text.includes("Lulus")) {
            select.value = status;
        }
    });

    // Tampilkan output ringkasan
    const output = document.getElementById("output");
    output.style.display = "block";
    output.innerHTML = `
        <h3>Hasil Perhitungan</h3>
        <p><strong>Rata-rata:</strong> ${rataRata.toFixed(2)}</p>
        <p><strong>Predikat:</strong> ${predikat}</p>
        <p><strong>Status:</strong> ${status}</p>
    `;
});