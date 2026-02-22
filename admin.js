import { db } from "./firebase-config.js";
import {
    addDoc,
    collection,
    doc,
    getDoc,
    getDocs,
    setDoc,
    updateDoc,
    deleteDoc,
    onSnapshot,
    query,
    orderBy
} from "firebase/firestore";

const AUTH_KEY = "golden_admin_login";
const ADMIN_USERNAME = "admin";
const ADMIN_PASSWORD = "filah123";
const MAX_IMAGE_SIZE_BYTES = 600 * 1024;

const defaultMenus = [
    {
        id: "1",
        name: "Royal Choco Cake",
        category: "birthday",
        price: 350000,
        description: "Lapisan cokelat Belgia dengan ganache premium.",
        image: "https://images.unsplash.com/photo-1535141192574-5d4897c12636?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
    },
    {
        id: "2",
        name: "Strawberry Velvet",
        category: "birthday",
        price: 375000,
        description: "Kue velvet strawberry dengan cream cheese lembut.",
        image: "https://images.unsplash.com/photo-1579306194872-64d3b7bac4c2?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
    },
    {
        id: "3",
        name: "Fudgy Brownies",
        category: "brownies",
        price: 85000,
        description: "Brownies lembut dengan taburan almond renyah.",
        image: "https://images.unsplash.com/photo-1617305855058-336d24456869?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
    },
    {
        id: "4",
        name: "Croissant Emas",
        category: "pastry",
        price: 45000,
        description: "Croissant renyah dengan butter premium.",
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
    }
];

const defaultAbout = {
    title: "Aaqil Cake",
    description: "Aaqil cake adalah toko kue premium dengan konsep elegan hitam dan emas untuk momen spesial Anda.",
    image: "https://images.unsplash.com/photo-1556910103-1c02745a30bf?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
    features: [
        "Bahan tanpa pengawet",
        "Dipanggang fresh setiap hari",
        "Bisa request desain custom"
    ]
};

const defaultBranding = {
    logo: "img/web.png",
    about: defaultAbout
};

const loginSection = document.getElementById("loginSection");
const panelSection = document.getElementById("panelSection");
const loginForm = document.getElementById("loginForm");
const logoutBtn = document.getElementById("logoutBtn");
const menuForm = document.getElementById("menuForm");
const menuTableBody = document.getElementById("menuTableBody");
const formTitle = document.getElementById("formTitle");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const menuImageInput = document.getElementById("menuImage");
const menuImageUrlInput = document.getElementById("menuImageUrl");
const menuImagePreviewWrap = document.getElementById("menuImagePreviewWrap");
const menuImagePreview = document.getElementById("menuImagePreview");
const imageFileDiv = document.getElementById("imageFileInput");
const imageUrlDiv = document.getElementById("imageUrlInput");
const imageTypeRadios = document.getElementsByName("imageTypeOption");

let editingImage = "";
let menuCache = [];
let brandingCache = defaultBranding;
let stopMenusListener = null;
let stopBrandingListener = null;

function setMenuImagePreview(source) {
    if (!source) {
        menuImagePreview.src = "";
        menuImagePreviewWrap.classList.add("d-none");
        return;
    }

    menuImagePreview.src = source;
    menuImagePreviewWrap.classList.remove("d-none");
}

function refreshMenuImagePreview() {
    const selectedType = document.querySelector('input[name="imageTypeOption"]:checked').value;

    if (selectedType === "file") {
        const selectedFile = menuImageInput.files[0];
        if (!selectedFile) {
            setMenuImagePreview(editingImage || "");
            return;
        }

        fileToDataUrl(selectedFile)
            .then((result) => setMenuImagePreview(result))
            .catch(() => setMenuImagePreview(""));
        return;
    }

    const selectedUrl = menuImageUrlInput.value.trim();
    setMenuImagePreview(selectedUrl || editingImage || "");
}

