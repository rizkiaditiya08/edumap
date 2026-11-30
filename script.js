"use strict";

// ==================================================
// 1. CEK LIBRARY LEAFLET
// ==================================================

const saveStatus = document.getElementById("saveStatus");
const mapMessage = document.getElementById("mapMessage");

if (typeof L === "undefined") {
    mapMessage.textContent =
        "Leaflet tidak berhasil dimuat. Periksa koneksi internet atau akses CDN.";
    throw new Error("Leaflet tidak tersedia.");
}

if (typeof L.Control.Draw === "undefined") {
    mapMessage.textContent =
        "Leaflet Draw tidak berhasil dimuat. Periksa koneksi internet atau CDN.";
    throw new Error("Leaflet Draw tidak tersedia.");
}


// ==================================================
// 2. INISIALISASI PETA GRESIK
// ==================================================

const map = L.map("map", {
    center: [-7.16, 112.65],
    zoom: 11,
    zoomControl: true
});

const osm = L.tileLayer(
    "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
        maxZoom: 19,
        attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }
);

osm.addTo(map);

osm.on("tileerror", function () {
    mapMessage.textContent =
        "Sebagian gambar peta gagal dimuat. Periksa koneksi internet atau akses OpenStreetMap.";
});

osm.on("load", function () {
    mapMessage.textContent = "Peta OpenStreetMap berhasil dimuat.";
});

// Leaflet perlu menghitung ulang ukuran setelah layout selesai.
window.addEventListener("load", function () {
    setTimeout(function () {
        map.invalidateSize();
    }, 250);
});

window.addEventListener("resize", function () {
    map.invalidateSize();
});


// ==================================================
// 3. DATA LOKASI PENDIDIKAN
// Catatan: koordinat di bawah adalah data contoh/perkiraan.
// Verifikasi sebelum digunakan sebagai data resmi.
// ==================================================

const lokasiPendidikan = [
    {
        nama: "SMK Negeri 1 Gresik",
        kategori: "Sekolah",
        alamat: "Kabupaten Gresik, Jawa Timur",
        deskripsi: "Sekolah Menengah Kejuruan di wilayah Gresik.",
        lat: -7.1555,
        lng: 112.6545
    },
    {
        nama: "SMK Al-Azhar Menganti",
        kategori: "Sekolah",
        alamat: "Menganti, Kabupaten Gresik, Jawa Timur",
        deskripsi: "Sekolah Menengah Kejuruan di wilayah Menganti.",
        lat: -7.2530,
        lng: 112.6060
    },
    {
        nama: "SMK Negeri 1 Cerme",
        kategori: "Sekolah",
        alamat: "Cerme, Kabupaten Gresik, Jawa Timur",
        deskripsi: "Sekolah Menengah Kejuruan di wilayah Cerme.",
        lat: -7.2020,
        lng: 112.5710
    },
    {
        nama: "Universitas Muhammadiyah Gresik",
        kategori: "Kampus",
        alamat: "Gresik, Jawa Timur",
        deskripsi: "Perguruan tinggi di Kabupaten Gresik.",
        lat: -7.1580,
        lng: 112.6250
    },
    {
        nama: "Universitas Internasional Semen Indonesia",
        kategori: "Kampus",
        alamat: "Gresik, Jawa Timur",
        deskripsi: "Perguruan tinggi di kawasan Gresik.",
        lat: -7.1600,
        lng: 112.6570
    }
];


// ==================================================
// 4. MARKER SEKOLAH DAN KAMPUS
// ==================================================

const markerLayer = L.layerGroup().addTo(map);
const markerData = [];

function buatIcon(warna) {
    return L.divIcon({
        className: "custom-marker",
        html:
            '<div style="' +
            'width:17px;height:17px;' +
            'background:' + warna + ';' +
            'border:3px solid white;' +
            'border-radius:50%;' +
            'box-shadow:0 1px 5px #555;' +
            '"></div>',
        iconSize: [17, 17],
        iconAnchor: [8, 8]
    });
}

lokasiPendidikan.forEach(function (lokasi) {
    const warna = lokasi.kategori === "Kampus" ? "#16a34a" : "#2563eb";

    const marker = L.marker(
        [lokasi.lat, lokasi.lng],
        { icon: buatIcon(warna) }
    );

    const popup = document.createElement("div");
    popup.className = "popup-content";

    const title = document.createElement("h3");
    title.textContent = lokasi.nama;

    const category = document.createElement("p");
    category.textContent = "Kategori: " + lokasi.kategori;

    const address = document.createElement("p");
    address.textContent = "Alamat: " + lokasi.alamat;

    const description = document.createElement("p");
    description.textContent = "Deskripsi: " + lokasi.deskripsi;

    popup.appendChild(title);
    popup.appendChild(category);
    popup.appendChild(address);
    popup.appendChild(description);

    marker.bindPopup(popup);
    marker.addTo(markerLayer);

    markerData.push({ lokasi: lokasi, marker: marker });
});


