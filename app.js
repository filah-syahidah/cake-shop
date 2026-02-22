import { db } from "./firebase-config.js";
import {
    collection,
    doc,
    getDoc,
    getDocs,
    setDoc,
    onSnapshot,
    query,
    orderBy
} from "firebase/firestore";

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

const ORDER_PHONE = "6285223600612";
const SOCIAL_LINK = "#contact";

let latestMenus = [];

function buildWhatsAppOrderLink(item) {
    const message = `Halo Aaqil's Cake, saya mau pesan ${item.name} (Harga ${formatRupiah(Number(item.price))}).`;
    return `https://wa.me/${ORDER_PHONE}?text=${encodeURIComponent(message)}`;
}

function ensureMenuPreviewModal() {
    const existingModal = document.getElementById("menuPreviewModal");
    if (existingModal) {
        return existingModal;
    }

    const modal = document.createElement("div");
    modal.className = "modal fade";
    modal.id = "menuPreviewModal";
    modal.tabIndex = -1;
    modal.setAttribute("aria-hidden", "true");
    modal.innerHTML = `
        <div class="modal-dialog modal-dialog-centered modal-lg">
            <div class="modal-content bg-dark text-white border border-secondary">
                <div class="modal-header border-secondary">
                    <h5 class="modal-title" id="menuPreviewTitle">Preview Menu</h5>
                    <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
                </div>
                <div class="modal-body text-center">
                    <img id="menuPreviewImage" class="img-fluid rounded" alt="Preview Gambar Menu">
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);
    return modal;
}

function initMenuImagePreview() {
    const menuGrid = document.getElementById("menuGrid");
    if (!menuGrid || menuGrid.dataset.previewBound === "1") {
        return;
    }

    menuGrid.dataset.previewBound = "1";
    menuGrid.addEventListener("click", (event) => {
        const trigger = event.target.closest(".menu-preview-trigger");
        if (!trigger) {
            return;
        }

        const imageSrc = trigger.getAttribute("data-image") || "";
        const imageTitle = trigger.getAttribute("data-name") || "Preview Menu";
        if (!imageSrc) {
            return;
        }

        const modalElement = ensureMenuPreviewModal();
        const modalImage = modalElement.querySelector("#menuPreviewImage");
        const modalTitle = modalElement.querySelector("#menuPreviewTitle");

        modalImage.src = imageSrc;
        modalImage.alt = imageTitle;
        modalTitle.textContent = imageTitle;

        if (window.bootstrap?.Modal) {
            window.bootstrap.Modal.getOrCreateInstance(modalElement).show();
            return;
        }

        window.open(imageSrc, "_blank");
    });
}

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

function renderFilterButtons(menus, activeCategory = "all") {
    const filterButtons = document.getElementById("filterButtons");
    if (!filterButtons) {
        return;
    }

    const categories = ["all", ...new Set(menus.map((item) => item.category))];
    filterButtons.innerHTML = categories
        .map((category) => {
            const label = category === "all" ? "Semua" : categoryLabel(category);
            const active = activeCategory === category ? "active" : "";
            return `<button class="btn btn-outline-gold rounded-pill px-4 ${active}" data-filter="${category}">${label}</button>`;
        })
        .join("");

    filterButtons.querySelectorAll("button").forEach((button) => {
        button.addEventListener("click", () => {
            const selected = button.getAttribute("data-filter");
            renderFilterButtons(menus, selected);
            renderMenuCards(selected);
        });
    });
}

function renderMenuCards(filter = "all") {
    const menuGrid = document.getElementById("menuGrid");
    if (!menuGrid) {
        return;
    }

    const filtered =
        filter === "all"
            ? latestMenus
            : latestMenus.filter((item) => item.category === filter);

    if (filtered.length === 0) {
        menuGrid.innerHTML =
            '<div class="col-12 text-center text-muted">Belum ada menu pada kategori ini.</div>';
        return;
    }

    menuGrid.innerHTML = filtered
        .map(
            (item) => {
                const whatsappLink = buildWhatsAppOrderLink(item);
                return `
        <div class="col-md-6 col-lg-3">
            <div class="cake-card h-100">
                <img src="${item.image}" class="card-img-top menu-preview-trigger" data-image="${item.image}" data-name="${item.name}" alt="${item.name}" style="height: 200px; object-fit: cover; cursor: pointer;">
                <div class="card-body text-center">
                    <h5 class="card-title">${item.name}</h5>
                    <p class="card-text text-muted small">${item.description}</p>
                    <div class="price-tag mb-3">${formatRupiah(Number(item.price))}</div>
                    <a href="${whatsappLink}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-outline-light w-100">Pesan Sekarang</a>
                    <a href="${SOCIAL_LINK}" class="d-inline-block mt-2 text-decoration-none text-gold small">Media Sosial Aaqil's Cake</a>
                </div>
            </div>
        </div>
    `;
            }
        )
        .join("");
}

function renderLogo(logo) {
    const logoImg = document.querySelector(".navbar-brand img");
    if (logoImg && logo) {
        logoImg.src = logo;
    }
}

function renderAbout(about) {
    if (!about) {
        return;
    }

    const aboutTitle = document.querySelector("#about h2");
    if (aboutTitle) {
        aboutTitle.innerHTML = `Tentang <span class="text-gold">${about.title || "Aaqil Cake"}</span>`;
    }

    const aboutDesc = document.querySelector("#about .text-white");
    if (aboutDesc) {
        aboutDesc.textContent = about.description || "";
    }

    const aboutImg = document.querySelector("#about img");
    if (aboutImg && about.image) {
        aboutImg.src = about.image;
    }

    const featuresList = document.querySelector("#about ul");
    if (featuresList && Array.isArray(about.features)) {
        featuresList.innerHTML = about.features
            .map(
                (feature) => `
            <li class="mb-2">
                <i class="fas fa-check text-gold me-2"></i> ${feature}
            </li>
        `
            )
            .join("");
    }
}

function listenMenusRealtime() {
    const menuQuery = query(collection(db, "menus"), orderBy("name"));

    onSnapshot(menuQuery, (snapshot) => {
        latestMenus = snapshot.docs.map((item) => item.data());
        renderFilterButtons(latestMenus, "all");
        renderMenuCards("all");
    });
}

function listenBrandingRealtime() {
    const brandingRef = doc(db, "settings", "branding");

    onSnapshot(brandingRef, (docSnap) => {
        const data = docSnap.exists() ? docSnap.data() : defaultBranding;
        renderLogo(data.logo || defaultBranding.logo);
        renderAbout(data.about || defaultBranding.about);
    });
}

function showFirebaseError(error) {
    const code = error?.code || "unknown";
    const message = error?.message || "Tidak ada detail error.";

    if (code === "permission-denied") {
        window.alert("Firebase terhubung, tapi Firestore Rules menolak akses (permission-denied). Ubah Rules di Firebase Console agar read/write diizinkan.");
        return;
    }

    window.alert(`Gagal terhubung ke Firebase. Error: ${code}\n${message}`);
}

(async function initLandingPage() {
    try {
        initMenuImagePreview();
        await seedMenusIfEmpty();
        await seedBrandingIfEmpty();
        listenMenusRealtime();
        listenBrandingRealtime();
    } catch (error) {
        console.error(error);
        showFirebaseError(error);
    }
})();