function toggleImageInput() {
    const selectedType = document.querySelector('input[name="imageTypeOption"]:checked').value;
    if (selectedType === "file") {
        imageFileDiv.classList.remove("d-none");
        imageUrlDiv.classList.add("d-none");
        menuImageUrlInput.value = "";
    } else {
        imageFileDiv.classList.add("d-none");
        imageUrlDiv.classList.remove("d-none");
        menuImageInput.value = "";
    }

    refreshMenuImagePreview();
}

imageTypeRadios.forEach((radio) => {
    radio.addEventListener("change", toggleImageInput);
});

menuImageInput.addEventListener("change", refreshMenuImagePreview);
menuImageUrlInput.addEventListener("input", refreshMenuImagePreview);

async function seedMenusIfEmpty() {
    const menuSnapshot = await getDocs(collection(db, "menus"));
    if (!menuSnapshot.empty) {
        return;
    }

    await Promise.all(
        defaultMenus.map((menu) => {
            const menuRef = doc(db, "menus", menu.id);
            return setDoc(menuRef, menu);
        })
    );
}

async function seedBrandingIfEmpty() {
    const brandingRef = doc(db, "settings", "branding");
    const brandingSnap = await getDoc(brandingRef);
    if (!brandingSnap.exists()) {
        await setDoc(brandingRef, defaultBranding);
    }
}

function getAbout() {
    return brandingCache.about || defaultAbout;
}

function formatRupiah(value) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(value);
}

function categoryLabel(category) {
    const map = {
        birthday: "Kue Ulang Tahun",
        brownies: "Brownies",
        pastry: "Pastry & Roti"
    };
    return map[category] || category;
}

function setLoginState(isLoggedIn) {
    localStorage.setItem(AUTH_KEY, isLoggedIn ? "1" : "0");
}

function isLoggedIn() {
    return localStorage.getItem(AUTH_KEY) === "1";
}

function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
        const fileReader = new FileReader();
        fileReader.onload = () => resolve(fileReader.result);
        fileReader.onerror = () => reject(new Error("Gagal membaca file gambar."));
        fileReader.readAsDataURL(file);
    });
}

function validateImageSize(file, label) {
    if (!file) {
        return true;
    }

    if (file.size <= MAX_IMAGE_SIZE_BYTES) {
        return true;
    }

    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
    window.alert(`${label} terlalu besar (${sizeMb} MB). Maksimal 0.60 MB agar bisa disimpan ke Firestore.`);
    return false;
}

function showPanel() {
    loginSection.classList.add("d-none");
    panelSection.classList.remove("d-none");
    switchPage("dashboard");
    startRealtimeListeners();
}

function showLogin() {
    loginSection.classList.remove("d-none");
    panelSection.classList.add("d-none");
    stopRealtimeListeners();
}

function switchPage(pageName) {
    document.querySelectorAll(".content-page").forEach((page) => {
        page.classList.remove("active");
    });
    document.querySelectorAll(".sidebar-link").forEach((link) => {
        link.classList.remove("active");
    });

    const targetPage = document.getElementById(pageName + "Page");
    const targetLink = document.querySelector(`.sidebar-link[data-page="${pageName}"]`);

    if (targetPage) targetPage.classList.add("active");
    if (targetLink) targetLink.classList.add("active");

    if (pageName === "dashboard") loadDashboard();
    if (pageName === "menu") renderMenuTable();
    if (pageName === "logo") loadLogoPage();
    if (pageName === "about") loadAboutPage();
}

function loadDashboard() {
    document.getElementById("totalMenus").textContent = menuCache.length;
}

function resetForm() {
    menuForm.reset();
    document.getElementById("menuId").value = "";
    editingImage = "";
    formTitle.textContent = "Tambah Menu";
    cancelEditBtn.classList.add("d-none");
    document.getElementById("imageTypeFile").checked = true;
    toggleImageInput();
    setMenuImagePreview("");
}

