// Data paket disimpan sebagai object agar harga mudah dikelola.
const paketFotografi = {
  "Prewedding": 1500000,
  "Wedding": 3500000,
  "Wisuda": 500000,
  "Personal Photoshoot": 400000,
  "Family Session": 750000,
  "Event": 1200000
};

const formatRupiah = (angka) => new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0
}).format(angka);

function ambilPesanan() {
  return JSON.parse(localStorage.getItem("lensaKitaBookings") || "[]");
}

function simpanPesanan(data) {
  localStorage.setItem("lensaKitaBookings", JSON.stringify(data));
}

// DOM dan EventListener untuk menu navigasi responsif.
document.addEventListener("DOMContentLoaded", function () {
  const menuButton = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (menuButton && navLinks) {
    menuButton.addEventListener("click", function () {
      navLinks.classList.toggle("open");
    });
  }

  // Mengisi pilihan layanan dari parameter URL ketika pelanggan memilih paket.
  const layananSelect = document.getElementById("layanan");
  if (layananSelect) {
    const params = new URLSearchParams(window.location.search);
    const pilihan = params.get("layanan");
    if (pilihan && paketFotografi[pilihan]) {
      layananSelect.value = pilihan;
    }
    updateHarga();
    layananSelect.addEventListener("change", updateHarga);
  }

  // Tanggal pemotretan tidak boleh dipilih pada tanggal yang sudah lewat.
  const tanggalInput = document.getElementById("tanggal");
  if (tanggalInput) {
    const hariIni = new Date();
    const offset = hariIni.getTimezoneOffset();
    const tanggalLokal = new Date(hariIni.getTime() - offset * 60000).toISOString().split("T")[0];
    tanggalInput.min = tanggalLokal;
  }

  const bookingForm = document.getElementById("bookingForm");
  if (bookingForm) bookingForm.addEventListener("submit", prosesBooking);

  tampilkanPesanan();
});

// Function untuk menghitung harga sesuai object paket.
function updateHarga() {
  const layanan = document.getElementById("layanan");
  const output = document.getElementById("estimatedPrice");
  if (!layanan || !output) return;
  const harga = paketFotografi[layanan.value] || 0;
  output.textContent = formatRupiah(harga);
}

// Selection/percabangan, validasi form, dan penyimpanan data.
function prosesBooking(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const nama = document.getElementById("nama").value.trim();
  const telepon = document.getElementById("telepon").value.trim();
  const email = document.getElementById("email").value.trim();
  const layanan = document.getElementById("layanan").value;
  const tanggal = document.getElementById("tanggal").value;
  const lokasi = document.getElementById("lokasi").value.trim();
  const catatan = document.getElementById("catatan").value.trim();
  const setError = (id, pesan) => document.getElementById(id).textContent = pesan;

  setError("namaError", ""); setError("teleponError", ""); setError("agreementError", "");
  let valid = true;

  if (nama.length < 3) { setError("namaError", "Nama minimal 3 karakter."); valid = false; }
  if (!/^(\+62|62|0)8[1-9][0-9]{6,11}$/.test(telepon.replace(/[\s-]/g, ""))) {
    setError("teleponError", "Masukkan nomor WhatsApp Indonesia yang valid."); valid = false;
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { alert("Format email belum benar."); valid = false; }
  if (!layanan || !tanggal || !lokasi || !document.getElementById("agreement").checked) {
    setError("agreementError", "Lengkapi layanan, tanggal, lokasi, dan persetujuan."); valid = false;
  }
  const tanggalDipilih = new Date(tanggal + "T00:00:00");
  const sekarang = new Date(); sekarang.setHours(0,0,0,0);
  if (tanggal && tanggalDipilih < sekarang) { alert("Tanggal pemotretan tidak boleh di masa lalu."); valid = false; }

  if (!valid) return;

  const pesanan = {
    id: "LK" + Date.now().toString().slice(-8),
    nama, telepon, email, layanan, tanggal, lokasi, catatan,
    harga: paketFotografi[layanan],
    status: "Menunggu konfirmasi",
    dibuat: new Date().toLocaleDateString("id-ID")
  };

  const daftar = ambilPesanan();
  daftar.push(pesanan);
  simpanPesanan(daftar);
  document.getElementById("formFeedback").textContent = "Booking berhasil disimpan! Membuka halaman riwayat pesanan...";
  form.reset();
  updateHarga();
  setTimeout(() => window.location.href = "pesanan.html", 900);
}

// jQuery: filter kategori paket fotografi pada halaman layanan.
if (window.jQuery) {
  $(function () {
    $(".filter-btn").on("click", function () {
      const kategori = $(this).data("filter");
      $(".filter-btn").removeClass("selected");
      $(this).addClass("selected");
      $(".package-card").each(function () {
        const cocok = kategori === "Semua" || $(this).data("category") === kategori;
        $(this).stop(true, true).toggle(cocok);
      });
    });
  });
}

// Looping untuk membaca dan menampilkan seluruh pesanan yang tersimpan.
function tampilkanPesanan() {
  const wadah = document.getElementById("bookingList");
  if (!wadah) return;
  const daftar = ambilPesanan();
  const totalBooking = document.getElementById("totalBooking");
  const totalValue = document.getElementById("totalValue");
  totalBooking.textContent = daftar.length;
  totalValue.textContent = formatRupiah(daftar.reduce((jumlah, item) => jumlah + Number(item.harga), 0));

  if (daftar.length === 0) {
    wadah.innerHTML = '<div class="empty-state"><h3>Belum ada pemesanan</h3><p>Yuk, pilih paket fotografi dan buat booking pertamamu.</p><a class="btn btn-dark" href="booking.html">Buat Booking</a></div>';
    return;
  }

  // Looping for...of untuk membuat card dari setiap object pesanan.
  wadah.innerHTML = "";
  for (const item of daftar.slice().reverse()) {
    const card = document.createElement("article");
    card.className = "booking-item";
    const detail = document.createElement("div");
    const judul = document.createElement("h3");
    judul.textContent = item.layanan;
    const info = document.createElement("p");
    info.textContent = `${item.nama} • ${item.telepon}`;
    const jadwal = document.createElement("p");
    jadwal.textContent = `Tanggal: ${item.tanggal} | Lokasi: ${item.lokasi}`;
    const kode = document.createElement("p");
    kode.textContent = `Kode: ${item.id} | Status: ${item.status}`;
    const harga = document.createElement("p");
    harga.className = "booking-price";
    harga.textContent = formatRupiah(item.harga);
    detail.append(judul, info, jadwal, kode, harga);

    const hapus = document.createElement("button");
    hapus.className = "delete-btn";
    hapus.textContent = "Hapus pesanan";
    hapus.type = "button";
    hapus.addEventListener("click", () => hapusPesanan(item.id));
    card.append(detail, hapus);
    wadah.appendChild(card);
  }
}

function hapusPesanan(id) {
  if (!confirm("Yakin ingin menghapus data pesanan ini?")) return;
  const daftarBaru = ambilPesanan().filter(item => item.id !== id);
  simpanPesanan(daftarBaru);
  tampilkanPesanan();
}
