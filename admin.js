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
    home: {
        titleMain: "Kue pilihan",
        titleHighlight: "Rasa Istimewa",
        subtitle: "Selamat Datang di Dunia Manis Aaqil Cake.",
        primaryButtonText: "Lihat Menu",
        primaryButtonLink: "#menu",
        secondaryButtonText: "Hubungi Kami",
        secondaryButtonLink: "#contact",
        bannerImage: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&q=80"
    },
    features: [
        { id: "feature1", icon: "fas fa-birthday-cake", title: "Kue Segar Setiap Hari", description: "Dipanggang setiap pagi dengan bahan organik pilihan." },
        { id: "feature2", icon: "fas fa-bolt", title: "Pengiriman Cepat", description: "Aman dan tepat waktu sampai ke tangan Anda." },
        { id: "feature3", icon: "fas fa-heart", title: "Rasa Istimewa", description: "Resep premium dengan sentuhan modern dengan rasa yang pasti enak." }
    ],
    about: defaultAbout,
    categories: [
        { id: "birthday", name: "Kue Ulang Tahun" },
        { id: "brownies", name: "Brownies" },
        { id: "pastry", name: "Pastry & Roti" }
    ],
    footer: {
        copyright: "© 2026 Aaqil's Cake. All rights reserved.",
        links: [
            { id: "instagram", label: "Instagram", url: "https://www.instagram.com/aaqilscake_ruli/" },
            { id: "whatsapp", label: "WhatsApp", url: "https://wa.me/6285223600612" }
        ]
    }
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
const menuCategorySelect = document.getElementById("menuCategory");

const categoryForm = document.getElementById("categoryForm");
const categoryIdInput = document.getElementById("categoryId");
const categoryNameInput = document.getElementById("categoryName");
const categoryTableBody = document.getElementById("categoryTableBody");
const cancelCategoryEditBtn = document.getElementById("cancelCategoryEditBtn");

const footerForm = document.getElementById("footerForm");
const footerTextInput = document.getElementById("footerText");
const footerLinkForm = document.getElementById("footerLinkForm");
const footerLinkIdInput = document.getElementById("footerLinkId");
const footerLinkLabelInput = document.getElementById("footerLinkLabel");
const footerLinkUrlInput = document.getElementById("footerLinkUrl");
const footerLinksTableBody = document.getElementById("footerLinksTableBody");
const cancelFooterLinkEditBtn = document.getElementById("cancelFooterLinkEditBtn");
const homeForm = document.getElementById("homeForm");
const homeTitleMainInput = document.getElementById("homeTitleMainInput");
const homeTitleHighlightInput = document.getElementById("homeTitleHighlightInput");
const homeSubtitleInput = document.getElementById("homeSubtitleInput");
const homePrimaryTextInput = document.getElementById("homePrimaryTextInput");
const homePrimaryLinkInput = document.getElementById("homePrimaryLinkInput");
const homeSecondaryTextInput = document.getElementById("homeSecondaryTextInput");
const homeSecondaryLinkInput = document.getElementById("homeSecondaryLinkInput");
const homeBannerUpload = document.getElementById("homeBannerUpload");

const featureForm = document.getElementById("featureForm");
const featureIdInput = document.getElementById("featureId");
const featureIconInput = document.getElementById("featureIcon");
const featureTitleInput = document.getElementById("featureTitle");
const featureDescriptionInput = document.getElementById("featureDescription");
const featuresTableBody = document.getElementById("featuresTableBody");
const cancelFeatureEditBtn = document.getElementById("cancelFeatureEditBtn");

let editingImage = "";
let menuCache = [];
let brandingCache = defaultBranding;
let stopMenusListener = null;
let stopBrandingListener = null;

function slugify(value) {
    return String(value || "")
        .toLowerCase()
        .trim()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "") || `cat-${Date.now()}`;
}