// ==================================================
// 5. DAFTAR LOKASI DAN PENCARIAN
// ==================================================

const locationList = document.getElementById("locationList");
const totalLokasi = document.getElementById("totalLokasi");
const searchInput = document.getElementById("searchInput");

function tampilkanDaftar(data) {
    locationList.innerHTML = "";
    totalLokasi.textContent = data.length;

    if (data.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-result";
        empty.textContent = "Lokasi tidak ditemukan.";
        locationList.appendChild(empty);
        return;
    }

    data.forEach(function (lokasi) {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "location-item";

        const name = document.createElement("strong");
        name.textContent = lokasi.nama;

        const address = document.createElement("small");
        address.textContent = lokasi.alamat;

        const category = document.createElement("span");
        category.className = "category";
        category.textContent = lokasi.kategori;

        item.appendChild(name);
        item.appendChild(address);
        item.appendChild(category);

        item.addEventListener("click", function () {
            map.setView([lokasi.lat, lokasi.lng], 16);

            const found = markerData.find(function (entry) {
                return entry.lokasi === lokasi;
            });

            if (found) {
                found.marker.openPopup();
            }
        });

        locationList.appendChild(item);
    });
}

tampilkanDaftar(lokasiPendidikan);

searchInput.addEventListener("input", function () {
    const keyword = this.value.toLowerCase().trim();

    const filtered = lokasiPendidikan.filter(function (lokasi) {
        return (
            lokasi.nama.toLowerCase().includes(keyword) ||
            lokasi.kategori.toLowerCase().includes(keyword) ||
            lokasi.alamat.toLowerCase().includes(keyword)
        );
    });

    tampilkanDaftar(filtered);
});


// ==================================================
// 6. LAYER UNTUK POLYLINE DAN POLYGON
// ==================================================

const drawnItems = new L.FeatureGroup();
map.addLayer(drawnItems);

const STORAGE_KEY = "edumap_gresik_drawings_v1";


// ==================================================
// 7. SIMPAN GAMBAR KE LOCAL STORAGE
// ==================================================

function simpanGambar() {
    try {
        const geoJSON = drawnItems.toGeoJSON();

        localStorage.setItem(STORAGE_KEY, JSON.stringify(geoJSON));

        saveStatus.textContent =
            "✓ Gambar berhasil disimpan otomatis di browser ini.";
    } catch (error) {
        console.error("Gagal menyimpan gambar:", error);
        saveStatus.textContent =
            "Gagal menyimpan. Periksa pengaturan penyimpanan browser.";
    }
}


// ==================================================
// 8. MUAT GAMBAR YANG SUDAH TERSIMPAN
// ==================================================

function muatGambarTersimpan() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (!saved) {
            return;
        }

        const geoJSON = JSON.parse(saved);

        if (!geoJSON || !Array.isArray(geoJSON.features)) {
            throw new Error("Format GeoJSON tidak valid.");
        }

        const restored = L.geoJSON(geoJSON, {
            style: function (feature) {
                const type = feature.geometry.type;

                if (type === "Polygon" || type === "MultiPolygon") {
                    return {
                        color: "#16a34a",
                        fillColor: "#22c55e",
                        fillOpacity: 0.3,
                        weight: 3
                    };
                }

                return {
                    color: "#2563eb",
                    weight: 4
                };
            },
            onEachFeature: function (feature, layer) {
                const type = feature.geometry.type;
                const label = type.indexOf("Polygon") !== -1
                    ? "Polygon Area Pendidikan Gresik"
                    : "Polyline Pendidikan Gresik";

                layer.bindPopup(label);
            }
        });

        restored.eachLayer(function (layer) {
            drawnItems.addLayer(layer);
        });

        saveStatus.textContent =
            "✓ Gambar sebelumnya berhasil dimuat.";
    } catch (error) {
        console.error("Gagal memuat gambar:", error);
        saveStatus.textContent =
            "Data gambar tersimpan tidak dapat dibaca.";
    }
}

muatGambarTersimpan();


// ==================================================
// 9. TOOLBAR LEAFLET DRAW
// ==================================================

