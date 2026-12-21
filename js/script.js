
// PROSES REGISTRASI

document.getElementById("registerForm")?.addEventListener("submit", function(e) {

    e.preventDefault();

    let nama = document.getElementById("nama").value;
    let nik = document.getElementById("nik").value;
    let alamat = document.getElementById("alamat").value;
    let email = document.getElementById("email").value;
    let password = document.getElementById("password").value;

    if (nik.length !== 16 || !/^\d{16}$/.test(nik)) {
        alert("NIK harus terdiri dari 16 angka!");
        return;
    }

    let pengguna = {
        nama: nama,
        nik: nik,
        alamat: alamat,
        email: email,
        password: password
    };

    localStorage.setItem("akunLaporDesa", JSON.stringify(pengguna));

    alert("Registrasi berhasil!");

    window.location.href = "login.html";

});



// PROSES LOGIN BARU

document.getElementById("loginForm")?.addEventListener("submit", function(e) {

    e.preventDefault();

    let email = document.getElementById("email").value;
    let password = document.getElementById("password").value;

    // AKUN ADMIN SIMULASI
    if (email === "admin@lapordesa.test" && password === "admin123") {

        localStorage.setItem("statusLogin", "aktif");
        localStorage.setItem("roleLogin", "admin");

        alert("Selamat datang Admin Desa Sambelia!");

        window.location.href = "admin.html";
        return;
    }

    // AKUN MASYARAKAT
    let akun = JSON.parse(
        localStorage.getItem("akunLaporDesa")
    );

    if (akun && email === akun.email && password === akun.password) {

        localStorage.setItem("statusLogin", "aktif");
        localStorage.setItem("roleLogin", "masyarakat");

        alert("Login berhasil! Selamat datang " + akun.nama);

        window.location.href = "laporan.html";

    } else {

        alert("Email atau password salah!");

    }

});



document.getElementById("laporanForm")?.addEventListener("submit", function(e) {

    e.preventDefault();

    let nama = document.getElementById("namaPelapor").value;
    let nik = document.getElementById("nikPelapor").value;
    let kategori = document.getElementById("kategori").value;
    let judul = document.getElementById("judul").value;
    let isi = document.getElementById("isiLaporan").value;
    let alamat = document.getElementById("alamatKejadian").value;
    let foto = document.getElementById("foto").files[0];

    if (!/^\d{16}$/.test(nik)) {
        alert("NIK harus terdiri dari 16 angka!");
        return;
    }

    function simpanLaporan(fotoData) {

        let laporan = JSON.parse(
            localStorage.getItem("dataLaporan")
        ) || [];

        let dataBaru = {
            id: "LPR-" + Date.now(),
            nama: nama,
            nik: nik,
            kategori: kategori,
            judul: judul,
            isi: isi,
            alamat: alamat,
            foto: fotoData,
            status: "Menunggu",
            tanggal: new Date().toLocaleDateString("id-ID")
        };

        laporan.push(dataBaru);

        localStorage.setItem(
            "dataLaporan",
            JSON.stringify(laporan)
        );

        alert("Pengaduan berhasil dikirim!");

        window.location.href = "status.html";
    }

    if (foto) {

        if (foto.size > 1024 * 1024) {
            alert("Ukuran foto maksimal 1 MB untuk simulasi ini.");
            return;
        }

        let reader = new FileReader();

        reader.onload = function() {
            simpanLaporan(reader.result);
        };

        reader.onerror = function() {
            alert("Foto gagal dibaca. Silakan coba lagi.");
        };

        reader.readAsDataURL(foto);

    } else {

        simpanLaporan("");

    }

});


function tampilkanLaporan() {

    let daftar = document.getElementById("daftarLaporan");

    if (!daftar) return;

    let laporan = JSON.parse(
        localStorage.getItem("dataLaporan")
    ) || [];

    daftar.innerHTML = "";

    if (laporan.length === 0) {

        daftar.innerHTML = `
            <div class="kosong">
                <h3>Belum Ada Laporan</h3>
                <p>Anda belum mengirimkan pengaduan.</p>
            </div>
        `;

        return;
    }

    laporan.forEach(function(data) {

        let statusClass = "status-menunggu";

        if (data.status === "Diproses") {
            statusClass = "status-diproses";
        }

        if (data.status === "Selesai") {
            statusClass = "status-selesai";
        }

        let kartu = document.createElement("div");

        kartu.className = "laporan-card";

        let judul = document.createElement("h3");
        judul.textContent = data.judul;

        let nomor = document.createElement("p");
        nomor.textContent = "Nomor Laporan: " + data.id;

        let tanggal = document.createElement("p");
        tanggal.textContent = "Tanggal: " + data.tanggal;

        let kategori = document.createElement("p");
        kategori.textContent = "Kategori: " + data.kategori;

        let isi = document.createElement("p");
        isi.textContent = "Isi Pengaduan: " + data.isi;

        let alamat = document.createElement("p");
        alamat.textContent = "Lokasi: " + data.alamat;

        let status = document.createElement("span");
        status.className = statusClass;
        status.textContent = data.status;

        kartu.append(
            judul,
            nomor,
            tanggal,
            kategori,
            isi,
            alamat,
            status
        );

        if (data.foto) {
            let gambar = document.createElement("img");
            gambar.src = data.foto;
            gambar.alt = "Foto bukti laporan";
            kartu.appendChild(gambar);
        }

        daftar.appendChild(kartu);

    });

}