function normalizeFeatures(features) {
    if (!Array.isArray(features) || features.length === 0) {
        return defaultBranding.features;
    }

    return features
        .map((item, index) => {
            const icon = String(item?.icon || "").trim();
            const title = String(item?.title || "").trim();
            const description = String(item?.description || "").trim();
            if (!icon || !title || !description) return null;

            return {
                id: String(item.id || `feature${index + 1}`),
                icon,
                title,
                description
            };
        })
        .filter(Boolean);
}

function normalizeCategories(categories) {
    if (!Array.isArray(categories) || categories.length === 0) {
        return defaultBranding.categories;
    }

    return categories
        .map((item) => {
            if (typeof item === "string") {
                const name = item.trim();
                return name ? { id: slugify(name), name } : null;
            }

            const name = String(item?.name || "").trim();
            if (!name) return null;

            return {
                id: String(item.id || slugify(name)),
                name
            };
        })
        .filter(Boolean);
}

function normalizeFooterLinks(links) {
    if (!Array.isArray(links)) {
        return [];
    }

    return links
        .map((item) => {
            const label = String(item?.label || "").trim();
            const url = String(item?.url || "").trim();
            if (!label || !url) return null;

            return {
                id: String(item.id || slugify(label)),
                label,
                url
            };
        })
        .filter(Boolean);
}

function normalizeBranding(data) {
    return {
        logo: data?.logo || defaultBranding.logo,
        home: {
            titleMain: String(data?.home?.titleMain || "").trim() || defaultBranding.home.titleMain,
            titleHighlight: String(data?.home?.titleHighlight || "").trim() || defaultBranding.home.titleHighlight,
            subtitle: String(data?.home?.subtitle || "").trim() || defaultBranding.home.subtitle,
            primaryButtonText: String(data?.home?.primaryButtonText || "").trim() || defaultBranding.home.primaryButtonText,
            primaryButtonLink: String(data?.home?.primaryButtonLink || "").trim() || defaultBranding.home.primaryButtonLink,
            secondaryButtonText: String(data?.home?.secondaryButtonText || "").trim() || defaultBranding.home.secondaryButtonText,
            secondaryButtonLink: String(data?.home?.secondaryButtonLink || "").trim() || defaultBranding.home.secondaryButtonLink,
            bannerImage: String(data?.home?.bannerImage || "").trim() || defaultBranding.home.bannerImage
        },
        features: normalizeFeatures(data?.features),
        about: data?.about || defaultBranding.about,
        categories: normalizeCategories(data?.categories),
        footer: {
            copyright:
                String(data?.footer?.copyright || "").trim() ||
                defaultBranding.footer.copyright,
            links: normalizeFooterLinks(data?.footer?.links)
        }
    };
}

function getAbout() {
    return brandingCache.about || defaultAbout;
}

function getHome() {
    return brandingCache.home || defaultBranding.home;
}

function getFeatures() {
    return brandingCache.features || defaultBranding.features;
}

function getCategories() {
    return brandingCache.categories || defaultBranding.categories;
}

function getFooter() {
    return brandingCache.footer || defaultBranding.footer;
}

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
        return;
    }

    const normalized = normalizeBranding(brandingSnap.data());
    await setDoc(brandingRef, normalized, { merge: true });
}

function formatRupiah(value) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(value);
}