function renderMenuTable() {
    menuTableBody.innerHTML = "";

    if (menuCache.length === 0) {
        menuTableBody.innerHTML =
            '<tr><td colspan="5" class="text-center text-muted">Belum ada data menu.</td></tr>';
        return;
    }

    menuCache.forEach((item) => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td><img src="${item.image}" alt="${item.name}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px;"></td>
            <td>${item.name}</td>
            <td>${categoryLabel(item.category)}</td>
            <td>${formatRupiah(Number(item.price))}</td>
            <td>
                <button class="btn btn-sm btn-outline-light me-1" data-edit="${item.docId}">Edit</button>
                <button class="btn btn-sm btn-danger" data-delete="${item.docId}">Hapus</button>
            </td>
        `;
        menuTableBody.appendChild(row);
    });

    menuTableBody.querySelectorAll("[data-edit]").forEach((button) => {
        button.addEventListener("click", () => startEdit(button.getAttribute("data-edit")));
    });

    menuTableBody.querySelectorAll("[data-delete]").forEach((button) => {
        button.addEventListener("click", () => deleteMenu(button.getAttribute("data-delete")));
    });
}

function startEdit(id) {
    const selected = menuCache.find((item) => item.docId === id);
    if (!selected) return;

    document.getElementById("menuId").value = selected.docId;
    document.getElementById("menuName").value = selected.name;
    document.getElementById("menuCategory").value = selected.category;
    document.getElementById("menuPrice").value = selected.price;
    menuImageInput.value = "";
    menuImageUrlInput.value = "";
    editingImage = selected.image;
    document.getElementById("menuDescription").value = selected.description;
    formTitle.textContent = "Edit Menu";
    cancelEditBtn.classList.remove("d-none");

    document.getElementById("imageTypeFile").checked = true;
    toggleImageInput();
    setMenuImagePreview(selected.image);
}

async function deleteMenu(id) {
    const confirmed = window.confirm("Yakin ingin menghapus menu ini?");
    if (!confirmed) return;

    await deleteDoc(doc(db, "menus", id));
    resetForm();
}

function loadLogoPage() {
    document.getElementById("currentLogo").src = brandingCache.logo || defaultBranding.logo;
}

function loadAboutPage() {
    const about = getAbout();
    document.getElementById("aboutTitle").value = about.title || "";
    document.getElementById("aboutDescription").value = about.description || "";
    document.getElementById("feature1").value = about.features?.[0] || "";
    document.getElementById("feature2").value = about.features?.[1] || "";
    document.getElementById("feature3").value = about.features?.[2] || "";
}

function startRealtimeListeners() {
    if (!stopMenusListener) {
        const menuQuery = query(collection(db, "menus"), orderBy("name"));
        stopMenusListener = onSnapshot(menuQuery, (snapshot) => {
            menuCache = snapshot.docs.map((docSnap) => {
                const data = docSnap.data();
                return {
                    ...data,
                    docId: docSnap.id,
                    id: data.id || docSnap.id
                };
            });
            loadDashboard();
            renderMenuTable();
        });
    }

    if (!stopBrandingListener) {
        const brandingRef = doc(db, "settings", "branding");
        stopBrandingListener = onSnapshot(brandingRef, (docSnap) => {
            brandingCache = docSnap.exists() ? docSnap.data() : defaultBranding;
            if (document.getElementById("logoPage").classList.contains("active")) {
                loadLogoPage();
            }
            if (document.getElementById("aboutPage").classList.contains("active")) {
                loadAboutPage();
            }
        });
    }
}

function stopRealtimeListeners() {
    if (stopMenusListener) {
        stopMenusListener();
        stopMenusListener = null;
    }
    if (stopBrandingListener) {
        stopBrandingListener();
        stopBrandingListener = null;
    }
}

loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        setLoginState(true);
        showPanel();
        return;
    }

    window.alert("Username atau password salah.");
});

logoutBtn.addEventListener("click", () => {
    setLoginState(false);
    resetForm();
    showLogin();
});

menuForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const id = document.getElementById("menuId").value;
    const selectedImageType = document.querySelector('input[name="imageTypeOption"]:checked').value;
    const selectedImageFile = menuImageInput.files[0];
    const selectedImageUrl = menuImageUrlInput.value.trim();
    let imageData = editingImage;

    if (selectedImageType === "file" && selectedImageFile) {
        if (!validateImageSize(selectedImageFile, "Gambar menu")) {
            return;
        }

        try {
            imageData = await fileToDataUrl(selectedImageFile);
        } catch (error) {
            window.alert("File gambar gagal diproses. Coba pilih file lain.");
            return;
        }
    } else if (selectedImageType === "url" && selectedImageUrl) {
        imageData = selectedImageUrl;
    }

    if (!imageData) {
        window.alert("Silakan upload gambar atau masukkan URL gambar terlebih dahulu.");
        return;
    }

    const payload = {
        name: document.getElementById("menuName").value.trim(),
        category: document.getElementById("menuCategory").value,
        price: Number(document.getElementById("menuPrice").value),
        image: imageData,
        description: document.getElementById("menuDescription").value.trim()
    };

    try {
        if (id) {
            await setDoc(doc(db, "menus", id), { ...payload, id });
        } else {
            const docRef = await addDoc(collection(db, "menus"), payload);
            await updateDoc(doc(db, "menus", docRef.id), { id: docRef.id });
        }

        resetForm();
        window.alert("Menu berhasil disimpan!");
    } catch (error) {
        console.error(error);
        showFirebaseError(error, "menyimpan menu");
    }
});

cancelEditBtn.addEventListener("click", () => {
    resetForm();
});

document.getElementById("logoForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const logoFile = document.getElementById("logoFile").files[0];

    if (!logoFile) {
        window.alert("Pilih file logo terlebih dahulu.");
        return;
    }

    if (!validateImageSize(logoFile, "Logo")) {
        return;
    }

    try {
        const logoData = await fileToDataUrl(logoFile);
        await updateDoc(doc(db, "settings", "branding"), { logo: logoData });
        document.getElementById("logoForm").reset();
        window.alert("Logo berhasil diupdate!");
    } catch (error) {
        console.error(error);
        showFirebaseError(error, "mengupload logo");
    }
});

document.getElementById("aboutForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const aboutImageFile = document.getElementById("aboutImage").files[0];
    let imageData = getAbout().image || "";

    if (aboutImageFile) {
        if (!validateImageSize(aboutImageFile, "Gambar Tentang Kami")) {
            return;
        }

        try {
            imageData = await fileToDataUrl(aboutImageFile);
        } catch (error) {
            window.alert("Gagal memproses gambar. Coba lagi.");
            return;
        }
    }

    const aboutData = {
        title: document.getElementById("aboutTitle").value.trim(),
        description: document.getElementById("aboutDescription").value.trim(),
        image: imageData,
        features: [
            document.getElementById("feature1").value.trim(),
            document.getElementById("feature2").value.trim(),
            document.getElementById("feature3").value.trim()
        ]
    };

    try {
        await updateDoc(doc(db, "settings", "branding"), { about: aboutData });
        window.alert("Data Tentang Kami berhasil diupdate!");
    } catch (error) {
        console.error(error);
        showFirebaseError(error, "menyimpan data Tentang Kami");
    }
});

document.querySelectorAll(".sidebar-link").forEach((link) => {
    link.addEventListener("click", (event) => {
        event.preventDefault();
        const page = link.getAttribute("data-page");
        switchPage(page);
    });
});

function showFirebaseError(error, action = "terhubung ke Firebase") {
    const code = error?.code || "unknown";
    const message = error?.message || "Tidak ada detail error.";

    if (code === "permission-denied") {
        window.alert("Firebase terhubung, tapi Firestore Rules menolak akses (permission-denied). Ubah Rules di Firebase Console agar read/write diizinkan.");
        return;
    }

    if (code === "invalid-argument" && /bytes|size|larger/i.test(message)) {
        window.alert("Ukuran data terlalu besar untuk Firestore. Kecilkan ukuran gambar (maks 0.60 MB) lalu coba lagi.");
        return;
    }

    window.alert(`Gagal ${action}. Error: ${code}\n${message}`);
}

(async function initAdminPanel() {
    try {
        await seedMenusIfEmpty();
        await seedBrandingIfEmpty();
        cancelEditBtn.classList.add("d-none");

        if (isLoggedIn()) {
            showPanel();
        } else {
            showLogin();
        }
    } catch (error) {
        console.error(error);
        showFirebaseError(error);
    }
})();