tampilkanLaporan();


function tampilkanDashboard() {

    let tabel = document.getElementById("tabelLaporan");

    if (!tabel) return;

    let laporan = JSON.parse(
        localStorage.getItem("dataLaporan")
    ) || [];

    let total = laporan.length;

    let menunggu = laporan.filter(
        x => x.status === "Menunggu"
    ).length;

    let diproses = laporan.filter(
        x => x.status === "Diproses"
    ).length;

    let selesai = laporan.filter(
        x => x.status === "Selesai"
    ).length;

    document.getElementById("totalLaporan").textContent = total;
    document.getElementById("menunggu").textContent = menunggu;
    document.getElementById("diproses").textContent = diproses;
    document.getElementById("selesai").textContent = selesai;

    tabel.innerHTML = "";

    if (total === 0) {

        document.getElementById("pesanKosong").textContent =
            "Belum ada laporan masyarakat.";

        return;
    }

    document.getElementById("pesanKosong").textContent = "";

    laporan.forEach(function(data, index) {

let fotoCell = document.createElement("td");

if (data.foto) {

    let gambar = document.createElement("img");

    gambar.src = data.foto;
    gambar.alt = "Foto pengaduan";
    gambar.style.width = "80px";
    gambar.style.borderRadius = "6px";

    fotoCell.appendChild(gambar);

} else {

    fotoCell.textContent = "Tidak ada foto";

}

        let baris = document.createElement("tr");

        let nomor = document.createElement("td");
        nomor.textContent = index + 1;

        let nama = document.createElement("td");
        nama.textContent = data.nama;

        let judul = document.createElement("td");
        judul.textContent = data.judul;

        let kategori = document.createElement("td");
        kategori.textContent = data.kategori;

        let statusCell = document.createElement("td");

        let pilihan = document.createElement("select");

        ["Menunggu", "Diproses", "Selesai"].forEach(function(status) {

            let opsi = document.createElement("option");

            opsi.value = status;
            opsi.textContent = status;

            pilihan.appendChild(opsi);

        });

        pilihan.value = data.status;

        pilihan.addEventListener("change", function() {

            laporan[index].status = pilihan.value;

            localStorage.setItem(
                "dataLaporan",
                JSON.stringify(laporan)
            );

            tampilkanDashboard();

            alert("Status laporan berhasil diperbarui!");

        });

        statusCell.appendChild(pilihan);

        let aksi = document.createElement("td");

        let tombol = document.createElement("button");

        tombol.textContent = "Hapus";

        tombol.addEventListener("click", function() {

            let yakin = confirm(
                "Apakah Anda yakin ingin menghapus laporan ini?"
            );

            if (yakin) {

                laporan.splice(index, 1);

                localStorage.setItem(
                    "dataLaporan",
                    JSON.stringify(laporan)
                );

                tampilkanDashboard();

            }

        });

        aksi.appendChild(tombol);

        baris.append(
            nomor,
            nama,
            judul,
            kategori,
            fotoCell,
            statusCell,
            aksi
        );

        tabel.appendChild(baris);

    });

}

tampilkanDashboard();


// PEMBATASAN HALAMAN ADMIN

if (window.location.pathname.endsWith("admin.html")) {

    let status = localStorage.getItem("statusLogin");
    let role = localStorage.getItem("roleLogin");

    if (status !== "aktif" || role !== "admin") {

        alert("Silakan login sebagai admin terlebih dahulu.");

        window.location.href = "login.html";

    }

}

// FUNGSI LOGOUT

document.getElementById("logoutBtn")?.addEventListener("click", function() {

    localStorage.removeItem("statusLogin");
    localStorage.removeItem("roleLogin");

    alert("Anda berhasil logout.");

    window.location.href = "login.html";

});