const drawControl = new L.Control.Draw({
    position: "topleft",

    draw: {
        polyline: {
            shapeOptions: {
                color: "#2563eb",
                weight: 4
            }
        },
        polygon: {
            allowIntersection: false,
            showArea: true,
            shapeOptions: {
                color: "#16a34a",
                fillColor: "#22c55e",
                fillOpacity: 0.3,
                weight: 3
            }
        },
        rectangle: false,
        circle: false,
        circlemarker: false,
        marker: false
    },

    edit: {
        featureGroup: drawnItems,
        edit: true,
        remove: true
    }
});

map.addControl(drawControl);


// ==================================================
// 10. EVENT SAAT SELESAI MENGGAMBAR
// ==================================================

map.on(L.Draw.Event.CREATED, function (event) {
    const layer = event.layer;

    if (event.layerType === "polyline") {
        layer.bindPopup("Polyline Pendidikan Gresik");
    } else if (event.layerType === "polygon") {
        layer.bindPopup("Polygon Area Pendidikan Gresik");
    }

    drawnItems.addLayer(layer);
    simpanGambar();
});

map.on(L.Draw.Event.EDITED, simpanGambar);
map.on(L.Draw.Event.DELETED, simpanGambar);


// ==================================================
// 11. BACA KOORDINAT MANUAL
// Format: latitude, longitude
// Satu titik pada setiap baris.
// ==================================================

function bacaKoordinat() {
    const input = document.getElementById("coordinateInput").value.trim();

    if (!input) {
        alert("Masukkan koordinat terlebih dahulu.");
        return null;
    }

    const lines = input.split(/\r?\n/);
    const points = [];

    for (let i = 0; i < lines.length; i++) {
        if (!lines[i].trim()) {
            continue;
        }

        const parts = lines[i].trim().split(/[,;\s]+/);

        if (parts.length !== 2) {
            alert(
                "Format baris " + (i + 1) +
                " salah. Gunakan: latitude, longitude"
            );
            return null;
        }

        const lat = Number(parts[0]);
        const lng = Number(parts[1]);

        if (
            !Number.isFinite(lat) ||
            !Number.isFinite(lng) ||
            lat < -90 || lat > 90 ||
            lng < -180 || lng > 180
        ) {
            alert("Koordinat pada baris " + (i + 1) + " tidak valid.");
            return null;
        }

        points.push([lat, lng]);
    }

    return points;
}


// ==================================================
// 12. TAMBAH POLYLINE DARI KOORDINAT MANUAL
// ==================================================

document.getElementById("addPolyline").addEventListener("click", function () {
    const points = bacaKoordinat();

    if (!points) return;

    if (points.length < 2) {
        alert("Polyline membutuhkan minimal 2 titik.");
        return;
    }

    const line = L.polyline(points, {
        color: "#2563eb",
        weight: 4
    });

    line.bindPopup("Polyline Pendidikan Gresik (Manual)");
    drawnItems.addLayer(line);

    map.fitBounds(line.getBounds(), { padding: [30, 30] });

    simpanGambar();
    document.getElementById("coordinateInput").value = "";

    alert("Polyline berhasil ditambahkan.");
});


// ==================================================
// 13. TAMBAH POLYGON DARI KOORDINAT MANUAL
// ==================================================

document.getElementById("addPolygon").addEventListener("click", function () {
    const points = bacaKoordinat();

    if (!points) return;

    if (points.length < 3) {
        alert("Polygon membutuhkan minimal 3 titik.");
        return;
    }

    const polygon = L.polygon(points, {
        color: "#16a34a",
        fillColor: "#22c55e",
        fillOpacity: 0.3,
        weight: 3
    });

    polygon.bindPopup("Polygon Area Pendidikan Gresik (Manual)");
    drawnItems.addLayer(polygon);

    map.fitBounds(polygon.getBounds(), { padding: [30, 30] });

    simpanGambar();
    document.getElementById("coordinateInput").value = "";

    alert("Polygon berhasil ditambahkan.");
});


// ==================================================
// 14. HAPUS SEMUA GARIS DAN AREA
// ==================================================

document.getElementById("deleteAll").addEventListener("click", function () {
    if (drawnItems.getLayers().length === 0) {
        alert("Belum ada Polyline atau Polygon yang dibuat.");
        return;
    }

    const confirmed = confirm(
        "Yakin ingin menghapus semua Polyline dan Polygon?"
    );

    if (confirmed) {
        drawnItems.clearLayers();
        simpanGambar();
        alert("Semua garis dan area berhasil dihapus.");
    }
});


// ==================================================
// 15. SELESAI
// ==================================================

console.log("EduMap Gresik berhasil dijalankan.");
console.log("Jumlah lokasi pendidikan:", lokasiPendidikan.length);