function categoryLabel(category) {
    const categoryItem = getCategories().find((item) => item.id === category);
    return categoryItem?.name || category;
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

function syncCategorySelect(selectedCategory = "") {
    const categories = getCategories();

    menuCategorySelect.innerHTML = categories
        .map((item) => `<option value="${item.id}">${item.name}</option>`)
        .join("");

    if (selectedCategory && categories.some((item) => item.id === selectedCategory)) {
        menuCategorySelect.value = selectedCategory;
        return;
    }

    if (categories.length > 0) {
        menuCategorySelect.value = categories[0].id;
    }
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
    if (pageName === "home") {
        loadHomePage();
        renderFeaturesTable();
    }
    if (pageName === "menu") {
        syncCategorySelect();
        renderCategoryTable();
        renderMenuTable();
    }
    if (pageName === "logo") loadLogoPage();
    if (pageName === "about") loadAboutPage();
    if (pageName === "footer") loadFooterPage();
}

function loadDashboard() {
    document.getElementById("totalMenus").textContent = menuCache.length;
}

function loadHomePage() {
    const home = getHome();
    homeTitleMainInput.value = home.titleMain || "";
    homeTitleHighlightInput.value = home.titleHighlight || "";
    homeSubtitleInput.value = home.subtitle || "";
    homePrimaryTextInput.value = home.primaryButtonText || "";
    homePrimaryLinkInput.value = home.primaryButtonLink || "";
    homeSecondaryTextInput.value = home.secondaryButtonText || "";
    homeSecondaryLinkInput.value = home.secondaryButtonLink || "";
}

function resetFeatureForm() {
    featureForm.reset();
    featureIdInput.value = "";
    cancelFeatureEditBtn.classList.add("d-none");
}

function renderFeaturesTable() {
    const features = getFeatures();

    if (features.length === 0) {
        featuresTableBody.innerHTML = '<tr><td colspan="4" class="text-center text-muted">Belum ada fitur unggulan.</td></tr>';
        return;
    }

    featuresTableBody.innerHTML = features
        .map(
            (item) => `
            <tr>
                <td><i class="${item.icon} fa-2x text-gold"></i></td>
                <td>${item.title}</td>
                <td>${item.description}</td>
                <td>
                    <button class="btn btn-sm btn-outline-light me-1" data-edit-feature="${item.id}">Edit</button>
                    <button class="btn btn-sm btn-danger" data-delete-feature="${item.id}">Hapus</button>
                </td>
            </tr>
        `
        )
        .join("");

    featuresTableBody.querySelectorAll("[data-edit-feature]").forEach((button) => {
        button.addEventListener("click", () => {
            const id = button.getAttribute("data-edit-feature");
            const feature = features.find((item) => item.id === id);
            if (!feature) return;

            featureIdInput.value = feature.id;
            featureIconInput.value = feature.icon;
            featureTitleInput.value = feature.title;
            featureDescriptionInput.value = feature.description;
            cancelFeatureEditBtn.classList.remove("d-none");
            featureIconInput.focus();
        });
    });

    featuresTableBody.querySelectorAll("[data-delete-feature]").forEach((button) => {
        button.addEventListener("click", () => deleteFeature(button.getAttribute("data-delete-feature")));
    });
}

async function deleteFeature(id) {
    const confirmed = window.confirm("Yakin ingin menghapus fitur ini?");
    if (!confirmed) return;

    const features = getFeatures().filter((item) => item.id !== id);

    if (features.length === 0) {
        window.alert("Minimal harus ada 1 fitur unggulan.");
        return;
    }

    try {
        await updateDoc(doc(db, "settings", "branding"), { features });
        resetFeatureForm();
    } catch (error) {
        console.error(error);
        showFirebaseError(error, "menghapus fitur");
    }
}

function resetMenuForm() {
    menuForm.reset();
    document.getElementById("menuId").value = "";
    editingImage = "";
    formTitle.textContent = "Tambah Menu";
    cancelEditBtn.classList.add("d-none");
    document.getElementById("imageTypeFile").checked = true;
    toggleImageInput();
    setMenuImagePreview("");
    syncCategorySelect();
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
            <td>${Number(item.price) > 0 ? formatRupiah(Number(item.price)) : "Harga by request"}</td>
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
    syncCategorySelect(selected.category);
    document.getElementById("menuPrice").value = Number(selected.price) > 0 ? selected.price : "";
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
    resetMenuForm();
}

function resetCategoryForm() {
    categoryForm.reset();
    categoryIdInput.value = "";
    cancelCategoryEditBtn.classList.add("d-none");
}

function renderCategoryTable() {
    const categories = getCategories();

    if (categories.length === 0) {
        categoryTableBody.innerHTML = '<tr><td colspan="2" class="text-center text-muted">Belum ada kategori.</td></tr>';
        return;
    }

    categoryTableBody.innerHTML = categories
        .map(
            (item) => `
            <tr>
                <td>${item.name}</td>
                <td>
                    <button class="btn btn-sm btn-outline-light me-1" data-edit-category="${item.id}">Edit</button>
                    <button class="btn btn-sm btn-danger" data-delete-category="${item.id}">Hapus</button>
                </td>
            </tr>
        `
        )
        .join("");

    categoryTableBody.querySelectorAll("[data-edit-category]").forEach((button) => {
        button.addEventListener("click", () => {
            const id = button.getAttribute("data-edit-category");
            const category = categories.find((item) => item.id === id);
            if (!category) return;

            categoryIdInput.value = category.id;
            categoryNameInput.value = category.name;
            cancelCategoryEditBtn.classList.remove("d-none");
            categoryNameInput.focus();
        });
    });

    categoryTableBody.querySelectorAll("[data-delete-category]").forEach((button) => {
        button.addEventListener("click", () => deleteCategory(button.getAttribute("data-delete-category")));
    });
}

async function saveCategories(categories) {
    await updateDoc(doc(db, "settings", "branding"), { categories });
}

async function deleteCategory(id) {
    const usedByMenu = menuCache.some((item) => item.category === id);
    if (usedByMenu) {
        window.alert("Kategori ini masih dipakai oleh menu. Ubah kategori menu terlebih dahulu.");
        return;
    }

    const confirmed = window.confirm("Yakin ingin menghapus kategori ini?");
    if (!confirmed) return;

    const nextCategories = getCategories().filter((item) => item.id !== id);

    if (nextCategories.length === 0) {
        window.alert("Minimal harus ada 1 kategori.");
        return;
    }

    try {
        await saveCategories(nextCategories);
        resetCategoryForm();
    } catch (error) {
        console.error(error);
        showFirebaseError(error, "menghapus kategori");
    }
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

function resetFooterLinkForm() {
    footerLinkForm.reset();
    footerLinkIdInput.value = "";
    cancelFooterLinkEditBtn.classList.add("d-none");
}

function renderFooterLinksTable() {
    const footerLinks = getFooter().links || [];

    if (footerLinks.length === 0) {
        footerLinksTableBody.innerHTML = '<tr><td colspan="3" class="text-center text-muted">Belum ada link footer.</td></tr>';
        return;
    }

    footerLinksTableBody.innerHTML = footerLinks
        .map(
            (item) => `
            <tr>
                <td>${item.label}</td>
                <td><a href="${item.url}" target="_blank" rel="noopener noreferrer" class="text-decoration-none text-gold">${item.url}</a></td>
                <td>
                    <button class="btn btn-sm btn-outline-light me-1" data-edit-link="${item.id}">Edit</button>
                    <button class="btn btn-sm btn-danger" data-delete-link="${item.id}">Hapus</button>
                </td>
            </tr>
        `
        )
        .join("");

    footerLinksTableBody.querySelectorAll("[data-edit-link]").forEach((button) => {
        button.addEventListener("click", () => {
            const id = button.getAttribute("data-edit-link");
            const selected = footerLinks.find((item) => item.id === id);
            if (!selected) return;

            footerLinkIdInput.value = selected.id;
            footerLinkLabelInput.value = selected.label;
            footerLinkUrlInput.value = selected.url;
            cancelFooterLinkEditBtn.classList.remove("d-none");
            footerLinkLabelInput.focus();
        });
    });

    footerLinksTableBody.querySelectorAll("[data-delete-link]").forEach((button) => {
        button.addEventListener("click", () => deleteFooterLink(button.getAttribute("data-delete-link")));
    });
}

function loadFooterPage() {
    const footer = getFooter();
    footerTextInput.value = footer.copyright || "";
    renderFooterLinksTable();
}

async function deleteFooterLink(id) {
    const confirmed = window.confirm("Yakin ingin menghapus link footer ini?");
    if (!confirmed) return;

    const links = (getFooter().links || []).filter((item) => item.id !== id);

    try {
        await updateDoc(doc(db, "settings", "branding"), {
            "footer.links": links
        });
        resetFooterLinkForm();
    } catch (error) {
        console.error(error);
        showFirebaseError(error, "menghapus link footer");
    }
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
            if (document.getElementById("menuPage").classList.contains("active")) {
                renderMenuTable();
            }
        });
    }

    if (!stopBrandingListener) {
        const brandingRef = doc(db, "settings", "branding");
        stopBrandingListener = onSnapshot(brandingRef, (docSnap) => {
            brandingCache = normalizeBranding(docSnap.exists() ? docSnap.data() : defaultBranding);
            syncCategorySelect();

            if (document.getElementById("menuPage").classList.contains("active")) {
                renderCategoryTable();
            }
            if (document.getElementById("homePage").classList.contains("active")) {
                loadHomePage();
                renderFeaturesTable();
            }
            if (document.getElementById("logoPage").classList.contains("active")) {
                loadLogoPage();
            }
            if (document.getElementById("aboutPage").classList.contains("active")) {
                loadAboutPage();
            }
            if (document.getElementById("footerPage").classList.contains("active")) {
                loadFooterPage();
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
    resetMenuForm();
    resetCategoryForm();
    resetFooterLinkForm();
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

    const priceValue = document.getElementById("menuPrice").value.trim();

    const payload = {
        name: document.getElementById("menuName").value.trim(),
        category: document.getElementById("menuCategory").value,
        price: priceValue ? Number(priceValue) : null,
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

        resetMenuForm();
        window.alert("Menu berhasil disimpan!");
    } catch (error) {
        console.error(error);
        showFirebaseError(error, "menyimpan menu");
    }
});

cancelEditBtn.addEventListener("click", () => {
    resetMenuForm();
});

categoryForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const currentId = categoryIdInput.value;
    const name = categoryNameInput.value.trim();

    if (!name) {
        window.alert("Nama kategori wajib diisi.");
        return;
    }

    const categories = [...getCategories()];
    const normalizedName = name.toLowerCase();

    const duplicate = categories.find(
        (item) => item.name.toLowerCase() === normalizedName && item.id !== currentId
    );

    if (duplicate) {
        window.alert("Kategori dengan nama tersebut sudah ada.");
        return;
    }

    const nextId = currentId || slugify(name);
    const payload = { id: nextId, name };

    const nextCategories = currentId
        ? categories.map((item) => (item.id === currentId ? payload : item))
        : [...categories, payload];

    try {
        await saveCategories(nextCategories);
        resetCategoryForm();
        syncCategorySelect(nextId);
        window.alert("Kategori berhasil disimpan!");
    } catch (error) {
        console.error(error);
        showFirebaseError(error, "menyimpan kategori");
    }
});

