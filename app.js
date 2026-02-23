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

const ORDER_PHONE = "6285223600612";
const SOCIAL_LINK = "#contact";

let latestMenus = [];
let categoryCache = defaultBranding.categories;

function slugify(value) {
    return String(value || "")
        .toLowerCase()
        .trim()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "") || `cat-${Date.now()}`;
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
            if (!name) {
                return null;
            }

            return {
                id: String(item.id || slugify(name)),
                name
            };
        })
        .filter(Boolean);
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

function normalizeFooterLinks(links) {
    if (!Array.isArray(links)) {
        return [];
    }

    return links
        .map((item) => {
            const label = String(item?.label || "").trim();
            const url = String(item?.url || "").trim();
            if (!label || !url) {
                return null;
            }

            return {
                id: String(item.id || slugify(label)),
                label,
                url
            };
        })
        .filter(Boolean);
}

function normalizeBranding(input) {
    return {
        logo: input?.logo || defaultBranding.logo,
        home: {
            titleMain: String(input?.home?.titleMain || "").trim() || defaultBranding.home.titleMain,
            titleHighlight: String(input?.home?.titleHighlight || "").trim() || defaultBranding.home.titleHighlight,
            subtitle: String(input?.home?.subtitle || "").trim() || defaultBranding.home.subtitle,
            primaryButtonText: String(input?.home?.primaryButtonText || "").trim() || defaultBranding.home.primaryButtonText,
            primaryButtonLink: String(input?.home?.primaryButtonLink || "").trim() || defaultBranding.home.primaryButtonLink,
            secondaryButtonText: String(input?.home?.secondaryButtonText || "").trim() || defaultBranding.home.secondaryButtonText,
            secondaryButtonLink: String(input?.home?.secondaryButtonLink || "").trim() || defaultBranding.home.secondaryButtonLink,
            bannerImage: String(input?.home?.bannerImage || "").trim() || defaultBranding.home.bannerImage
        },
        features: normalizeFeatures(input?.features),
        about: input?.about || defaultBranding.about,
        categories: normalizeCategories(input?.categories),
        footer: {
            copyright:
                String(input?.footer?.copyright || "").trim() ||
                defaultBranding.footer.copyright,
            links: normalizeFooterLinks(input?.footer?.links)
        }
    };
}

function buildWhatsAppOrderLink(item) {
    const hasPrice = Number.isFinite(Number(item.price)) && Number(item.price) > 0;
    const priceText = hasPrice ? formatRupiah(Number(item.price)) : "Chat untuk Harga";
    const message = `Halo Aaqil's Cake, saya mau pesan ${item.name} (Harga ${priceText}).`;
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
    const categoryItem = categoryCache.find((item) => item.id === category);
    return categoryItem?.name || category;
}

function renderFilterButtons(menus, activeCategory = "all") {
    const filterButtons = document.getElementById("filterButtons");
    if (!filterButtons) {
        return;
    }

    const menuCategories = new Set(menus.map((item) => item.category));
    const categories = ["all", ...categoryCache.map((item) => item.id).filter((item) => menuCategories.has(item))];

    menuCategories.forEach((item) => {
        if (!categories.includes(item)) {
            categories.push(item);
        }
    });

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
                <img src="${item.image}" class="card-img-top menu-preview-trigger" data-image="${item.image}" data-name="${item.name}" alt="${item.name}" style="height: 220px; object-fit: cover; cursor: pointer;">
                <div class="card-body text-center d-flex flex-column">
                    <h5 class="card-title mb-2">${item.name}</h5>
                    <p class="card-text text-muted small mb-3" style="flex-grow: 1; min-height: 40px;">${item.description}</p>
                    <div class="price-tag mb-3">${Number(item.price) > 0 ? formatRupiah(Number(item.price)) : "Chat untuk Harga"}</div>
                    <a href="${whatsappLink}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-menu-order w-100">Pesan Sekarang</a>
                </div>
            </div>
        </div>
    `;
            }
        )
        .join("");
}

function renderHome(home) {
    if (!home) {
        return;
    }

    const heroSection = document.getElementById("home");
    const titleMain = document.getElementById("homeTitleMain");
    const titleHighlight = document.getElementById("homeTitleHighlight");
    const subtitle = document.getElementById("homeSubtitle");
    const primaryBtn = document.getElementById("homePrimaryBtn");
    const secondaryBtn = document.getElementById("homeSecondaryBtn");

    if (heroSection && home.bannerImage) {
        heroSection.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.7)), url('${home.bannerImage}')`;
    }

    if (titleMain) titleMain.textContent = home.titleMain || defaultBranding.home.titleMain;
    if (titleHighlight) titleHighlight.textContent = home.titleHighlight || defaultBranding.home.titleHighlight;
    if (subtitle) subtitle.textContent = home.subtitle || defaultBranding.home.subtitle;

    if (primaryBtn) {
        primaryBtn.textContent = home.primaryButtonText || defaultBranding.home.primaryButtonText;
        primaryBtn.setAttribute("href", home.primaryButtonLink || defaultBranding.home.primaryButtonLink);
    }

    if (secondaryBtn) {
        secondaryBtn.textContent = home.secondaryButtonText || defaultBranding.home.secondaryButtonText;
        secondaryBtn.setAttribute("href", home.secondaryButtonLink || defaultBranding.home.secondaryButtonLink);
    }
}

function renderFeatures(features) {
    const featuresGrid = document.getElementById("featuresGrid");
    if (!featuresGrid) {
        return;
    }

    const featuresList = Array.isArray(features) && features.length > 0 ? features : defaultBranding.features;

    featuresGrid.innerHTML = featuresList
        .map(
            (item) => `
        <div class="col-md-4">
            <div class="p-4 border border-secondary rounded">
                <i class="${item.icon} fa-3x text-gold mb-3"></i>
                <h4>${item.title}</h4>
                <p class="text-white small">${item.description}</p>
            </div>
        </div>
    `
        )
        .join("");
}

function renderFooter(footerData) {
    const footerText = document.getElementById("footerCopyright");
    const footerLinks = document.getElementById("footerLinks");

    if (footerText) {
        footerText.textContent = footerData?.copyright || defaultBranding.footer.copyright;
    }

    if (!footerLinks) {
        return;
    }

    const links = Array.isArray(footerData?.links) ? footerData.links : [];
    if (links.length === 0) {
        footerLinks.innerHTML = "";
        return;
    }

    footerLinks.innerHTML = links
        .map(
            (item) =>
                `<a href="${item.url}" target="_blank" rel="noopener noreferrer" class="text-decoration-none text-white small footer-link-item">${item.label}</a>`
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
        const data = normalizeBranding(docSnap.exists() ? docSnap.data() : defaultBranding);
        categoryCache = data.categories;
        renderLogo(data.logo || defaultBranding.logo);
        renderHome(data.home || defaultBranding.home);
        renderFeatures(data.features || defaultBranding.features);
        renderAbout(data.about || defaultBranding.about);
        renderFooter(data.footer || defaultBranding.footer);

        const activeFilter = document.querySelector("#filterButtons .active")?.getAttribute("data-filter") || "all";
        const validFilter =
            activeFilter === "all" || latestMenus.some((item) => item.category === activeFilter)
                ? activeFilter
                : "all";
        renderFilterButtons(latestMenus, validFilter);
        renderMenuCards(validFilter);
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