cancelCategoryEditBtn.addEventListener("click", () => {
    resetCategoryForm();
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

homeForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const homeData = {
        titleMain: homeTitleMainInput.value.trim(),
        titleHighlight: homeTitleHighlightInput.value.trim(),
        subtitle: homeSubtitleInput.value.trim(),
        primaryButtonText: homePrimaryTextInput.value.trim(),
        primaryButtonLink: homePrimaryLinkInput.value.trim(),
        secondaryButtonText: homeSecondaryTextInput.value.trim(),
        secondaryButtonLink: homeSecondaryLinkInput.value.trim()
    };

    if (Object.values(homeData).some((value) => !value)) {
        window.alert("Semua field beranda wajib diisi.");
        return;
    }

    try {
        await updateDoc(doc(db, "settings", "branding"), { home: homeData });
        window.alert("Data beranda berhasil disimpan!");
    } catch (error) {
        console.error(error);
        showFirebaseError(error, "menyimpan data beranda");
    }
});

homeForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const bannerFile = homeBannerUpload.files[0];
    const currentHome = getHome();
    let bannerImage = currentHome.bannerImage || defaultBranding.home.bannerImage;

    if (bannerFile) {
        if (!validateImageSize(bannerFile, "Banner beranda")) {
            return;
        }

        try {
            bannerImage = await fileToDataUrl(bannerFile);
        } catch (error) {
            window.alert("Gagal memproses gambar banner. Coba lagi.");
            return;
        }
    }

    const homeData = {
        titleMain: homeTitleMainInput.value.trim(),
        titleHighlight: homeTitleHighlightInput.value.trim(),
        subtitle: homeSubtitleInput.value.trim(),
        primaryButtonText: homePrimaryTextInput.value.trim(),
        primaryButtonLink: homePrimaryLinkInput.value.trim(),
        secondaryButtonText: homeSecondaryTextInput.value.trim(),
        secondaryButtonLink: homeSecondaryLinkInput.value.trim(),
        bannerImage: bannerImage
    };

    if (Object.values(homeData).some((value) => !value)) {
        window.alert("Semua field beranda wajib diisi.");
        return;
    }

    try {
        await updateDoc(doc(db, "settings", "branding"), { home: homeData });
        homeBannerUpload.value = "";
        window.alert("Data beranda berhasil disimpan!");
    } catch (error) {
        console.error(error);
        showFirebaseError(error, "menyimpan data beranda");
    }
});

featureForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const currentId = featureIdInput.value;
    const icon = featureIconInput.value.trim();
    const title = featureTitleInput.value.trim();
    const description = featureDescriptionInput.value.trim();

    if (!icon || !title || !description) {
        window.alert("Semua field fitur wajib diisi.");
        return;
    }

    const features = [...getFeatures()];
    const nextId = currentId || slugify(title);
    const payload = { id: nextId, icon, title, description };

    const nextFeatures = currentId
        ? features.map((item) => (item.id === currentId ? payload : item))
        : [...features, payload];

    if (nextFeatures.length > 6) {
        window.alert("Maksimal 6 fitur unggulan.");
        return;
    }

    try {
        await updateDoc(doc(db, "settings", "branding"), { features: nextFeatures });
        resetFeatureForm();
        window.alert("Fitur berhasil disimpan!");
    } catch (error) {
        console.error(error);
        showFirebaseError(error, "menyimpan fitur");
    }
});

cancelFeatureEditBtn.addEventListener("click", () => {
    resetFeatureForm();
});

footerForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const copyright = footerTextInput.value.trim();
    if (!copyright) {
        window.alert("Teks footer wajib diisi.");
        return;
    }

    try {
        await updateDoc(doc(db, "settings", "branding"), {
            "footer.copyright": copyright
        });
        window.alert("Footer berhasil disimpan!");
    } catch (error) {
        console.error(error);
        showFirebaseError(error, "menyimpan footer");
    }
});

footerLinkForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const currentId = footerLinkIdInput.value;
    const label = footerLinkLabelInput.value.trim();
    const url = footerLinkUrlInput.value.trim();

    if (!label || !url) {
        window.alert("Label dan URL wajib diisi.");
        return;
    }

    let parsedUrl;
    try {
        parsedUrl = new URL(url);
    } catch (error) {
        window.alert("URL tidak valid. Gunakan format lengkap, contoh: https://example.com");
        return;
    }

    const links = [...(getFooter().links || [])];
    const payload = {
        id: currentId || slugify(label),
        label,
        url: parsedUrl.toString()
    };

    const nextLinks = currentId
        ? links.map((item) => (item.id === currentId ? payload : item))
        : [...links, payload];

    try {
        await updateDoc(doc(db, "settings", "branding"), {
            "footer.links": nextLinks
        });
        resetFooterLinkForm();
        window.alert("Link footer berhasil disimpan!");
    } catch (error) {
        console.error(error);
        showFirebaseError(error, "menyimpan link footer");
    }
});

cancelFooterLinkEditBtn.addEventListener("click", () => {
    resetFooterLinkForm();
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
        cancelCategoryEditBtn.classList.add("d-none");
        cancelFooterLinkEditBtn.classList.add("d-none");
        cancelFeatureEditBtn.classList.add("d-none");
        syncCategorySelect();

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
