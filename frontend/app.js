/**
 * KJF — KATHI JUNCTION OFFICIAL APPLICATION
 * Brand: KJF Kathi Junction | "Rolls That Rock" | "Same Spice! Bigger Smiles!"
 * Hotline: +91 76030 57090
 *
 * Full Menu Integration:
 * - KJF Special Rolls (21 varieties from ₹99 to ₹200)
 * - Kebabs & Tikkas (9 varieties from ₹200 to ₹250)
 * - Seekh Kebab (Chicken ₹200, Mutton ₹260)
 * - Shawarma (Roll ₹150, Salad ₹180)
 * - Momos & French Fries (Veg/Chicken ₹70 - ₹130)
 * - Chai & Coffee (Masala Chai ₹10 to Coffee ₹25)
 *
 * Features:
 * - Real-Time Tandoor Charcoal Smoke Canvas Simulation
 * - Tandoor Sizzle Soundscape Synthesizer
 * - Roll Customizer (Double Egg, Extra Cheese, Paratha/Rumali wrap, Mint Chutney)
 * - Table Reservation Floor Plan & Live Order Tracker
 * - Currency: ₹ INR throughout
 */

import {
    MENU_CATEGORIES,
    KJF_MENU_ITEMS,
    SHOWCASE_SECTIONS,
    normalizeDishCategory,
    resolveMenuItemKey,
    resolveVerifiedProtein
} from "./menuData.js?v=20261201_showcase_dof_v4";

import {
    resolveMenuImageUrl,
    renderDishActionControl,
    renderCategoryDeck,
    renderPopupDrawerMarkup,
    renderSignatureShowcaseMarkup,
    renderCustomModalContent
} from "./menuComponents.js?v=20261201_showcase_dof_v4";

const API_BASE = (typeof window !== "undefined" && window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1")
    ? "/api"
    : (window.location.port === "5173" || window.location.port === "3000" ? "http://localhost:5001/api" : "/api");

// KJF Combos Showcase Data
const KJF_COMBOS = [
    {
        num: "01",
        title: "Butter Chicken Roll & Kulhad Chai",
        desc: "Our best-selling ₹99 roll loaded with creamy makhani chicken, paired with piping hot ginger cardamom chai.",
        pairing: "Combo Price: ₹109 (Save ₹5)",
        pairingNote: "The ultimate comfort street combo loved by thousands of patrons every single day.",
        imageUrl: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80"
    },
    {
        num: "02",
        title: "Afghani Kebab 6 Pcs & Spiced Onions",
        desc: "Six succulent pieces of white butter cream marinated chicken roasted over almond wood coals.",
        pairing: "Portion: 6 Large Pcs (₹240)",
        pairingNote: "Melt-in-your-mouth richness served with chilled green mint chutney and lemon wedges.",
        imageUrl: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80"
    },
    {
        num: "03",
        title: "Mutton Seekh Kebab & Tandoori Paratha",
        desc: "Royal minced mutton skewers charcoal grilled to juicy perfection with roasted spices.",
        pairing: "Portion: ₹260",
        pairingNote: "Rich, meaty, and intensely satisfying for genuine kebab connoisseurs.",
        imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80"
    },
    {
        num: "04",
        title: "Chicken Shawarma Roll & Peri Peri Fries",
        desc: "Shredded rotisserie chicken with garlic toum wrapped in rumali, with a basket of spicy fries.",
        pairing: "Duo Feast: ₹260",
        pairingNote: "Crispy fries and creamy garlic chicken shawarma — happier vibes guaranteed!",
        imageUrl: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80"
    },
    {
        num: "05",
        title: "Kulhad Masala Chai & Steamed Momos",
        desc: "Steamed chicken momos (6 Pcs) with fiery red dip and steaming hot ginger masala tea.",
        pairing: "Evening Special: ₹100",
        pairingNote: "'Chai Garam, Chaye Bolo, Chaye Chaye!' — perfect evening companion.",
        imageUrl: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80"
    }
];

// App State
const state = {
    menuItems: [...KJF_MENU_ITEMS],
    openCategory: null,
    activeCategory: null,
    dietFilter: "all",
    searchQuery: "",
    vegOnly: false,
    sortBy: "featured",
    customModalQty: 1,
    cart: (() => {
        try {
            const parsed = JSON.parse(localStorage.getItem("kjf_cart") || "[]");
            return Array.isArray(parsed) ? parsed : [];
        } catch (_) {
            return [];
        }
    })(),
    activeComboIndex: 0,
    selectedTable: { id: "T1", name: "Window Booth 01", capacity: 2, zone: "Window View" },
    customizingItem: null,
    selectedAddons: [],
    customSpiceLevel: "Medium Spicy",

    // Tandoor Smoke Simulation
    smokeMode: "tandoor", // tandoor | embers | intense | off
    smokeModes: ["tandoor", "embers", "intense", "off"],

    // Sizzle Soundscape
    audioPlaying: false,
    audioCtx: null,

    // Real-Time Live Order Tracking
    activeTrackingOrderId: localStorage.getItem("kjf_active_order_code") || "KJF-31075CC",
    trackingPollTimer: null,
    currentOrderStatusInfo: null,

    // Customer Authentication & Portal
    customerToken: localStorage.getItem("kjf_customer_token") || null,
    customerUser: (() => {
        try {
            return JSON.parse(localStorage.getItem("kjf_customer_user") || "null");
        } catch (_) {
            return null;
        }
    })()
};

// DOM References
const elements = {
    menuGrid: document.getElementById("menuGrid"),
    categoryTabs: document.getElementById("categoryTabs"),
    kjfCategoryDeckWrap: document.getElementById("kjfCategoryDeckWrap"),
    kjfDrawerPointer: document.getElementById("kjfDrawerPointer"),
    menuPopupDrawer: document.getElementById("menuPopupDrawer"),
    kjfShowcaseRows: document.getElementById("kjfShowcaseRows"),
    kjfShowcaseTimelineWrap: document.getElementById("kjfShowcaseTimelineWrap"),
    kjfStringSvg: document.getElementById("kjfStringSvg"),
    kjfStringTrackPath: document.getElementById("kjfStringTrackPath"),
    kjfStringActivePath: document.getElementById("kjfStringActivePath"),
    kjfStringNodes: document.getElementById("kjfStringNodes"),
    menuInlineSearch: document.getElementById("menuInlineSearch"),
    clearMenuSearchBtn: document.getElementById("clearMenuSearchBtn"),
    dietFilterGroup: document.getElementById("dietFilterGroup"),
    menuFinalOrderBtn: document.getElementById("menuFinalOrderBtn"),
    vegOnlyFilter: document.getElementById("vegOnlyFilter"),
    sortSelect: document.getElementById("sortSelect"),
    filterStatus: document.getElementById("filterStatus"),
    filterSummary: document.getElementById("filterSummary"),
    clearFiltersBtn: document.getElementById("clearFiltersBtn"),

    // Smoke & Sizzle
    heroSmokeCanvas: document.getElementById("hero-3d-smoke-canvas"),
    smokeTogglePill: document.getElementById("smokeTogglePill"),
    smokeModeText: document.getElementById("smokeModeText"),
    triggerSmokeBurstBtn: document.getElementById("triggerSmokeBurstBtn"),
    soundscapeBtn: document.getElementById("soundscapeBtn"),

    // Combos
    degustationSteps: document.getElementById("degustationSteps"),
    degustationCard: document.getElementById("degustationCard"),

    // Basket Modal Dialog
    openCartBtn: document.getElementById("openCartBtn"),
    closeCartBtn: document.getElementById("closeCartBtn"),
    cartDrawer: document.getElementById("cartDrawer"),
    cartItemsContainer: document.getElementById("cartItemsContainer"),
    cartFooter: document.getElementById("cartFooter"),
    cartCount: document.getElementById("cartCount"),
    cartSubtotal: document.getElementById("cartSubtotal"),
    cartTax: document.getElementById("cartTax"),
    cartDeliveryFee: document.getElementById("cartDeliveryFee"),
    cartGrandTotal: document.getElementById("cartGrandTotal"),
    checkoutTotalBadge: document.getElementById("checkoutTotalBadge"),
    proceedCheckoutBtn: document.getElementById("proceedCheckoutBtn"),

    // Customization Modal
    customizationModalBackdrop: document.getElementById("customizationModalBackdrop"),
    customizationModal: document.getElementById("customizationModal"),

    // Checkout Modal
    checkoutModalBackdrop: document.getElementById("checkoutModalBackdrop"),
    closeCheckoutModal: document.getElementById("closeCheckoutModal"),
    checkoutForm: document.getElementById("checkoutForm"),
    modalFinalTotal: document.getElementById("modalFinalTotal"),

    // Order Confirmation & Live Tracker Modal
    orderConfirmModalBackdrop: document.getElementById("orderConfirmModalBackdrop"),
    closeOrderConfirmModal: document.getElementById("closeOrderConfirmModal"),
    confirmCloseAndShopBtn: document.getElementById("confirmCloseAndShopBtn"),
    trackInFullPageBtn: document.getElementById("trackInFullPageBtn"),

    // Search
    searchTrigger: document.getElementById("searchTrigger"),
    searchOverlay: document.getElementById("searchOverlay"),
    modalSearchInput: document.getElementById("modalSearchInput"),
    closeSearchBtn: document.getElementById("closeSearchBtn"),

    // Tracker
    orderSearchId: document.getElementById("orderSearchId"),
    trackOrderBtn: document.getElementById("trackOrderBtn"),
    displayOrderId: document.getElementById("displayOrderId"),
    displayEstTime: document.getElementById("displayEstTime"),
    displayStatusPill: document.getElementById("displayStatusPill"),

    // Backend Status & Toasts
    backendStatus: document.getElementById("backendStatus"),
    backendStatusText: document.getElementById("backendStatusText"),
    toastContainer: document.getElementById("toastContainer"),

    // Customer Auth & Portal
    customerAuthModalBackdrop: document.getElementById("customerAuthModalBackdrop"),
    closeCustomerAuthModal: document.getElementById("closeCustomerAuthModal"),
    customerIconTrigger: document.getElementById("customerIconTrigger"),
    custModalSubtitle: document.getElementById("custModalSubtitle"),
    custModalTitle: document.getElementById("custModalTitle"),
    custModalDesc: document.getElementById("custModalDesc"),
    custAuthFeedback: document.getElementById("custAuthFeedback"),
    customerAuthTabs: document.getElementById("customerAuthTabs"),
    tabCustLoginBtn: document.getElementById("tabCustLoginBtn"),
    tabCustRegisterBtn: document.getElementById("tabCustRegisterBtn"),
    customerLoginForm: document.getElementById("customerLoginForm"),
    customerRegisterForm: document.getElementById("customerRegisterForm"),
    customerProfileView: document.getElementById("customerProfileView"),
    custLoginEmail: document.getElementById("custLoginEmail"),
    custLoginPassword: document.getElementById("custLoginPassword"),
    submitCustLoginBtn: document.getElementById("submitCustLoginBtn"),
    custRegName: document.getElementById("custRegName"),
    custRegPhone: document.getElementById("custRegPhone"),
    custRegEmail: document.getElementById("custRegEmail"),
    custRegPassword: document.getElementById("custRegPassword"),
    submitCustRegBtn: document.getElementById("submitCustRegBtn"),
    custProfileName: document.getElementById("custProfileDisplayName"),
    custProfileEmail: document.getElementById("custProfileDisplayEmail"),
    custProfilePhone: document.getElementById("custProfileDisplayPhone"),
    custLogoutBtn: document.getElementById("custLogoutBtn"),
    refreshCustOrdersBtn: document.getElementById("refreshCustOrdersBtn"),
    custOrdersContainer: document.getElementById("custOrdersContainer"),
    openCustRegisterFromLogin: document.getElementById("switchToRegisterLink"),
    openCustLoginFromRegister: document.getElementById("switchToLoginLink"),
    orderCustomerName: document.getElementById("orderCustomerName"),
    orderCustomerPhone: document.getElementById("orderCustomerPhone"),
    orderCustomerEmail: document.getElementById("orderCustomerEmail")
};

let supportsDisplayTransition;
function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (!window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) {
        supportsDisplayTransition = false;
        return false;
    }
    const probe = document.createElement("div");
    probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = "none";
    supportsDisplayTransition = getComputedStyle(probe).display === "block";
    probe.remove();
    return supportsDisplayTransition;
}

function supportsTopLayerExit() {
    return Boolean(window.CSS?.supports?.("overlay", "auto") && canTransitionDisplay());
}

function openModalDialog(dialogEl) {
    if (!dialogEl) return;
    dialogEl.removeAttribute("data-closing");
    if (typeof dialogEl.showModal === "function") {
        if (!dialogEl.open) dialogEl.showModal();
    } else {
        dialogEl.setAttribute("open", "");
    }
}

async function closeModalDialog(dialogEl) {
    if (!dialogEl || (!dialogEl.open && !dialogEl.hasAttribute("open"))) return;

    if (!supportsTopLayerExit() && typeof dialogEl.getAnimations === "function") {
        dialogEl.setAttribute("data-closing", "");
        const animations = dialogEl.getAnimations({ subtree: true });
        if (animations.length > 0) {
            await Promise.race([
                Promise.allSettled(animations.map((a) => a.finished)),
                new Promise((r) => setTimeout(r, 420))
            ]);
        }
        if (!dialogEl.hasAttribute("data-closing")) return;
        dialogEl.removeAttribute("data-closing");
    }

    if (typeof dialogEl.close === "function") {
        if (dialogEl.open) dialogEl.close();
    } else {
        dialogEl.removeAttribute("open");
    }
}

function setupDialogLightDismiss(dialogEl) {
    if (!dialogEl) return;

    dialogEl.addEventListener("close", () => {
        dialogEl.removeAttribute("data-closing");
    });

    dialogEl.addEventListener("cancel", (e) => {
        if (!supportsTopLayerExit()) {
            e.preventDefault();
            closeModalDialog(dialogEl);
        }
    });

    if ("closedBy" in HTMLDialogElement.prototype) return;
    const isOutside = (e) => {
        const r = dialogEl.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialogEl.addEventListener("pointerdown", (e) => {
        pressedOutside = isOutside(e);
    });
    dialogEl.addEventListener("pointerup", (e) => {
        if (pressedOutside && isOutside(e)) {
            closeModalDialog(dialogEl);
        }
        pressedOutside = false;
    });
}

/* ==========================================================================
   1. THREE.JS / WEBGL VOLUMETRIC HERO SMOKE & DAMPED 3D DEPTH PARALLAX
   Uses GPU FBM + curl domain-warped shader rising from the charcoal grill zone
   paired with 0.05-damped 3D mouse perspective parallax on hero backdrop + smoke.
   ========================================================================== */
class HeroVolumetricSmoke3D {
    constructor(canvas) {
        this.canvas = canvas;
        if (!canvas || typeof window === "undefined") return;

        this.heroEl = document.getElementById("heroSection");
        this.grillImg = document.querySelector("#heroSection .hero-grill-img");
        this.reduceMotion = typeof window.matchMedia === "function"
            && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        this.isHeroVisible = true;
        this.rafId = null;
        this.lastTime = 0;
        this.elapsed = 0;
        this.targetMouse = { x: 0, y: 0 };
        this.curMouse = { x: 0, y: 0 };
        this.burstBoost = 0;

        this.initParallaxEvents();
        this.initVisibilityObserver();

        if (this.reduceMotion || typeof window.THREE === "undefined") {
            return;
        }

        if (!this.initThreeScene()) return;
        this.start();
    }

    initThreeScene() {
        const THREE = window.THREE;
        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({
                canvas: this.canvas,
                alpha: true,
                antialias: false,
                powerPreference: "high-performance"
            });
        } catch (_) {
            return false;
        }

        this.renderer = renderer;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setClearColor(0x000000, 0);

        this.scene = new THREE.Scene();
        const rect = this.heroEl ? this.heroEl.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
        const w = Math.max(320, rect.width || window.innerWidth);
        const h = Math.max(360, rect.height || window.innerHeight);

        this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 50);
        this.camera.position.set(0, 0, 3.2);
        renderer.setSize(w, h, false);

        const vertexShader = `
            varying vec2 vUv;
            void main() {
                vUv = uv;
                gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
        `;

        const fragmentShader = `
            precision highp float;
            varying vec2 vUv;
            uniform float uTime;
            uniform vec2 uMouse;
            uniform float uOpacity;
            uniform float uLayerSeed;
            uniform float uRiseSpeed;

            float hash21(vec2 p) {
                p = fract(p * vec2(123.34, 456.21));
                p += dot(p, p + 45.32);
                return fract(p.x * p.y);
            }

            float noise(vec2 p) {
                vec2 i = floor(p);
                vec2 f = fract(p);
                vec2 u = f * f * (3.0 - 2.0 * f);
                float a = hash21(i);
                float b = hash21(i + vec2(1.0, 0.0));
                float c = hash21(i + vec2(0.0, 1.0));
                float d = hash21(i + vec2(1.0, 1.0));
                return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
            }

            float fbm(vec2 p) {
                float val = 0.0;
                float amp = 0.5;
                mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
                for (int i = 0; i < 4; i++) {
                    val += amp * noise(p);
                    p = rot * p * 2.04 + vec2(13.1, 7.7);
                    amp *= 0.5;
                }
                return val;
            }

            void main() {
                vec2 uv = vUv;
                float t = uTime * uRiseSpeed + uLayerSeed;

                // Continuous upward thermal charcoal plume centered slightly right/lower behind kebabs
                vec2 domain = vec2(uv.x * 2.6 - uMouse.x * 0.14, uv.y * 2.1 - t);
                vec2 q = vec2(
                    fbm(domain + vec2(0.0, 0.0)),
                    fbm(domain + vec2(5.2, 1.3))
                );
                vec2 r = vec2(
                    fbm(domain + 2.3 * q + vec2(1.7, -t * 0.45)),
                    fbm(domain + 1.9 * q + vec2(8.3, t * 0.3))
                );
                float f = fbm(domain + 2.1 * r);

                // Smooth organic billows rising from grill zone while protecting left headline legibility
                float shapeDensity = smoothstep(0.30, 0.86, f * 1.12);
                float rightFocus = smoothstep(0.02, 0.50, uv.x) * smoothstep(1.0, 0.78, uv.x);
                float verticalPlume = smoothstep(0.02, 0.30, uv.y) * smoothstep(0.98, 0.16, uv.y);

                float alpha = shapeDensity * rightFocus * verticalPlume * uOpacity;
                vec3 warmEmberSmoke = vec3(0.92, 0.64, 0.34);
                vec3 coolAshSmoke = vec3(0.95, 0.93, 0.89);
                vec3 col = mix(warmEmberSmoke, coolAshSmoke, smoothstep(0.08, 0.50, uv.y));

                gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.32));
            }
        `;

        const createPlane = (zPos, seed, riseSpeed, opacity) => {
            const mat = new THREE.ShaderMaterial({
                transparent: true,
                depthWrite: false,
                blending: THREE.NormalBlending,
                uniforms: {
                    uTime: { value: 0 },
                    uMouse: { value: new THREE.Vector2(0, 0) },
                    uOpacity: { value: opacity },
                    uLayerSeed: { value: seed },
                    uRiseSpeed: { value: riseSpeed }
                },
                vertexShader,
                fragmentShader
            });
            const geom = new THREE.PlaneGeometry(1, 1);
            const mesh = new THREE.Mesh(geom, mat);
            mesh.position.z = zPos;
            this.scene.add(mesh);
            return mesh;
        };

        this.layers = [
            createPlane(-0.45, 2.4, 0.14, 0.24),
            createPlane(0.35, 9.1, 0.20, 0.20)
        ];

        this.fitPlanesToFrustum();
        return true;
    }

    fitPlanesToFrustum() {
        if (!this.renderer || !this.camera || !this.layers) return;
        const rect = this.heroEl ? this.heroEl.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
        const w = Math.max(320, rect.width || window.innerWidth);
        const h = Math.max(360, rect.height || window.innerHeight);

        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h, false);

        const vFovRad = (this.camera.fov * Math.PI) / 180;
        for (const mesh of this.layers) {
            const dist = Math.max(0.5, this.camera.position.z - mesh.position.z);
            const height = 2 * Math.tan(vFovRad * 0.5) * dist * 1.18;
            const width = height * this.camera.aspect * 1.18;
            mesh.scale.set(width, height, 1);
        }
    }

    initParallaxEvents() {
        this.onPointerMove = (e) => {
            if (this.reduceMotion || e.pointerType === "touch") return;
            const w = Math.max(1, window.innerWidth);
            const h = Math.max(1, window.innerHeight);
            this.targetMouse.x = (e.clientX / w - 0.5) * 2;
            this.targetMouse.y = (e.clientY / h - 0.5) * 2;
        };

        this.onPointerLeave = () => {
            this.targetMouse.x = 0;
            this.targetMouse.y = 0;
        };

        this.onResize = () => this.fitPlanesToFrustum();
        this.onVisibilityChange = () => {
            if (document.hidden) {
                this.stop();
            } else if (this.isHeroVisible) {
                this.start();
            }
        };

        window.addEventListener("pointermove", this.onPointerMove, { passive: true });
        document.addEventListener("mouseleave", this.onPointerLeave, { passive: true });
        window.addEventListener("resize", this.onResize, { passive: true });
        document.addEventListener("visibilitychange", this.onVisibilityChange);
    }

    initVisibilityObserver() {
        if (typeof IntersectionObserver !== "function" || !this.heroEl) return;
        this.visObserver = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    this.isHeroVisible = entry.isIntersecting;
                    if (this.isHeroVisible) {
                        this.start();
                    } else {
                        this.stop();
                    }
                }
            },
            { threshold: 0.01 }
        );
        this.visObserver.observe(this.heroEl);
    }

    syncScroll() {}

    burst() {
        this.burstBoost = Math.min(1.0, this.burstBoost + 0.55);
        if (this.isHeroVisible) this.start();
    }

    start() {
        if (this.reduceMotion || this.rafId !== null || document.hidden || !this.isHeroVisible) return;
        this.lastTime = typeof performance !== "undefined" ? performance.now() : Date.now();
        this.rafId = requestAnimationFrame((now) => this.loop(now));
    }

    stop() {
        if (this.rafId !== null) {
            cancelAnimationFrame(this.rafId);
            this.rafId = null;
        }
    }

    loop(now) {
        this.rafId = null;
        if (this.reduceMotion || document.hidden || !this.isHeroVisible) return;

        if (state.smokeMode === "off") {
            if (this.canvas) this.canvas.style.opacity = "0";
            return;
        }
        if (this.canvas) this.canvas.style.opacity = "1";

        const dt = Math.min((now - (this.lastTime || now)) / 1000, 0.05) || 0.016;
        this.lastTime = now;
        this.elapsed += dt;
        this.burstBoost *= 0.94;

        // Buttery 0.05 exponential damping for 3D model / perspective parallax
        this.curMouse.x += (this.targetMouse.x - this.curMouse.x) * 0.05;
        this.curMouse.y += (this.targetMouse.y - this.curMouse.y) * 0.05;

        if (this.grillImg) {
            const px = (-this.curMouse.x * 20).toFixed(2);
            const py = (-this.curMouse.y * 12).toFixed(2);
            this.grillImg.style.transform = `translate3d(${px}px, ${py}px, 0) scale(1.07)`;
        }

        if (this.renderer && this.scene && this.camera && this.layers) {
            this.camera.position.x = this.curMouse.x * 0.24;
            this.camera.position.y = -this.curMouse.y * 0.14;
            this.camera.lookAt(0, 0, 0);

            const modeScale = state.smokeMode === "intense" ? 1.35 : state.smokeMode === "embers" ? 0.85 : 1.0;
            for (let i = 0; i < this.layers.length; i++) {
                const u = this.layers[i].material.uniforms;
                u.uTime.value = this.elapsed;
                u.uMouse.value.set(this.curMouse.x, this.curMouse.y);
                u.uOpacity.value = (i === 0 ? 0.30 : 0.24) * modeScale + this.burstBoost * 0.09;
            }
            this.renderer.render(this.scene, this.camera);
        }

        this.rafId = requestAnimationFrame((t) => this.loop(t));
    }
}

class KJFEmberSparkBurst {
    constructor(canvas) {
        this.canvas = canvas;
        if (!canvas) return;
        this.ctx = canvas.getContext("2d", { alpha: true });
        this.sparks = [];
        this.rafId = null;
        this.width = 0;
        this.height = 0;
        this.palette = ["#FFF3C4", "#FBB02E", "#F59E0B", "#EA580C"];
        this.resize();
        window.addEventListener("resize", () => this.resize(), { passive: true });
    }

    resize() {
        if (!this.canvas) return;
        this.width = this.canvas.width = window.innerWidth;
        this.height = this.canvas.height = window.innerHeight;
    }

    trigger(clientX, clientY) {
        if (!this.canvas || !this.ctx) return;
        const reduceMotion = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduceMotion) return;

        // Localized tight amber/yellow particle burst (18-22 particles spreading inside ~70px radius)
        const count = 20;
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 2.8 + 0.9;
            const isStreak = Math.random() < 0.45;
            this.sparks.push({
                x: clientX + (Math.random() - 0.5) * 14,
                y: clientY + (Math.random() - 0.5) * 10,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 1.15,
                radius: Math.random() * 2.1 + 1.1,
                life: 1.0,
                decay: Math.random() * 0.022 + 0.026,
                isStreak,
                color: this.palette[Math.floor(Math.random() * this.palette.length)]
            });
        }

        if (this.sparks.length > 90) {
            this.sparks.splice(0, this.sparks.length - 90);
        }

        if (this.rafId === null) {
            this.rafId = requestAnimationFrame(() => this.loop());
        }
    }

    loop() {
        this.rafId = null;
        if (!this.ctx) return;
        this.ctx.clearRect(0, 0, this.width, this.height);

        if (this.sparks.length === 0) return;

        this.ctx.save();
        this.ctx.globalCompositeOperation = "lighter";

        for (let i = this.sparks.length - 1; i >= 0; i--) {
            const s = this.sparks[i];
            s.x += s.vx;
            s.y += s.vy;
            s.vx *= 0.94;
            s.vy = s.vy * 0.94 - 0.045;
            s.life -= s.decay;

            if (s.life <= 0) {
                this.sparks.splice(i, 1);
                continue;
            }

            this.ctx.globalAlpha = Math.max(0, Math.min(1, s.life));
            this.ctx.fillStyle = s.color;
            this.ctx.strokeStyle = s.color;

            if (s.isStreak) {
                this.ctx.lineWidth = s.radius * 0.95;
                this.ctx.lineCap = "round";
                this.ctx.beginPath();
                this.ctx.moveTo(s.x, s.y);
                this.ctx.lineTo(s.x - s.vx * 2.6, s.y - s.vy * 2.6);
                this.ctx.stroke();
            } else {
                this.ctx.beginPath();
                this.ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
                this.ctx.fill();
            }
        }

        this.ctx.restore();

        if (this.sparks.length > 0) {
            this.rafId = requestAnimationFrame(() => this.loop());
        }
    }
}

let emberSparks = null;

function triggerButtonEmberSparks(e, targetEl) {
    if (!emberSparks) return;
    let x = e?.clientX;
    let y = e?.clientY;
    if ((!x && !y) || (x === 0 && y === 0)) {
        const rect = targetEl?.getBoundingClientRect?.();
        if (!rect) return;
        x = rect.left + rect.width / 2;
        y = rect.top + rect.height / 2;
    }
    emberSparks.trigger(x, y);
}

let tandoorSmoke = null;

/* ==========================================================================
   2. TAWA SIZZLE SOUNDSCAPE SYNTHESIZER
   ========================================================================== */
function toggleSoundscape() {
    if (state.audioPlaying) {
        if (state.audioCtx) {
            state.audioCtx.close();
            state.audioCtx = null;
        }
        state.audioPlaying = false;
        elements.soundscapeBtn.classList.remove("playing");
        showToast("Tawa sizzle sound muted");
        return;
    }

    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        state.audioCtx = new AudioCtx();
        const ctx = state.audioCtx;

        const bufferSize = ctx.sampleRate * 2;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < bufferSize; i++) {
            const white = Math.random() * 2 - 1;
            b0 = 0.99886 * b0 + white * 0.0555179;
            b1 = 0.99332 * b1 + white * 0.0750759;
            b2 = 0.96900 * b2 + white * 0.1538520;
            const pink = b0 + b1 + b2 + white * 0.5362;
            output[i] = pink * 0.045;
        }

        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 850;
        filter.Q.value = 1.2;

        const gainNode = ctx.createGain();
        gainNode.gain.setValueAtTime(0.35, ctx.currentTime);

        whiteNoise.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(ctx.destination);
        whiteNoise.start();

        state.audioPlaying = true;
        elements.soundscapeBtn.classList.add("playing");
        showToast("Now playing: Hot Tawa Sizzle & Tandoor Atmosphere 🔥");
    } catch (e) {
        console.error("Audio initialization error:", e);
    }
}

/* ==========================================================================
   3. KJF COMBOS CONTROLLER
   ========================================================================== */
function renderCombo(index, direction = 1) {
    const combo = KJF_COMBOS[index];
    const prevIndex = state.activeComboIndex;
    const resolvedDir = direction !== undefined ? direction : (index >= prevIndex ? 1 : -1);
    state.activeComboIndex = index;

    document.querySelectorAll(".deg-step-btn").forEach((btn, idx) => {
        btn.classList.toggle("active", idx === index);
    });

    const card = elements.degustationCard;
    card.classList.remove("combo-slide-next", "combo-slide-prev");

    card.innerHTML = `
        <div class="deg-card-img-wrap">
            <img src="${combo.imageUrl}" alt="${combo.title}" class="deg-card-img" width="800" height="500" loading="lazy" decoding="async">
        </div>
        <div class="deg-card-content">
            <div>
                <span class="deg-course-tag">Combo ${combo.num} &bull; House Special</span>
                <h3 class="deg-course-title">${combo.title}</h3>
                <p class="deg-course-desc">${combo.desc}</p>
                <div class="deg-wine-pairing">
                    <strong>🔥 ${combo.pairing}</strong>
                    <p>${combo.pairingNote}</p>
                </div>
            </div>
            <div style="display: flex; gap: 1rem; align-items: center; justify-content: space-between;">
                <button class="btn btn-outline btn-sm" onclick="window.stepCombo(-1)" ${index === 0 ? 'disabled style="opacity:0.4;"' : ''}>&larr; Prev Combo</button>
                <button class="btn btn-primary btn-sm" onclick="window.stepCombo(1)" ${index === KJF_COMBOS.length - 1 ? 'disabled style="opacity:0.4;"' : ''}>Next Combo &rarr;</button>
            </div>
        </div>
    `;

    void card.offsetWidth;
    card.classList.add(resolvedDir < 0 ? "combo-slide-prev" : "combo-slide-next");
}

window.stepCombo = function (delta) {
    let next = state.activeComboIndex + delta;
    if (next >= 0 && next < KJF_COMBOS.length) {
        renderCombo(next, delta);
    }
};

/* ==========================================================================
   4. MENU & DISH CARDS
   ========================================================================== */
function resolveSafeImageUrl(url, categoryName = "KJF Special Rolls") {
    return resolveMenuImageUrl(url, categoryName);
}

function computeCategoryCounts(items) {
    const counts = {};
    for (const cat of MENU_CATEGORIES) {
        counts[cat.categoryName] = 0;
    }
    for (const item of items) {
        const catName = normalizeDishCategory(item.categoryName, item.name, item.id);
        counts[catName] = (counts[catName] || 0) + 1;
    }
    return counts;
}

function syncDrawerPointer() {
    const pointer = elements.kjfDrawerPointer;
    const wrap = elements.kjfCategoryDeckWrap;
    if (!pointer || !wrap) return;

    const activeCard = elements.categoryTabs?.querySelector(".kjf-cat-card.active");
    const drawerOpen = Boolean(
        elements.menuPopupDrawer &&
        !elements.menuPopupDrawer.hidden &&
        !elements.menuPopupDrawer.classList.contains("is-collapsed")
    );

    if (!activeCard || !drawerOpen) {
        pointer.hidden = true;
        return;
    }

    const wrapRect = wrap.getBoundingClientRect();
    const cardRect = activeCard.getBoundingClientRect();
    const centerX = Math.round(cardRect.left + cardRect.width * 0.5 - wrapRect.left);
    const clampedX = Math.max(24, Math.min(wrapRect.width - 24, centerX));

    pointer.style.setProperty("--pointer-x", `${clampedX}px`);
    pointer.hidden = false;
}

function scheduleShowcaseScrollRefresh() {
    if (typeof window.kjfRefreshShowcase === "function") {
        setTimeout(() => window.kjfRefreshShowcase(), 360);
    }
}

function setPopupDrawerOpen(shouldOpen, scrollIntoView = false) {
    const drawer = elements.menuPopupDrawer;
    if (!drawer) return;

    if (shouldOpen) {
        drawer.hidden = false;
        void drawer.offsetHeight;
        drawer.classList.remove("is-collapsed");
        drawer.setAttribute("aria-hidden", "false");
        syncDrawerPointer();
        scheduleShowcaseScrollRefresh();

        if (scrollIntoView && elements.kjfCategoryDeckWrap) {
            const headerOffset = window.innerWidth > 960 ? 78 : 114;
            const rawY = elements.kjfCategoryDeckWrap.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - headerOffset;
            const targetY = Math.max(0, Math.round(rawY));
            const reduceMotion = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
            window.scrollTo({ top: targetY, behavior: reduceMotion ? "instant" : "smooth" });
        }
    } else {
        drawer.classList.add("is-collapsed");
        drawer.setAttribute("aria-hidden", "true");
        if (elements.kjfDrawerPointer) elements.kjfDrawerPointer.hidden = true;

        const finishHide = () => {
            if (drawer.classList.contains("is-collapsed")) {
                drawer.hidden = true;
                scheduleShowcaseScrollRefresh();
            }
        };

        const animations = typeof drawer.getAnimations === "function"
            ? drawer.getAnimations().filter((a) => a instanceof CSSTransition)
            : [];
        if (animations.length > 0) {
            Promise.allSettled(animations.map((a) => a.finished)).then(finishHide);
        } else {
            finishHide();
        }
    }
}

function renderCategoryNavBars() {
    const counts = computeCategoryCounts(state.menuItems);
    if (elements.categoryTabs) {
        elements.categoryTabs.innerHTML = renderCategoryDeck(MENU_CATEGORIES, counts, state.openCategory);
    }
    requestAnimationFrame(syncDrawerPointer);
}

window.closeMenuPopupDrawer = function () {
    state.openCategory = null;
    state.activeCategory = null;
    renderCategoryNavBars();
    setPopupDrawerOpen(false);
};

function scrollToMenuCategory(targetId, categoryName = "all") {
    state.openCategory = categoryName;
    state.activeCategory = categoryName;
    renderMenu({ scrollToDrawer: true });
}

function renderMenu(options = {}) {
    let items = [...state.menuItems];
    const query = state.searchQuery.trim().toLowerCase();

    if (query) {
        items = items.filter((item) =>
            (item.name || "").toLowerCase().includes(query) ||
            (item.description || "").toLowerCase().includes(query) ||
            (item.categoryName || "").toLowerCase().includes(query) ||
            (item.subsection || "").toLowerCase().includes(query)
        );
    }

    const activeDiet = state.vegOnly ? "veg" : (state.dietFilter || "all");
    if (activeDiet !== "all") {
        items = items.filter((item) => resolveVerifiedProtein(item) === activeDiet);
    }

    if (state.sortBy === "price-low") {
        items.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (state.sortBy === "price-high") {
        items.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (state.sortBy === "name") {
        items.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    }

    const isSearchOrDietFiltered = Boolean(query) || activeDiet !== "all";
    const isSortedOnly = state.sortBy !== "featured";

    if (elements.filterStatus) {
        if (isSearchOrDietFiltered) {
            elements.filterStatus.style.display = "flex";
            const parts = [];
            if (activeDiet !== "all") {
                const labelMap = { chicken: "Chicken", mutton: "Mutton", veg: "Vegetarian" };
                parts.push(labelMap[activeDiet] || activeDiet);
            }
            if (query) parts.push(`Search: "${state.searchQuery.trim()}"`);
            const scopedCount = state.openCategory && state.openCategory !== "all"
                ? items.filter((i) => i.categoryName === state.openCategory).length
                : items.length;
            parts.push(`${scopedCount} ${scopedCount === 1 ? "dish" : "dishes"}`);
            if (elements.filterSummary) {
                elements.filterSummary.textContent = parts.join(" • ");
            }
        } else {
            elements.filterStatus.style.display = "none";
        }
    }

    renderCategoryNavBars();

    const shouldShowDrawer = Boolean(state.openCategory) || isSearchOrDietFiltered;
    if (!shouldShowDrawer) {
        setPopupDrawerOpen(false);
        return;
    }

    const effectiveCategory = state.openCategory || "all";
    const drawerItems = effectiveCategory !== "all"
        ? items.filter((item) => item.categoryName === effectiveCategory)
        : items;

    if (elements.menuGrid) {
        elements.menuGrid.innerHTML = renderPopupDrawerMarkup(
            MENU_CATEGORIES,
            effectiveCategory,
            drawerItems,
            getDishCartQty,
            isSearchOrDietFiltered || isSortedOnly
        );
    }

    setPopupDrawerOpen(true, Boolean(options.scrollToDrawer));
}

/* ==========================================================================
   6. BESPOKE ROLL CUSTOMIZATION STUDIO (REFERENCE 3 ROUNDED SPLIT MODAL)
   ========================================================================== */
function updateCustomModalPriceDisplay() {
    const dish = state.customizingItem;
    if (!dish) return;
    const addTotal = state.selectedAddons.reduce((s, a) => s + a.price, 0);
    const qty = Math.max(1, Number(state.customModalQty || 1));
    const unitPrice = Number(dish.price) + addTotal;
    const priceEl = document.getElementById("customDishPricePreview");
    const qtyEl = document.getElementById("customModalQtyValue");
    if (qtyEl) qtyEl.textContent = String(qty);
    if (priceEl) priceEl.textContent = `₹${unitPrice * qty}`;
}

window.openCustomizationStudio = function (itemId) {
    const dish = state.menuItems.find((i) => i.id === itemId);
    if (!dish) return;
    if (dish.isAvailable === false) {
        showToast(`"${dish.name}" is currently out of stock.`, "error");
        return;
    }

    state.customizingItem = dish;
    state.selectedAddons = [];
    state.customModalQty = 1;
    state.customSpiceLevel = dish.categoryName === "Tea & Coffee"
        ? "Classic House Brew"
        : "Medium Spicy (KJF Recommended)";

    const addons = [
        { id: "egg", name: "Add Double Egg on Paratha", price: 20 },
        { id: "cheese", name: "Add Melted Cheddar Cheese", price: 25 },
        { id: "wrap", name: "Upgrade to Soft Rumali Roti", price: 10 },
        { id: "chutney", name: "Extra Spiced Mint Chutney & Onions", price: 10 },
        { id: "chai", name: "Pair with Kulhad Masala Chai", price: 10 }
    ];

    elements.customizationModal.innerHTML = renderCustomModalContent(dish, addons, {
        qty: state.customModalQty
    });

    openModalDialog(elements.customizationModalBackdrop);
};

window.closeCustomizationStudio = function () {
    closeModalDialog(elements.customizationModalBackdrop);
    state.customizingItem = null;
    state.customModalQty = 1;
};

window.selectSpiceLevel = function (btn, level) {
    document.querySelectorAll(".spice-choice-btn").forEach((b) => {
        b.classList.remove("active");
    });
    btn.classList.add("active");
    state.customSpiceLevel = level;
};

window.adjustCustomModalQty = function (delta) {
    const nextQty = Math.min(20, Math.max(1, (state.customModalQty || 1) + delta));
    state.customModalQty = nextQty;
    updateCustomModalPriceDisplay();
};

window.toggleAddon = function (card, addonId, price, name) {
    const cb = card.querySelector("input[type=checkbox]");
    const isChecked = cb ? !cb.checked : !card.classList.contains("selected");
    if (cb) cb.checked = isChecked;
    card.classList.toggle("selected", isChecked);
    card.setAttribute("aria-pressed", String(isChecked));

    if (isChecked) {
        if (!state.selectedAddons.some((a) => a.id === addonId)) {
            state.selectedAddons.push({ id: addonId, name, price });
        }
    } else {
        state.selectedAddons = state.selectedAddons.filter((a) => a.id !== addonId);
    }

    updateCustomModalPriceDisplay();
};

window.addCustomizedItemToCart = function () {
    const dish = state.customizingItem;
    if (!dish) return;

    const qtyToAdd = Math.max(1, Number(state.customModalQty || 1));
    const addTotal = state.selectedAddons.reduce((s, a) => s + a.price, 0);
    const unitPrice = Number(dish.price) + addTotal;
    const customNotes = state.selectedAddons.length > 0
        ? `[${state.customSpiceLevel}] + ${state.selectedAddons.map((a) => a.name.split(" ")[1] || a.name).join(", ")}`
        : `[${state.customSpiceLevel}]`;

    state.cart.push({
        id: `${dish.id}-${Date.now()}`,
        baseDishId: dish.id,
        dbId: dish.dbId || null,
        name: dish.name,
        price: unitPrice,
        imageUrl: dish.imageUrl,
        categoryName: dish.categoryName,
        addons: state.selectedAddons.map((a) => a.id),
        customNotes,
        quantity: qtyToAdd
    });

    saveCart();
    updateCartUI();
    syncDishCardActionSlots(dish.id);
    window.closeCustomizationStudio();
    showToast(`Added ${qtyToAdd}× "${dish.name}" to your basket!`);

    elements.cartCount?.classList.add("bump");
    setTimeout(() => elements.cartCount?.classList.remove("bump"), 300);
};

/* ==========================================================================
   7. CART LOGIC & INLINE DISH QUANTITY STEPPERS
   ========================================================================== */
function getDishCartQty(dishId) {
    return state.cart.reduce((total, item) => {
        if (item.id === dishId || item.baseDishId === dishId || String(item.id).startsWith(`${dishId}-`)) {
            return total + (item.quantity || 0);
        }
        return total;
    }, 0);
}

function renderDishActionMarkup(dishId, dishName = "dish") {
    const qty = getDishCartQty(dishId);
    const dish = state.menuItems.find((i) => i.id === dishId);
    return renderDishActionControl(dishId, dishName, qty, dish ? dish.isAvailable !== false : true);
}

function syncDishCardActionSlots(changedDishId = null) {
    document.querySelectorAll(".dish-action-slot[data-dish-id]").forEach(slot => {
        const dishId = slot.dataset.dishId;
        const dishName = slot.dataset.dishName || "dish";
        const newQty = getDishCartQty(dishId);
        const countEl = slot.querySelector(".dish-qty-count");

        if (newQty > 0 && countEl) {
            if (countEl.textContent !== String(newQty)) {
                countEl.textContent = String(newQty);
                countEl.classList.remove("bump");
                void countEl.offsetWidth;
                countEl.classList.add("bump");
                setTimeout(() => countEl.classList.remove("bump"), 220);
            }
            return;
        }

        if (newQty === 0 && !countEl && slot.querySelector(".dish-add-btn")) {
            return;
        }

        const activeEl = document.activeElement;
        const wasFocused = activeEl && slot.contains(activeEl);
        slot.innerHTML = renderDishActionMarkup(dishId, dishName);

        if (wasFocused) {
            const target = newQty > 0 ? slot.querySelector(".dish-qty-inc") : slot.querySelector(".dish-add-btn");
            target?.focus({ preventScroll: true });
        }

        if (changedDishId === dishId && newQty > 0) {
            const newCount = slot.querySelector(".dish-qty-count");
            if (newCount) {
                newCount.classList.add("bump");
                setTimeout(() => newCount.classList.remove("bump"), 220);
            }
        }
    });
}

window.adjustDishQtyFromCard = function (dishId, delta) {
    if (delta > 0) {
        window.quickAddToCart(dishId);
        return;
    }

    let targetIdx = state.cart.findIndex(i => i.id === dishId && !i.customNotes);
    if (targetIdx === -1) {
        for (let i = state.cart.length - 1; i >= 0; i--) {
            const item = state.cart[i];
            if (item.baseDishId === dishId || String(item.id).startsWith(`${dishId}-`)) {
                targetIdx = i;
                break;
            }
        }
    }
    if (targetIdx === -1) return;

    state.cart[targetIdx].quantity -= 1;
    if (state.cart[targetIdx].quantity <= 0) {
        state.cart.splice(targetIdx, 1);
    }

    saveCart();
    updateCartUI(dishId);
};

window.quickAddToCart = function (itemId) {
    const dish = state.menuItems.find(i => i.id === itemId);
    if (!dish) return;
    if (dish.isAvailable === false) {
        showToast(`"${dish.name}" is currently out of stock.`, "error");
        return;
    }

    let updatedQty = 1;
    const existingIndex = state.cart.findIndex(i => i.id === itemId && !i.customNotes);
    if (existingIndex > -1) {
        state.cart[existingIndex].quantity += 1;
        updatedQty = state.cart[existingIndex].quantity;
    } else {
        state.cart.push({
            id: dish.id,
            dbId: dish.dbId || null,
            name: dish.name,
            price: dish.price,
            imageUrl: dish.imageUrl,
            categoryName: dish.categoryName,
            addons: [],
            customNotes: "",
            quantity: 1
        });
    }

    saveCart();
    updateCartUI(itemId);
    const totalDishQty = getDishCartQty(itemId);
    showToast(
        totalDishQty > 1
            ? `${dish.name} (×${totalDishQty}) in basket`
            : `Added "${dish.name}" (₹${dish.price}) to basket!`
    );

    elements.cartCount.classList.add("bump");
    setTimeout(() => elements.cartCount.classList.remove("bump"), 300);
};

window.changeCartQty = function (itemId, delta) {
    const itemIndex = state.cart.findIndex(i => i.id === itemId);
    if (itemIndex === -1) return;

    const dishId = state.cart[itemIndex].baseDishId || state.cart[itemIndex].id;
    state.cart[itemIndex].quantity += delta;
    if (state.cart[itemIndex].quantity <= 0) {
        state.cart.splice(itemIndex, 1);
        showToast("Item removed from basket");
    }

    saveCart();
    updateCartUI(dishId);
};

window.removeFromCart = function (itemId) {
    state.cart = state.cart.filter(i => i.id !== itemId);
    saveCart();
    updateCartUI();
    showToast("Item removed from basket");
};

function saveCart() {
    localStorage.setItem("kjf_cart", JSON.stringify(state.cart));
}

function updateCartUI(changedDishId = null) {
    const totalItems = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    elements.cartCount.textContent = totalItems;
    syncDishCardActionSlots(changedDishId);

    if (state.cart.length === 0) {
        elements.cartItemsContainer.innerHTML = `
            <div class="empty-cart-state">
                <span class="empty-cart-icon">🌯</span>
                <h4>Your KJF basket is empty</h4>
                <p>Taste the magic! Add hot butter chicken rolls, kebabs, momos, or chai.</p>
                <button type="button" class="btn btn-outline" onclick="Promise.resolve(window.closeCart()).then(() => window.navigateToSection('#menu'));">Explore Rolls</button>
            </div>
        `;
        elements.cartFooter.style.display = "none";
        return;
    }

    elements.cartFooter.style.display = "block";
    elements.cartItemsContainer.innerHTML = state.cart.map(item => `
        <div class="cart-item-row">
            <img src="${resolveSafeImageUrl(item.imageUrl)}" alt="${item.name}" width="56" height="56" loading="lazy" decoding="async" class="cart-item-thumb" onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=400&q=80';">
            <div class="cart-item-details">
                <h5 class="cart-item-title">${item.name}</h5>
                ${item.customNotes ? `<div class="cart-item-custom-tags">${item.customNotes}</div>` : ''}
                <div class="cart-item-controls-wrap">
                    <div class="cart-qty-controls">
                        <button type="button" class="qty-btn" onclick="window.changeCartQty('${item.id}', -1)" aria-label="Decrease ${item.name} quantity">&minus;</button>
                        <span class="qty-num">&times;${item.quantity}</span>
                        <button type="button" class="qty-btn" onclick="window.changeCartQty('${item.id}', 1)" aria-label="Increase ${item.name} quantity">&plus;</button>
                    </div>
                </div>
            </div>
            <div class="cart-item-actions-right">
                <span class="cart-item-price">₹${item.price * item.quantity}</span>
                <button type="button" class="cart-item-remove-btn" onclick="window.removeFromCart('${item.id}')" title="Remove item" aria-label="Remove ${item.name}">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
                        <path d="M10 11v6"></path>
                        <path d="M14 11v6"></path>
                        <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
                    </svg>
                </button>
            </div>
        </div>
    `).join("");

    const subtotal = state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = Math.round(subtotal * 0.05);
    const deliveryFee = subtotal >= 299 || subtotal === 0 ? 0 : 35;
    const grandTotal = subtotal + tax + deliveryFee;

    elements.cartSubtotal.textContent = `₹${subtotal}`;
    elements.cartTax.textContent = `₹${tax}`;
    elements.cartDeliveryFee.textContent = deliveryFee === 0 ? "FREE" : `₹${deliveryFee}`;
    elements.cartGrandTotal.textContent = `₹${grandTotal}`;
    elements.checkoutTotalBadge.textContent = `₹${grandTotal}`;
    elements.modalFinalTotal.textContent = `₹${grandTotal}`;
}

window.openCart = function () {
    openModalDialog(elements.cartDrawer);
};

window.closeCart = function () {
    return closeModalDialog(elements.cartDrawer);
};

/* ==========================================================================
   8. REAL-TIME LIVE ORDER TRACKER
   Seamless connection between Admin status changes and Customer tracker.
   ========================================================================== */

function resolveOrderStatusInfo(statusString) {
    const raw = String(statusString || "").trim();
    const s = raw.toLowerCase();

    if (s.includes("cancel")) {
        return {
            index: -1,
            label: "Cancelled",
            time: "Cancelled",
            pillClass: "status-cancelled",
            isCancelled: true
        };
    }
    // Check "out for delivery" FIRST so "delivery" does not falsely match "delivered"
    if (s.includes("out") || s.includes("dispatch") || s === "ready" || s.includes("way") || s.includes("on_the_way")) {
        return {
            index: 3,
            label: "Out for Delivery",
            time: "10 min",
            pillClass: "status-ready",
            isCancelled: false
        };
    }
    if (s === "delivered" || s === "completed" || s === "done" || (s.includes("deliver") && !s.includes("out"))) {
        return {
            index: 4,
            label: "Delivered",
            time: "Delivered",
            pillClass: "status-completed",
            isCancelled: false
        };
    }
    if (s.includes("prepar") || s.includes("cook") || s.includes("sizzl")) {
        return {
            index: 2,
            label: "Sizzling on Tawa",
            time: "15 min",
            pillClass: "status-preparing",
            isCancelled: false
        };
    }
    if (s.includes("confirm") || s.includes("roll")) {
        return {
            index: 1,
            label: "Parathas Rolling",
            time: "20 min",
            pillClass: "status-confirmed",
            isCancelled: false
        };
    }

    return {
        index: 0,
        label: "Order Accepted",
        time: "25 min",
        pillClass: "status-pending",
        isCancelled: false
    };
}

function updateTrackerUI(statusInfo) {
    if (!statusInfo) return;
    state.currentOrderStatusInfo = statusInfo;

    if (elements.displayStatusPill) {
        elements.displayStatusPill.textContent = statusInfo.label;
        elements.displayStatusPill.className = `status-pill ${statusInfo.pillClass}`;
    }
    if (elements.displayEstTime) {
        elements.displayEstTime.textContent = statusInfo.time;
    }

    const nodes = document.querySelectorAll("#trackerDisplay .timeline-stepper .step-node");
    const connectors = document.querySelectorAll("#trackerDisplay .timeline-stepper .step-connector");

    if (statusInfo.isCancelled) {
        nodes.forEach(node => node.classList.remove("completed", "in-progress", "active"));
        connectors.forEach(conn => conn.classList.remove("active"));
        return;
    }

    nodes.forEach((node, idx) => {
        node.classList.remove("completed", "in-progress", "active");
        if (idx < statusInfo.index) {
            node.classList.add("active", "completed");
        } else if (idx === statusInfo.index) {
            if (statusInfo.index === 4) {
                node.classList.add("active", "completed");
            } else {
                node.classList.add("active", "in-progress");
            }
        }
    });

    connectors.forEach((conn, idx) => {
        conn.classList.toggle("active", idx < statusInfo.index);
    });
}

async function fetchLiveOrderStatus(orderId, silent = false) {
    const val = (orderId || elements.orderSearchId?.value || "").trim();
    if (!val) return;

    try {
        const res = await fetch(`${API_BASE}/orders/track/${encodeURIComponent(val)}`);
        const data = await res.json();

        if (!res.ok) {
            if (!silent) showToast(data.message || `No live order found for ${val}`, "error");
            return;
        }

        const order = data.order || data;
        const resolvedCode = order.orderCode || order.orderNumber || val.toUpperCase();

        if (elements.displayOrderId) elements.displayOrderId.textContent = resolvedCode;
        if (elements.orderSearchId) elements.orderSearchId.value = resolvedCode;

        state.activeTrackingOrderId = resolvedCode;
        localStorage.setItem("kjf_active_order_code", resolvedCode);

        const statusInfo = resolveOrderStatusInfo(order.status);
        updateTrackerUI(statusInfo);

        if (!silent) {
            showToast(`Live status for ${resolvedCode}: "${statusInfo.label}"`, "info");
        }
    } catch (err) {
        if (!silent) showToast("Could not check live status. Please check connection.", "error");
    }
}

function startLiveTrackerPolling(orderId) {
    if (state.trackingPollTimer) clearInterval(state.trackingPollTimer);
    const id = (orderId || state.activeTrackingOrderId || "").trim();
    if (!id) return;

    // Automatically poll every 5 seconds so Admin status updates sync in real time!
    state.trackingPollTimer = setInterval(() => {
        fetchLiveOrderStatus(id, true);
    }, 5000);
}

/* ==========================================================================
   9. BACKEND SYNC & EVENT LISTENERS
   ========================================================================== */
async function checkBackendHealth() {
    try {
        const res = await fetch(`${API_BASE}/health`, { method: "GET" });
        if (res.ok) {
            const data = await res.json();
            const isLive = data.database === "connected" || data.db === "connected";
            if (isLive) {
                await syncMenuWithBackend();
            }
        }
    } catch (_) {
        // Live sync unavailable; fall back cleanly to static catalog
    }
}

const LEGACY_PLACEHOLDER_PHOTO_IDS = [
    "photo-1567188040759",
    "photo-1626700051175",
    "photo-1544025162",
    "photo-1626777552726",
    "photo-1601050690597",
    "photo-1576107232684",
    "photo-1576092768241"
];

function isLegacyPlaceholderPhoto(url = "") {
    if (!url || typeof url !== "string") return true;
    return LEGACY_PLACEHOLDER_PHOTO_IDS.some((id) => url.includes(id));
}

async function syncMenuWithBackend() {
    try {
        const res = await fetch(`${API_BASE}/menu`);
        if (!res.ok) return;
        const data = await res.json();
        if (!data.success || !Array.isArray(data.items) || data.items.length === 0) return;

        const dbByName = new Map();
        for (const dbItem of data.items) {
            const rawKey = (dbItem.name || "").trim().toLowerCase();
            if (rawKey) dbByName.set(rawKey, dbItem);
            const aliasKey = resolveMenuItemKey(dbItem.name);
            if (aliasKey && !dbByName.has(aliasKey)) dbByName.set(aliasKey, dbItem);
        }

        const matchedNames = new Set();
        const synced = [];

        for (const localItem of KJF_MENU_ITEMS) {
            const exactKey = localItem.name.trim().toLowerCase();
            const aliasKey = resolveMenuItemKey(localItem.name);
            const dbMatch = dbByName.get(exactKey) || dbByName.get(aliasKey);

            if (dbMatch) {
                matchedNames.add((dbMatch.name || "").trim().toLowerCase());
                matchedNames.add(resolveMenuItemKey(dbMatch.name));
                const resolvedImg = dbMatch.imageUrl && !isLegacyPlaceholderPhoto(dbMatch.imageUrl)
                    ? dbMatch.imageUrl
                    : localItem.imageUrl;

                synced.push({
                    ...localItem,
                    id: dbMatch.id || dbMatch._id || localItem.id,
                    dbId: dbMatch._id,
                    price: dbMatch.price,
                    priceConfirmed: typeof dbMatch.priceConfirmed === "boolean"
                        ? dbMatch.priceConfirmed
                        : localItem.priceConfirmed,
                    isAvailable: dbMatch.isAvailable !== false,
                    description: dbMatch.description || localItem.description,
                    imageUrl: resolvedImg
                });
            } else {
                synced.push({ ...localItem });
            }
        }

        const allowedCategories = new Set(MENU_CATEGORIES.map((c) => c.categoryName));
        for (const dbItem of data.items) {
            const rawKey = (dbItem.name || "").trim().toLowerCase();
            const aliasKey = resolveMenuItemKey(dbItem.name);
            if (!matchedNames.has(rawKey) && !matchedNames.has(aliasKey)) {
                const rawCat = dbItem.categoryName || (dbItem.category && dbItem.category.name) || "KJF Special Rolls";
                const normalizedCat = normalizeDishCategory(rawCat, dbItem.name, dbItem.id);
                if (!allowedCategories.has(normalizedCat)) continue;
                synced.push({
                    id: dbItem.id || dbItem._id,
                    dbId: dbItem._id,
                    name: dbItem.name,
                    categoryName: normalizedCat,
                    subsection: dbItem.subsection || (normalizedCat === "KJF Special Rolls" ? "Regular Rolls" : ""),
                    proteinType: dbItem.proteinType || (dbItem.isVegetarian ? "veg" : undefined),
                    price: dbItem.price,
                    priceConfirmed: dbItem.priceConfirmed !== false,
                    description: dbItem.description,
                    imageUrl: dbItem.imageUrl,
                    isVegetarian: Boolean(dbItem.isVegetarian),
                    isChefSpecial: Boolean(dbItem.isChefSpecial),
                    isAvailable: dbItem.isAvailable !== false,
                    calories: dbItem.calories || "Hot & Fresh",
                    spiceLevel: dbItem.spiceLevel || "Classic Spiced",
                    pairing: dbItem.pairing || "Masala Tea (Milk)"
                });
            }
        }

        if (synced.length > 0) {
            state.menuItems = synced;
            renderMenu();
        }
    } catch (_) { }
}

function deriveAddonIdsFromNotes(notes = "") {
    const n = notes.toLowerCase();
    const ids = [];
    if (n.includes("double")) ids.push("egg");
    if (n.includes("melted") || n.includes("cheese")) ids.push("cheese");
    if (n.includes("soft") || n.includes("rumali")) ids.push("wrap");
    if (n.includes("spiced") || n.includes("chutney")) ids.push("chutney");
    if (n.includes("kulhad") || n.includes("chai")) ids.push("chai");
    return ids;
}

function setBackendNotice() {
    if (!elements.backendStatus) return;
    elements.backendStatus.innerHTML = "";
}

function setupEventListeners() {
    elements.smokeTogglePill.addEventListener("click", () => {
        const idx = state.smokeModes.indexOf(state.smokeMode);
        state.smokeMode = state.smokeModes[(idx + 1) % state.smokeModes.length];
        document.body.dataset.smoke = state.smokeMode;
        elements.smokeModeText.textContent = state.smokeMode.toUpperCase();
        showToast(`Tandoor Smoke: "${state.smokeMode.toUpperCase()}"`);
    });

    elements.triggerSmokeBurstBtn.addEventListener("click", () => {
        if (tandoorSmoke) {
            tandoorSmoke.burst(window.innerWidth / 2, window.innerHeight * 0.45, 50);
            showToast("Tandoor smoke burst released! 🔥");
        }
    });

    elements.soundscapeBtn.addEventListener("click", toggleSoundscape);

    elements.degustationSteps.addEventListener("click", (e) => {
        const btn = e.target.closest(".deg-step-btn");
        if (!btn) return;
        const targetStep = parseInt(btn.dataset.step, 10);
        renderCombo(targetStep, targetStep >= state.activeComboIndex ? 1 : -1);
    });

    elements.openCartBtn.addEventListener("click", window.openCart);
    elements.closeCartBtn.addEventListener("click", window.closeCart);

    elements.categoryTabs?.addEventListener("click", (e) => {
        const tab = e.target.closest(".kjf-cat-card, .cat-tab");
        if (!tab) return;
        const catName = tab.dataset.category || "all";
        if (state.openCategory === catName) {
            window.closeMenuPopupDrawer();
        } else {
            state.openCategory = catName;
            state.activeCategory = catName;
            renderMenu({ scrollToDrawer: true });
        }
    });

    elements.categoryTabs?.addEventListener("scroll", () => {
        requestAnimationFrame(syncDrawerPointer);
    }, { passive: true });

    window.addEventListener("resize", () => {
        requestAnimationFrame(syncDrawerPointer);
    }, { passive: true });

    elements.menuPopupDrawer?.addEventListener("click", (e) => {
        if (e.target.closest("#closeMenuDrawerBtn")) {
            window.closeMenuPopupDrawer();
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && state.openCategory && !document.querySelector("dialog[open]")) {
            window.closeMenuPopupDrawer();
        }
    });

    elements.dietFilterGroup?.addEventListener("click", (e) => {
        const btn = e.target.closest(".kjf-filter-pill");
        if (!btn) return;
        const diet = btn.dataset.diet || "all";
        state.dietFilter = diet;
        state.vegOnly = diet === "veg";
        if (elements.vegOnlyFilter) elements.vegOnlyFilter.checked = state.vegOnly;

        document.querySelectorAll(".kjf-filter-pill").forEach((pill) => {
            const active = pill.dataset.diet === diet;
            pill.classList.toggle("active", active);
            pill.setAttribute("aria-pressed", String(active));
        });
        renderMenu();
    });

    elements.menuInlineSearch?.addEventListener("input", (e) => {
        state.searchQuery = e.target.value;
        if (elements.modalSearchInput && elements.modalSearchInput.value !== e.target.value) {
            elements.modalSearchInput.value = e.target.value;
        }
        if (elements.clearMenuSearchBtn) {
            elements.clearMenuSearchBtn.hidden = !e.target.value.trim();
        }
        renderMenu();
    });

    elements.menuInlineSearch?.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            elements.menuInlineSearch.blur();
        }
    });

    elements.clearMenuSearchBtn?.addEventListener("click", () => {
        state.searchQuery = "";
        if (elements.menuInlineSearch) elements.menuInlineSearch.value = "";
        if (elements.modalSearchInput) elements.modalSearchInput.value = "";
        elements.clearMenuSearchBtn.hidden = true;
        renderMenu();
        elements.menuInlineSearch?.focus();
    });

    elements.menuFinalOrderBtn?.addEventListener("click", () => {
        if (state.cart.length > 0 && typeof window.openCart === "function") {
            window.openCart();
        } else {
            scrollToMenuCategory("cat-rolls", "KJF Special Rolls");
            showToast("Pick any roll below to build your KJF basket!");
        }
    });

    elements.vegOnlyFilter?.addEventListener("change", (e) => {
        state.vegOnly = e.target.checked;
        state.dietFilter = e.target.checked ? "veg" : "all";
        document.querySelectorAll(".kjf-filter-pill").forEach((pill) => {
            const active = pill.dataset.diet === state.dietFilter;
            pill.classList.toggle("active", active);
            pill.setAttribute("aria-pressed", String(active));
        });
        renderMenu();
    });

    elements.sortSelect?.addEventListener("change", (e) => {
        state.sortBy = e.target.value;
        renderMenu();
    });

    elements.clearFiltersBtn?.addEventListener("click", window.resetMenuFilters);

    elements.searchTrigger?.addEventListener("click", () => {
        openModalDialog(elements.searchOverlay);
        elements.modalSearchInput?.focus();
    });
    elements.closeSearchBtn?.addEventListener("click", () => {
        elements.modalSearchInput?.blur();
        closeModalDialog(elements.searchOverlay);
    });
    elements.searchOverlay?.addEventListener("close", () => {
        elements.modalSearchInput?.blur();
    });
    elements.modalSearchInput?.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            elements.modalSearchInput.blur();
            closeModalDialog(elements.searchOverlay);
            if (typeof window.navigateToSection === "function") {
                window.navigateToSection("#menu");
            }
        }
    });
    elements.modalSearchInput?.addEventListener("input", (e) => {
        state.searchQuery = e.target.value;
        if (elements.menuInlineSearch && elements.menuInlineSearch.value !== e.target.value) {
            elements.menuInlineSearch.value = e.target.value;
        }
        if (elements.clearMenuSearchBtn) {
            elements.clearMenuSearchBtn.hidden = !e.target.value.trim();
        }
        renderMenu();
    });

    document.querySelectorAll(".quick-tag").forEach(tag => {
        tag.addEventListener("click", () => {
            const term = tag.dataset.search;
            if (elements.modalSearchInput) elements.modalSearchInput.value = term;
            if (elements.menuInlineSearch) elements.menuInlineSearch.value = term;
            if (elements.clearMenuSearchBtn) elements.clearMenuSearchBtn.hidden = !term.trim();
            state.searchQuery = term;
            renderMenu();
            closeModalDialog(elements.searchOverlay);
            if (typeof window.navigateToSection === "function") {
                window.navigateToSection("#menu");
            } else {
                window.location.hash = "#menu";
            }
        });
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) {
            e.preventDefault();
            openModalDialog(elements.searchOverlay);
            elements.modalSearchInput?.focus();
        }
    });

    elements.proceedCheckoutBtn.addEventListener("click", () => {
        window.closeCart();
        openModalDialog(elements.checkoutModalBackdrop);
        document.getElementById("orderCustomerName")?.focus();
    });
    elements.closeCheckoutModal.addEventListener("click", () => {
        closeModalDialog(elements.checkoutModalBackdrop);
    });

    [
        elements.cartDrawer,
        elements.searchOverlay,
        elements.customizationModalBackdrop,
        elements.checkoutModalBackdrop,
        elements.orderConfirmModalBackdrop,
        elements.customerAuthModalBackdrop
    ].forEach(setupDialogLightDismiss);

    document.querySelectorAll("[data-cat-link]").forEach(link => {
        link.addEventListener("click", (e) => {
            const rawCat = link.dataset.catLink;
            if (!rawCat) return;
            e.preventDefault();
            const normalizedCat = normalizeDishCategory(rawCat, "", "");
            const catObj = MENU_CATEGORIES.find((c) => c.categoryName === normalizedCat);
            if (catObj) {
                scrollToMenuCategory(`cat-${catObj.id}`, catObj.categoryName);
            }
        });
    });

    // Order Type radio buttons toggle
    const orderTypeRadios = document.querySelectorAll('input[name="orderType"]');
    const orderTypeDeliveryLabel = document.getElementById("orderTypeDeliveryLabel");
    const orderTypePickupLabel = document.getElementById("orderTypePickupLabel");
    const deliveryAddressGroup = document.getElementById("deliveryAddressGroup");
    const orderDeliveryAddress = document.getElementById("orderDeliveryAddress");

    orderTypeRadios.forEach(radio => {
        radio.addEventListener("change", (e) => {
            const isDelivery = e.target.value === "Delivery";
            if (orderTypeDeliveryLabel) orderTypeDeliveryLabel.classList.toggle("active", isDelivery);
            if (orderTypePickupLabel) orderTypePickupLabel.classList.toggle("active", !isDelivery);
            if (deliveryAddressGroup && orderDeliveryAddress) {
                if (isDelivery) {
                    deliveryAddressGroup.style.display = "block";
                    orderDeliveryAddress.required = true;
                } else {
                    deliveryAddressGroup.style.display = "none";
                    orderDeliveryAddress.required = false;
                }
            }
        });
    });

    // Payment method radio buttons toggle
    const paymentRadios = document.querySelectorAll('input[name="paymentMethod"]');
    const paymentMethodCodLabel = document.getElementById("paymentMethodCodLabel");
    const paymentMethodOnlineLabel = document.getElementById("paymentMethodOnlineLabel");

    paymentRadios.forEach(radio => {
        radio.addEventListener("change", (e) => {
            const isCod = e.target.value === "COD";
            if (paymentMethodCodLabel) paymentMethodCodLabel.classList.toggle("active", isCod);
            if (paymentMethodOnlineLabel) paymentMethodOnlineLabel.classList.toggle("active", !isCod);
        });
    });

    // Password reveal toggles
    document.querySelectorAll("[data-toggle-password]").forEach(btn => {
        btn.addEventListener("click", () => {
            const input = document.getElementById(btn.dataset.togglePassword);
            if (!input) return;
            const reveal = input.type === "password";
            input.type = reveal ? "text" : "password";
            btn.setAttribute("aria-pressed", String(reveal));
            btn.setAttribute("aria-label", reveal ? "Hide password" : "Show password");
            btn.textContent = reveal ? "Hide" : "Show";
        });
    });

    // Live Order Tracking Polling
    let liveOrderPollTimer = null;

    function updateLiveStatusStepper(status) {
        const rawStatus = String(status || "").trim();
        const norm = rawStatus.toLowerCase();

        const badge = document.getElementById("confirmOrderStatusBadge");
        if (badge) {
            badge.textContent = rawStatus || "Pending";
            if (norm === "cancelled") {
                badge.style.background = "#e11d48";
                badge.style.color = "#fff";
            } else if (norm === "delivered" || norm === "completed") {
                badge.style.background = "#10b981";
                badge.style.color = "#fff";
            } else if (norm.includes("out") || norm.includes("dispatch") || norm === "ready") {
                badge.style.background = "#3b82f6";
                badge.style.color = "#fff";
            } else if (norm === "preparing") {
                badge.style.background = "#f59e0b";
                badge.style.color = "#000";
            } else {
                badge.style.background = "#eab308";
                badge.style.color = "#000";
            }
        }

        const stepMap = {
            pending: 0,
            confirmed: 0,
            preparing: 1,
            "out for delivery": 2,
            out_for_delivery: 2,
            ready: 2,
            delivered: 3,
            completed: 3
        };
        const stepIdx = stepMap[norm] !== undefined ? stepMap[norm] : 0;

        const steps = [
            document.getElementById("confirmStepPending"),
            document.getElementById("confirmStepPreparing"),
            document.getElementById("confirmStepDelivery"),
            document.getElementById("confirmStepDelivered")
        ];
        const conns = [
            document.getElementById("confirmConn1"),
            document.getElementById("confirmConn2"),
            document.getElementById("confirmConn3")
        ];

        steps.forEach((st, idx) => {
            if (!st) return;
            st.classList.remove("completed", "in-progress", "active");
            if (idx < stepIdx) {
                st.classList.add("active", "completed");
            } else if (idx === stepIdx) {
                if (stepIdx === 3) {
                    st.classList.add("active", "completed");
                } else {
                    st.classList.add("active", "in-progress");
                }
            }
        });

        conns.forEach((cn, idx) => {
            if (cn) cn.classList.toggle("active", idx < stepIdx);
        });

        // Also sync page tracker display cleanly
        updateTrackerUI(resolveOrderStatusInfo(rawStatus));
    }

    async function pollOrderLiveStatus(orderNum) {
        if (!orderNum) return;
        try {
            const res = await fetch(`${API_BASE}/orders/${encodeURIComponent(orderNum)}`);
            if (!res.ok) return;
            const data = await res.json();
            if (data.success && data.order) {
                updateLiveStatusStepper(data.order.status);
            }
        } catch (_) { }
    }

    function openLiveTrackerModal(orderNumber, orderDetails) {
        if (liveOrderPollTimer) clearInterval(liveOrderPollTimer);

        const modal = document.getElementById("orderConfirmModalBackdrop");
        const numEl = document.getElementById("confirmOrderNumber");
        const sumEl = document.getElementById("confirmOrderSummary");

        if (numEl) numEl.textContent = orderNumber;
        if (sumEl && orderDetails) {
            const itemsList = (orderDetails.items || [])
                .map(i => `<div style="display:flex; justify-content:space-between; gap:0.5rem; margin-bottom:0.35rem;"><span>${i.quantity}x ${i.name}</span><strong style="color:#facc15;">₹${(i.price || 0) * i.quantity}</strong></div>`)
                .join("");
            sumEl.innerHTML = `
                <div style="margin-bottom:0.5rem; color:#d4d4d8; font-weight:600;">Order Summary (${orderDetails.orderType || 'Delivery'} &bull; ${orderDetails.paymentMethod || 'COD'})</div>
                ${itemsList}
                <div style="border-top: 1px dashed rgba(255,255,255,0.15); margin-top:0.5rem; padding-top:0.5rem; display:flex; justify-content:space-between; font-weight:700;">
                    <span>Total Amount:</span>
                    <span style="color:#facc15; font-size:1.15rem;">₹${orderDetails.totalAmount || orderDetails.total || 0}</span>
                </div>
                ${orderDetails.deliveryAddress ? `<div style="font-size:0.8rem; color:#a1a1aa; margin-top:0.4rem;">📍 ${orderDetails.deliveryAddress}</div>` : ''}
            `;
        }

        updateLiveStatusStepper(orderDetails?.status || "Pending");
        openModalDialog(modal);

        // Poll kitchen status every 10 seconds
        liveOrderPollTimer = setInterval(() => {
            pollOrderLiveStatus(orderNumber);
        }, 10000);
    }

    const closeConfirmModal = () => {
        closeModalDialog(elements.orderConfirmModalBackdrop);
    };
    if (elements.closeOrderConfirmModal) elements.closeOrderConfirmModal.addEventListener("click", closeConfirmModal);
    if (elements.confirmCloseAndShopBtn) {
        elements.confirmCloseAndShopBtn.addEventListener("click", () => {
            closeConfirmModal();
            window.location.hash = "#menu";
        });
    }
    if (elements.trackInFullPageBtn) {
        elements.trackInFullPageBtn.addEventListener("click", () => {
            closeConfirmModal();
            window.location.hash = "#tracker";
        });
    }

    elements.checkoutForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const submitBtn = document.getElementById("placeOrderSubmitBtn");
        submitBtn.disabled = true;
        submitBtn.innerHTML = `<span>Sending to KJF Kitchen...</span>`;

        const orderType = document.querySelector('input[name="orderType"]:checked')?.value || "Delivery";
        const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked')?.value || "COD";
        const customerName = document.getElementById("orderCustomerName").value.trim();
        const customerPhone = document.getElementById("orderCustomerPhone").value.trim();
        const customerEmail = document.getElementById("orderCustomerEmail")?.value.trim() || "";
        const deliveryAddress = orderType === "Pickup"
            ? "Pickup at Kathi Junction Barasat (Shalbagan, 2nd Lane, 700125)"
            : (document.getElementById("orderDeliveryAddress")?.value.trim() || "");

        if (orderType === "Delivery" && !deliveryAddress) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = `<span>Confirm Order &bull; Send to Kitchen</span>`;
            showToast("Please enter a delivery address.", "error");
            return;
        }

        const orderData = {
            customerName,
            customerEmail,
            customerPhone,
            deliveryAddress,
            orderType,
            paymentMethod,
            items: state.cart.map(i => ({
                menuItemId: i.dbId || i.id,
                name: i.name,
                price: i.price,
                quantity: i.quantity,
                addons: Array.isArray(i.addons) ? i.addons : deriveAddonIdsFromNotes(i.customNotes),
                customNotes: i.customNotes || ""
            }))
        };

        let resolvedOrderId = null;
        let resolvedOrder = null;

        const reqHeaders = { "Content-Type": "application/json" };
        if (state.customerToken) {
            reqHeaders["Authorization"] = `Bearer ${state.customerToken}`;
        }

        try {
            const res = await fetch(`${API_BASE}/orders`, {
                method: "POST",
                headers: reqHeaders,
                body: JSON.stringify(orderData)
            });
            const data = await res.json();
            if (!res.ok) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = `<span>Confirm Order &bull; Send to Kitchen</span>`;
                showToast(data.message || "Could not place order. Please review your details.", "error");
                return;
            }
            resolvedOrderId = data.orderNumber || data.orderCode || data.order?.orderNumber || data.orderId || `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
            resolvedOrder = data.order || {
                orderNumber: resolvedOrderId,
                orderType,
                paymentMethod,
                totalAmount: state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
                items: [...state.cart],
                status: data.status || "Pending",
                deliveryAddress
            };
        } catch (_) {
            resolvedOrderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;
            resolvedOrder = {
                orderNumber: resolvedOrderId,
                orderType,
                paymentMethod,
                totalAmount: state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
                items: [...state.cart],
                status: "Pending",
                deliveryAddress
            };
        }

        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>Confirm Order &bull; Send to Kitchen</span>`;
        closeModalDialog(elements.checkoutModalBackdrop);
        elements.checkoutForm.reset();

        elements.displayOrderId.textContent = resolvedOrderId;
        elements.orderSearchId.value = resolvedOrderId;

        state.cart = [];
        saveCart();
        updateCartUI();

        showToast(`Order ${resolvedOrderId} placed! Same Spice! Bigger Smiles!`, "success");
        state.activeTrackingOrderId = resolvedOrderId;
        localStorage.setItem("kjf_active_order_code", resolvedOrderId);
        fetchLiveOrderStatus(resolvedOrderId, true);
        startLiveTrackerPolling(resolvedOrderId);
        openLiveTrackerModal(resolvedOrderId, resolvedOrder);
    });

    if (elements.trackOrderBtn) {
        elements.trackOrderBtn.addEventListener("click", () => {
            const val = elements.orderSearchId?.value?.trim();
            if (!val) {
                showToast("Please enter an Order ID.", "error");
                return;
            }
            fetchLiveOrderStatus(val, false);
            startLiveTrackerPolling(val);
        });
    }

    if (elements.orderSearchId) {
        elements.orderSearchId.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                elements.trackOrderBtn?.click();
            }
        });
    }

    // Customer Auth Modal & Actions
    if (elements.customerIconTrigger) {
        elements.customerIconTrigger.addEventListener("click", () => openCustomerAuthModal("login"));
    }
    if (elements.closeCustomerAuthModal) {
        elements.closeCustomerAuthModal.addEventListener("click", closeCustomerAuthModal);
    }
    if (elements.tabCustLoginBtn) {
        elements.tabCustLoginBtn.addEventListener("click", () => showCustomerAuthForms("login"));
    }
    if (elements.tabCustRegisterBtn) {
        elements.tabCustRegisterBtn.addEventListener("click", () => showCustomerAuthForms("register"));
    }
    if (elements.openCustRegisterFromLogin) {
        elements.openCustRegisterFromLogin.addEventListener("click", (e) => {
            e.preventDefault();
            showCustomerAuthForms("register");
        });
    }
    if (elements.openCustLoginFromRegister) {
        elements.openCustLoginFromRegister.addEventListener("click", (e) => {
            e.preventDefault();
            showCustomerAuthForms("login");
        });
    }
    if (elements.customerLoginForm) {
        elements.customerLoginForm.addEventListener("submit", handleCustomerLogin);
    }
    if (elements.customerRegisterForm) {
        elements.customerRegisterForm.addEventListener("submit", handleCustomerRegister);
    }
    if (elements.custLogoutBtn) {
        elements.custLogoutBtn.addEventListener("click", handleCustomerLogout);
    }
    if (elements.refreshCustOrdersBtn) {
        elements.refreshCustOrdersBtn.addEventListener("click", fetchAndRenderCustomerOrders);
    }
}

window.resetMenuFilters = function () {
    state.openCategory = null;
    state.activeCategory = null;
    state.dietFilter = "all";
    state.searchQuery = "";
    state.vegOnly = false;
    state.sortBy = "featured";
    if (elements.vegOnlyFilter) elements.vegOnlyFilter.checked = false;
    if (elements.modalSearchInput) elements.modalSearchInput.value = "";
    if (elements.menuInlineSearch) elements.menuInlineSearch.value = "";
    if (elements.clearMenuSearchBtn) elements.clearMenuSearchBtn.hidden = true;
    if (elements.sortSelect) elements.sortSelect.value = "featured";

    document.querySelectorAll(".kjf-filter-pill").forEach((pill) => {
        const isAll = pill.dataset.diet === "all";
        pill.classList.toggle("active", isAll);
        pill.setAttribute("aria-pressed", String(isAll));
    });
    renderMenu();
};

function showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <img src="kjf-mascot.png" alt="" width="151" height="207" class="toast-mascot-icon" aria-hidden="true">
        <span>${message}</span>
    `;
    elements.toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateY(10px)";
        toast.style.transition = "all 0.3s ease";
        setTimeout(() => toast.remove(), 300);
    }, 3800);
}

/**
 * Provides smooth IntersectionObserver entry animations on scroll for browsers
 * without native CSS scroll-driven timelines, honoring reduced-motion preferences.
 */
function setupSmoothScrollTransitions() {
    if (
        typeof matchMedia === "function" &&
        !matchMedia("(prefers-reduced-motion: no-preference)").matches
    ) {
        return;
    }
    if (window.CSS?.supports?.("(animation-timeline: view()) and (animation-range: entry)")) {
        return;
    }
    if (typeof IntersectionObserver !== "function") return;

    const revealSelector = [
        ".section-header",
        ".menu-filter-bar",
        ".degustation-stepper-wrapper",
        ".story-image-wrapper",
        ".story-content",
        ".tracker-card",
        ".review-card"
    ].join(", ");

    const observer = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                if (typeof entry.target.animate === "function") {
                    entry.target.animate(
                        [
                            { opacity: 0, transform: "translate3d(0, 38px, 0)" },
                            { opacity: 1, transform: "translate3d(0, 0, 0)" }
                        ],
                        { duration: 750, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "both" }
                    );
                }
                observer.unobserve(entry.target);
            }
        },
        { threshold: 0.08 }
    );

    document.querySelectorAll(revealSelector).forEach((el) => observer.observe(el));
}

/* ==========================================================================
   CUSTOMER AUTHENTICATION & PORTAL LOGIC
   ========================================================================== */

function updateCustomerUI() {
    const isLogged = Boolean(state.customerToken && state.customerUser);
    const labelEl = document.getElementById("customerTriggerLabel");

    if (elements.customerIconTrigger) {
        elements.customerIconTrigger.classList.toggle("logged-in", isLogged);
        elements.customerIconTrigger.title = isLogged ? `Account: ${state.customerUser.name}` : "Sign In / Register";
        elements.customerIconTrigger.setAttribute(
            "aria-label",
            isLogged ? `Customer Account (${state.customerUser.name})` : "Sign In or View Account"
        );
    }

    if (labelEl) {
        if (isLogged) {
            const firstName = String(state.customerUser.name || "Account").trim().split(/\s+/)[0];
            labelEl.textContent = (firstName.slice(0, 10) || "ACCOUNT").toUpperCase();
        } else {
            labelEl.textContent = "SIGN IN";
        }
    }

    // Prefill checkout inputs if customer is logged in
    if (isLogged) {
        if (elements.orderCustomerName && !elements.orderCustomerName.value) {
            elements.orderCustomerName.value = state.customerUser.name || "";
        }
        if (elements.orderCustomerPhone && !elements.orderCustomerPhone.value) {
            elements.orderCustomerPhone.value = state.customerUser.phone || "";
        }
        if (elements.orderCustomerEmail && !elements.orderCustomerEmail.value) {
            elements.orderCustomerEmail.value = state.customerUser.email || "";
        }
    }
}

function setCustAuthFeedback(message = "", type = "error") {
    const box = elements.custAuthFeedback;
    if (!box) return;
    if (!message) {
        box.textContent = "";
        box.className = "cust-auth-feedback";
        box.hidden = true;
        return;
    }
    box.textContent = message;
    box.className = `cust-auth-feedback ${type === "success" ? "is-success" : "is-error"}`;
    box.hidden = false;
}

function openCustomerAuthModal(preferredTab = "login") {
    if (!elements.customerAuthModalBackdrop) return;
    setCustAuthFeedback("");
    openModalDialog(elements.customerAuthModalBackdrop);

    if (state.customerToken && state.customerUser) {
        showCustomerProfileView();
    } else {
        showCustomerAuthForms(preferredTab);
    }
}

function closeCustomerAuthModal() {
    closeModalDialog(elements.customerAuthModalBackdrop);
}

function showCustomerAuthForms(tab = "login") {
    setCustAuthFeedback("");
    if (elements.customerAuthTabs) elements.customerAuthTabs.hidden = false;
    if (elements.customerProfileView) elements.customerProfileView.hidden = true;

    const isRegister = tab === "register";
    if (elements.custModalSubtitle) elements.custModalSubtitle.textContent = "CUSTOMER PORTAL";
    if (elements.custModalTitle) {
        elements.custModalTitle.textContent = isRegister ? "Create Your KJF Account" : "Sign In to Kathi Junction";
    }
    if (elements.custModalDesc) {
        elements.custModalDesc.textContent = isRegister
            ? "Save delivery details, earn rewards & track live orders."
            : "Access your past orders, live tracking, and quick checkout.";
    }

    if (elements.tabCustLoginBtn) {
        elements.tabCustLoginBtn.classList.toggle("active", !isRegister);
        elements.tabCustLoginBtn.setAttribute("aria-selected", String(!isRegister));
    }
    if (elements.tabCustRegisterBtn) {
        elements.tabCustRegisterBtn.classList.toggle("active", isRegister);
        elements.tabCustRegisterBtn.setAttribute("aria-selected", String(isRegister));
    }

    if (elements.customerRegisterForm) elements.customerRegisterForm.hidden = !isRegister;
    if (elements.customerLoginForm) elements.customerLoginForm.hidden = isRegister;

    if (isRegister) {
        elements.custRegName?.focus();
    } else {
        elements.custLoginEmail?.focus();
    }
}

function showCustomerProfileView() {
    setCustAuthFeedback("");
    if (elements.customerAuthTabs) elements.customerAuthTabs.hidden = true;
    if (elements.customerLoginForm) elements.customerLoginForm.hidden = true;
    if (elements.customerRegisterForm) elements.customerRegisterForm.hidden = true;
    if (elements.customerProfileView) elements.customerProfileView.hidden = false;

    if (elements.custModalSubtitle) elements.custModalSubtitle.textContent = "MEMBER ACCOUNT";
    if (elements.custModalTitle) elements.custModalTitle.textContent = `Welcome, ${(state.customerUser?.name || "Friend").split(" ")[0]}`;
    if (elements.custModalDesc) elements.custModalDesc.textContent = "View your order history and track live kitchen updates.";

    if (elements.custProfileName) elements.custProfileName.textContent = state.customerUser?.name || "Customer";
    if (elements.custProfileEmail) elements.custProfileEmail.textContent = state.customerUser?.email || "";
    if (elements.custProfilePhone) elements.custProfilePhone.textContent = state.customerUser?.phone || "No phone added";

    fetchAndRenderCustomerOrders();
}

async function handleCustomerLogin(e) {
    e.preventDefault();
    setCustAuthFeedback("");
    const email = elements.custLoginEmail?.value.trim() || "";
    const password = elements.custLoginPassword?.value || "";

    if (!email || !password) {
        setCustAuthFeedback("Please enter both email and password.");
        showToast("Please enter both email and password.", "error");
        (email ? elements.custLoginPassword : elements.custLoginEmail)?.focus();
        return;
    }

    if (elements.submitCustLoginBtn) {
        elements.submitCustLoginBtn.disabled = true;
        elements.submitCustLoginBtn.innerHTML = "<span>Signing In...</span>";
    }

    try {
        const res = await fetch(`${API_BASE}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();

        if (!res.ok) {
            if (elements.submitCustLoginBtn) {
                elements.submitCustLoginBtn.disabled = false;
                elements.submitCustLoginBtn.innerHTML = "<span>Sign In ↗</span>";
            }
            const errMsg = data.message || "Invalid email or password. Please try again.";
            setCustAuthFeedback(errMsg);
            showToast(errMsg, "error");
            return;
        }

        state.customerToken = data.token;
        state.customerUser = data.user;
        localStorage.setItem("kjf_customer_token", data.token);
        localStorage.setItem("kjf_customer_user", JSON.stringify(data.user));

        elements.customerLoginForm?.reset();
        if (elements.submitCustLoginBtn) {
            elements.submitCustLoginBtn.disabled = false;
            elements.submitCustLoginBtn.innerHTML = "<span>Sign In ↗</span>";
        }

        updateCustomerUI();
        showToast(`Welcome back, ${data.user?.name || "Friend"}!`, "success");
        showCustomerProfileView();
    } catch (err) {
        if (elements.submitCustLoginBtn) {
            elements.submitCustLoginBtn.disabled = false;
            elements.submitCustLoginBtn.innerHTML = "<span>Sign In ↗</span>";
        }
        const netMsg = "Connection error while signing in. Please try again.";
        setCustAuthFeedback(netMsg);
        showToast(netMsg, "error");
    }
}

async function handleCustomerRegister(e) {
    e.preventDefault();
    setCustAuthFeedback("");
    const name = elements.custRegName?.value.trim() || "";
    const phone = elements.custRegPhone?.value.trim() || "";
    const email = elements.custRegEmail?.value.trim() || "";
    const password = elements.custRegPassword?.value || "";

    if (!name || !email || !password) {
        const msg = "Please fill in your name, email, and password.";
        setCustAuthFeedback(msg);
        showToast(msg, "error");
        return;
    }
    if (password.length < 6) {
        const msg = "Password must be at least 6 characters.";
        setCustAuthFeedback(msg);
        showToast(msg, "error");
        elements.custRegPassword?.focus();
        return;
    }

    if (elements.submitCustRegBtn) {
        elements.submitCustRegBtn.disabled = true;
        elements.submitCustRegBtn.innerHTML = "<span>Creating Account...</span>";
    }

    try {
        const res = await fetch(`${API_BASE}/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, phone, email, password })
        });
        const data = await res.json();

        if (!res.ok) {
            if (elements.submitCustRegBtn) {
                elements.submitCustRegBtn.disabled = false;
                elements.submitCustRegBtn.innerHTML = "<span>Create Customer Account ↗</span>";
            }
            const errMsg = data.message || "Could not register account.";
            setCustAuthFeedback(errMsg);
            showToast(errMsg, "error");
            return;
        }

        state.customerToken = data.token;
        state.customerUser = data.user;
        localStorage.setItem("kjf_customer_token", data.token);
        localStorage.setItem("kjf_customer_user", JSON.stringify(data.user));

        elements.customerRegisterForm?.reset();
        if (elements.submitCustRegBtn) {
            elements.submitCustRegBtn.disabled = false;
            elements.submitCustRegBtn.innerHTML = "<span>Create Customer Account ↗</span>";
        }

        updateCustomerUI();
        showToast(`Account created! Welcome to Kathi Junction, ${data.user?.name}!`, "success");
        showCustomerProfileView();
    } catch (err) {
        if (elements.submitCustRegBtn) {
            elements.submitCustRegBtn.disabled = false;
            elements.submitCustRegBtn.innerHTML = "<span>Create Customer Account ↗</span>";
        }
        const netMsg = "Registration connection error. Please try again.";
        setCustAuthFeedback(netMsg);
        showToast(netMsg, "error");
    }
}

function handleCustomerLogout() {
    state.customerToken = null;
    state.customerUser = null;
    localStorage.removeItem("kjf_customer_token");
    localStorage.removeItem("kjf_customer_user");
    updateCustomerUI();
    showToast("Signed out successfully. Come back soon!", "info");
    showCustomerAuthForms("login");
    closeCustomerAuthModal();
}

async function fetchAndRenderCustomerOrders() {
    if (!elements.custOrdersContainer) return;
    if (!state.customerToken) {
        elements.custOrdersContainer.innerHTML = `<div class="cust-orders-empty">Sign in to view your orders.</div>`;
        return;
    }

    elements.custOrdersContainer.innerHTML = `<div class="cust-orders-loading" style="padding: 1.5rem; text-align: center; color: #E89B3C; font-family: 'Space Mono', monospace; font-size: 0.8rem;">LOADING ORDER HISTORY...</div>`;

    try {
        const res = await fetch(`${API_BASE}/orders/my-orders`, {
            headers: {
                "Authorization": `Bearer ${state.customerToken}`
            }
        });
        const data = await res.json();

        if (!res.ok) {
            elements.custOrdersContainer.innerHTML = `<div class="cust-orders-empty" style="padding: 1.5rem; text-align: center; color: #8F9A8A;">Could not load orders: ${data.message || "Network issue"}</div>`;
            return;
        }

        const orders = data.orders || [];
        if (orders.length === 0) {
            elements.custOrdersContainer.innerHTML = `
                <div class="cust-orders-empty" style="padding: 2rem; text-align: center;">
                    <p style="margin: 0 0 0.5rem 0; font-size: 0.95rem; color: #F5EFE6; font-weight: 600;">No orders found yet!</p>
                    <p style="margin: 0; font-size: 0.8rem; color: #8F9A8A; font-family: 'Space Mono', monospace;">Ready for authentic charcoal rolls? Order from the menu.</p>
                </div>
            `;
            return;
        }

        elements.custOrdersContainer.innerHTML = orders.map(order => {
            const dateStr = new Date(order.createdAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit"
            });
            const statusClass = (order.status || "pending").toLowerCase().replace(/\s+/g, "-");
            const itemsSummary = (order.items || []).map(i => `${i.name} × ${i.quantity}`).join(", ") || "Order Items";
            const orderCode = order.orderNumber || order.orderCode || "ORD";

            return `
                <div class="cust-order-card">
                    <div class="cust-order-header">
                        <div>
                            <span class="cust-order-code">${orderCode}</span>
                            <span class="cust-order-type"> • ${order.orderType || "Delivery"}</span>
                        </div>
                        <span class="order-status-pill ${statusClass}">${order.status || "Pending"}</span>
                    </div>
                    <div class="cust-order-items">${itemsSummary}</div>
                    <div class="cust-order-footer">
                        <span class="cust-order-date">${dateStr}</span>
                        <div style="display: flex; align-items: center; gap: 0.75rem;">
                            <span class="cust-order-total">₹${order.totalAmount}</span>
                            <button type="button" class="cust-track-order-btn" data-order-code="${orderCode}">TRACK ↗</button>
                        </div>
                    </div>
                </div>
            `;
        }).join("");

        // Attach track button clicks
        elements.custOrdersContainer.querySelectorAll(".cust-track-order-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const code = btn.dataset.orderCode;
                closeCustomerAuthModal();
                if (elements.orderSearchId) elements.orderSearchId.value = code;
                if (elements.trackOrderBtn) elements.trackOrderBtn.click();
                const trackerSection = document.getElementById("tracker");
                if (trackerSection) trackerSection.scrollIntoView({ behavior: "smooth" });
            });
        });
    } catch (err) {
        elements.custOrdersContainer.innerHTML = `<div class="cust-orders-empty" style="padding: 1.5rem; text-align: center; color: #8F9A8A;">Failed to fetch orders. Please check your connection.</div>`;
    }
}

async function verifyCustomerTokenOnBoot() {
    if (!state.customerToken) return;
    try {
        const res = await fetch(`${API_BASE}/auth/me`, {
            headers: { "Authorization": `Bearer ${state.customerToken}` }
        });
        if (res.ok) {
            const data = await res.json();
            if (data.user) {
                state.customerUser = data.user;
                localStorage.setItem("kjf_customer_user", JSON.stringify(data.user));
                updateCustomerUI();
            }
        } else {
            state.customerToken = null;
            state.customerUser = null;
            localStorage.removeItem("kjf_customer_token");
            localStorage.removeItem("kjf_customer_user");
            updateCustomerUI();
        }
    } catch (_) {
        updateCustomerUI();
    }
}

/**
 * Configures the KJF Editorial Charcoal Dock navbar:
 * - Zero per-frame layout reflow (pure CSS GPU transform + width transitions)
 * - Accurate scroll-position active tab sync across tall Menu & Story sections
 * - Responsive scroll header transitions (PC brand side-tuck + matte backdrop; mobile upward slide)
 * - Localized amber ember spark burst on interactive clicks
 */
function setupEditorialNavbar() {
    const dock = document.getElementById("kjfNavDock");
    const pill = document.getElementById("kjfPillIndicator");
    const brandHomeLink = document.getElementById("brandHomeLink");
    if (!dock || !pill) return;

    const tabs = Array.from(dock.querySelectorAll(".kjf-nav-link"));
    if (!tabs.length) return;

    let activeSection = tabs.find((t) => t.classList.contains("is-active"))?.dataset.navSection || tabs[0].dataset.navSection;
    let manualLockUntil = 0;
    let lastScrollY = window.scrollY || window.pageYOffset || 0;
    let scrollTickPending = false;

    const positionPillForTab = (tabEl, immediate = false) => {
        if (!tabEl) return;
        const nextX = tabEl.offsetLeft;
        const nextW = tabEl.offsetWidth;
        if (nextW <= 0) return;

        if (immediate) {
            pill.style.transition = "none";
        }
        pill.style.width = `${nextW}px`;
        pill.style.transform = `translate3d(${nextX}px, 0, 0)`;
        if (immediate) {
            void pill.offsetWidth;
            pill.style.transition = "";
        }
    };

    const activateTab = (sectionId, options = {}) => {
        const { fromUserClick = false, immediate = false } = options;
        const nextTab = tabs.find((t) => t.dataset.navSection === sectionId) || tabs[0];
        if (!nextTab) return;

        activeSection = nextTab.dataset.navSection;
        tabs.forEach((link) => {
            const match = link === nextTab;
            link.classList.toggle("is-active", match);
            if (match) link.setAttribute("aria-current", "page");
            else link.removeAttribute("aria-current");
        });

        positionPillForTab(nextTab, immediate);
        if (fromUserClick) {
            manualLockUntil = performance.now() + 750;
        }
    };

    const sections = tabs
        .map((link) => ({
            id: link.dataset.navSection,
            el: document.getElementById(link.dataset.navSection || "")
        }))
        .filter((item) => item.el);

    const updateOnScroll = (scrollYValue) => {
        const scrollY = typeof scrollYValue === "number" ? scrollYValue : (window.scrollY || window.pageYOffset || 0);
        const isScrolled = scrollY > 72;
        document.body.classList.toggle("is-scrolled", isScrolled);

        if (scrollY <= 72) {
            document.body.classList.remove("nav-scroll-down");
        } else if (scrollY > lastScrollY + 5) {
            document.body.classList.add("nav-scroll-down");
        } else if (scrollY < lastScrollY - 5) {
            document.body.classList.remove("nav-scroll-down");
        }
        lastScrollY = scrollY;

        if (performance.now() < manualLockUntil || !sections.length) return;

        const viewportH = window.innerHeight || 800;
        const docHeight = document.documentElement.scrollHeight;
        const probeY = scrollY + Math.min(240, viewportH * 0.34);

        let resolvedId = sections[0].id;
        if (scrollY + viewportH >= docHeight - 64) {
            resolvedId = sections[sections.length - 1].id;
        } else {
            for (let i = 0; i < sections.length; i++) {
                const top = sections[i].el.getBoundingClientRect().top + scrollY;
                if (top <= probeY) {
                    resolvedId = sections[i].id;
                }
            }
        }

        if (resolvedId && resolvedId !== activeSection) {
            activateTab(resolvedId);
        }
    };

    window.syncKjfScrollState = (y) => updateOnScroll(y);

    // Clear click-lock immediately if user manually scrolls via wheel or touch
    const clearManualLock = () => {
        manualLockUntil = 0;
    };
    window.addEventListener("wheel", clearManualLock, { passive: true });
    window.addEventListener("touchmove", clearManualLock, { passive: true });

    window.addEventListener(
        "scroll",
        () => {
            if (scrollTickPending) return;
            scrollTickPending = true;
            requestAnimationFrame(() => {
                scrollTickPending = false;
                updateOnScroll();
            });
        },
        { passive: true }
    );

    tabs.forEach((link) => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            triggerButtonEmberSparks(e, link);
            const sectionId = link.dataset.navSection || "heroSection";
            activateTab(sectionId, { fromUserClick: true });
            const href = link.getAttribute("href");
            if (href && typeof window.navigateToSection === "function") {
                window.navigateToSection(href);
            }
        });
    });

    if (brandHomeLink) {
        brandHomeLink.addEventListener("click", () => {
            activateTab("heroSection", { fromUserClick: true });
        });
    }

    document.addEventListener("kjf:section-navigate", (e) => {
        const sectionId = e.detail?.sectionId;
        if (sectionId && tabs.some((t) => t.dataset.navSection === sectionId)) {
            activateTab(sectionId, { fromUserClick: true });
        }
    });

    // Global delegated localized yellow ember sparks on hero CTA & header/menu buttons
    document.addEventListener("click", (e) => {
        const sparkBtn = e.target.closest(".pill-circle-btn, .pill-signin-btn, .hero-btn-solid, .hero-btn-outline, .cat-tab");
        if (sparkBtn) {
            triggerButtonEmberSparks(e, sparkBtn);
        }
    });

    requestAnimationFrame(() => {
        activateTab(activeSection, { immediate: true });
        updateOnScroll();
    });

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready
            .then(() => {
                const currentTab = tabs.find((t) => t.dataset.navSection === activeSection);
                positionPillForTab(currentTab, true);
            })
            .catch(() => {});
    }

    window.addEventListener(
        "resize",
        () => {
            const currentTab = tabs.find((t) => t.dataset.navSection === activeSection);
            positionPillForTab(currentTab, true);
        },
        { passive: true }
    );
}

/**
 * Smoothly scrolls between Hero, Menu, About Us, and Contact with zero ViewTransition bitmap lag.
 */
function setupRouteTransitions() {
    const computeTargetY = (targetEl) => {
        if (!targetEl || targetEl.id === "heroSection") return 0;
        const headerOffset = window.innerWidth > 960 ? 64 : 18;
        const top = targetEl.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - headerOffset;
        return Math.max(0, Math.round(top));
    };

    const focusDestination = (targetEl) => {
        if (!targetEl) return;
        const focusTarget = targetEl.querySelector("h1, h2, .section-title") || targetEl;
        if (!focusTarget.hasAttribute("tabindex")) {
            focusTarget.setAttribute("tabindex", "-1");
        }
        focusTarget.focus({ preventScroll: true });
    };

    window.navigateToSection = (hashOrId) => {
        const cleanId = (!hashOrId || hashOrId === "#") ? "heroSection" : String(hashOrId).replace(/^#/, "");
        const targetEl = document.getElementById(cleanId);
        if (!targetEl) return;

        document.dispatchEvent(new CustomEvent("kjf:section-navigate", { detail: { sectionId: cleanId } }));

        const targetY = computeTargetY(targetEl);
        const reduceMotion = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

        if (reduceMotion) {
            window.scrollTo({ top: targetY, behavior: "instant" });
            if (typeof window.syncKjfScrollState === "function") window.syncKjfScrollState(targetY);
            focusDestination(targetEl);
            return;
        }

        window.scrollTo({ top: targetY, behavior: "smooth" });
        setTimeout(() => focusDestination(targetEl), 420);
    };

    // Intercept all internal hash links outside the nav dock and menu footer jump links
    document.addEventListener("click", (e) => {
        const link = e.target.closest('a[href^="#"]');
        if (!link || link.closest("#kjfNavDock") || link.hasAttribute("data-cat-link")) return;
        const href = link.getAttribute("href");
        if (!href) return;
        e.preventDefault();
        window.navigateToSection(href);
    });
}

/**
 * Pauses idle hero rotation animations cleanly once scrolled past the hero viewport.
 */
function setupHeroAnimationPause() {
    const heroEl = document.getElementById("heroSection");
    const sunSvg = document.querySelector(".hero-sun-svg");
    if (!heroEl || !sunSvg || typeof IntersectionObserver !== "function") return;

    const heroObserver = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                sunSvg.classList.toggle("is-offscreen", !entry.isIntersecting);
            }
        },
        { threshold: 0.02 }
    );
    heroObserver.observe(heroEl);
}

function setupSignatureShowcase() {
    if (!elements.kjfShowcaseRows || typeof SHOWCASE_SECTIONS === "undefined") return;

    elements.kjfShowcaseRows.innerHTML = renderSignatureShowcaseMarkup(SHOWCASE_SECTIONS);

    const wrap = elements.kjfShowcaseTimelineWrap;
    const svg = elements.kjfStringSvg;
    const trackPath = elements.kjfStringTrackPath;
    const activePath = elements.kjfStringActivePath;
    const nodesGroup = elements.kjfStringNodes;
    if (!wrap || !svg || !trackPath || !activePath || !nodesGroup) return;

    if (!activePath.getAttribute("stroke") && !activePath.style.stroke) {
        activePath.style.stroke = "#E59A3C";
    }

    let currentStringLength = 1800;

    function buildSerpentineStringPath() {
        const wrapRect = wrap.getBoundingClientRect();
        const anchors = Array.from(elements.kjfShowcaseRows.querySelectorAll("[data-string-anchor]"));
        if (!wrapRect.width || !wrapRect.height || !anchors.length) return currentStringLength;

        const w = Math.max(1, Math.round(wrapRect.width));
        const h = Math.max(1, Math.round(wrapRect.height));
        svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
        svg.setAttribute("width", String(w));
        svg.setAttribute("height", String(h));

        const points = anchors.map((anchor) => {
            const rect = anchor.getBoundingClientRect();
            return {
                x: rect.left - wrapRect.left + rect.width / 2,
                y: rect.top - wrapRect.top + rect.height / 2
            };
        });

        const startPoint = {
            x: points[0].x,
            y: Math.max(8, points[0].y - 52)
        };
        const endPoint = {
            x: points[points.length - 1].x,
            y: Math.min(h - 8, points[points.length - 1].y + 44)
        };

        let d = `M ${startPoint.x.toFixed(1)} ${startPoint.y.toFixed(1)} L ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
        for (let i = 0; i < points.length - 1; i++) {
            const p1 = points[i];
            const p2 = points[i + 1];
            const midY = (p1.y + p2.y) / 2;
            const mobileSway = Math.abs(p2.x - p1.x) < 40 ? (i % 2 === 0 ? -28 : 28) : 0;
            d += ` C ${(p1.x + mobileSway).toFixed(1)} ${midY.toFixed(1)}, ${(p2.x - mobileSway).toFixed(1)} ${midY.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
        }
        d += ` L ${endPoint.x.toFixed(1)} ${endPoint.y.toFixed(1)}`;

        trackPath.setAttribute("d", d);
        activePath.setAttribute("d", d);

        const ns = "http://www.w3.org/2000/svg";
        nodesGroup.innerHTML = "";
        points.forEach((pt, idx) => {
            const g = document.createElementNS(ns, "g");
            g.setAttribute("class", "kjf-string-node");
            g.setAttribute("data-node-index", String(idx));

            const halo = document.createElementNS(ns, "circle");
            halo.setAttribute("class", "kjf-string-node-halo");
            halo.setAttribute("cx", pt.x.toFixed(1));
            halo.setAttribute("cy", pt.y.toFixed(1));
            halo.setAttribute("r", "14");

            const ring = document.createElementNS(ns, "circle");
            ring.setAttribute("class", "kjf-string-node-ring");
            ring.setAttribute("cx", pt.x.toFixed(1));
            ring.setAttribute("cy", pt.y.toFixed(1));
            ring.setAttribute("r", "7");

            const core = document.createElementNS(ns, "circle");
            core.setAttribute("class", "kjf-string-node-core");
            core.setAttribute("cx", pt.x.toFixed(1));
            core.setAttribute("cy", pt.y.toFixed(1));
            core.setAttribute("r", "3.2");

            g.appendChild(halo);
            g.appendChild(ring);
            g.appendChild(core);
            nodesGroup.appendChild(g);
        });

        try {
            const measured = activePath.getTotalLength();
            if (Number.isFinite(measured) && measured > 0) {
                currentStringLength = measured;
            }
        } catch {
            currentStringLength = 1800;
        }
        return currentStringLength;
    }

    function applyStaticShowcaseState() {
        const len = buildSerpentineStringPath();
        activePath.style.strokeDasharray = "none";
        activePath.style.strokeDashoffset = "0";
        elements.kjfShowcaseRows.querySelectorAll(".kjf-sprite-orbit").forEach((sprite) => {
            const spreadScale = window.innerWidth >= 1200 ? 1.36 : (window.innerWidth < 720 ? 0.5 : 1);
            const tx = (parseFloat(sprite.dataset.tx) || 0) * spreadScale;
            const ty = (parseFloat(sprite.dataset.ty) || 0) * spreadScale;
            const rot = parseFloat(sprite.dataset.rot) || 0;
            const sc = parseFloat(sprite.dataset.scale) || 1;
            sprite.style.opacity = sprite.classList.contains("is-far") ? "0.85" : "1";
            sprite.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(${rot}deg) scale(${sc})`;
        });
        return len;
    }

    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (prefersReduced || !window.gsap || !window.ScrollTrigger) {
        applyStaticShowcaseState();
        window.kjfRefreshShowcase = function () {
            buildSerpentineStringPath();
        };
        return;
    }

    const { gsap, ScrollTrigger } = window;
    gsap.registerPlugin(ScrollTrigger);

    buildSerpentineStringPath();
    activePath.style.strokeDasharray = String(currentStringLength);
    activePath.style.strokeDashoffset = String(currentStringLength);

    ScrollTrigger.create({
        trigger: wrap,
        start: "top 72%",
        end: "bottom 78%",
        scrub: 0.6,
        invalidateOnRefresh: true,
        onUpdate(self) {
            const len = currentStringLength || 1;
            activePath.style.strokeDasharray = String(len);
            activePath.style.strokeDashoffset = (len * (1 - self.progress)).toFixed(2);
        }
    });

    const rows = Array.from(elements.kjfShowcaseRows.querySelectorAll(".kjf-showcase-row"));
    rows.forEach((row, idx) => {
        const heroImg = row.querySelector(".kjf-stage-hero-img");
        const sprites = Array.from(row.querySelectorAll(".kjf-sprite-orbit"));
        const headingTargets = row.querySelectorAll(".kjf-showcase-kicker, .kjf-showcase-title, .kjf-showcase-tagline");
        const dishPills = Array.from(row.querySelectorAll(".kjf-showcase-dish-pill"));

        if (heroImg) {
            gsap.fromTo(
                heroImg,
                {
                    y: 26,
                    rotation: idx % 2 === 0 ? -1.5 : 1.5,
                    scale: 0.95,
                    force3D: true
                },
                {
                    y: -10,
                    rotation: 0,
                    scale: 1.09,
                    force3D: true,
                    ease: "power2.out",
                    scrollTrigger: {
                        trigger: row,
                        start: "top 88%",
                        end: "center 48%",
                        scrub: 0.6,
                        invalidateOnRefresh: true
                    }
                }
            );
        }

        sprites.forEach((sprite) => {
            const rot = parseFloat(sprite.dataset.rot) || 0;
            const sc = parseFloat(sprite.dataset.scale) || 1;
            const targetOpacity = sprite.classList.contains("is-far") ? 0.85 : 1;
            const spreadFactor = () => (window.innerWidth >= 1200 ? 1.36 : (window.innerWidth < 720 ? 0.5 : 1));

            gsap.fromTo(
                sprite,
                {
                    x: 0,
                    y: 0,
                    rotation: 0,
                    scale: 0.35,
                    opacity: 0,
                    force3D: true
                },
                {
                    x: () => (parseFloat(sprite.dataset.tx) || 0) * spreadFactor(),
                    y: () => (parseFloat(sprite.dataset.ty) || 0) * spreadFactor(),
                    rotation: rot,
                    scale: sc,
                    opacity: targetOpacity,
                    force3D: true,
                    ease: "power2.out",
                    scrollTrigger: {
                        trigger: row,
                        start: "top 86%",
                        end: "center 45%",
                        scrub: 0.6,
                        invalidateOnRefresh: true
                    }
                }
            );
        });

        if (headingTargets.length) {
            gsap.from(headingTargets, {
                y: 18,
                opacity: 0,
                duration: 0.55,
                stagger: 0.08,
                ease: "power2.out",
                clearProps: "transform,opacity",
                scrollTrigger: {
                    trigger: row,
                    start: "top 82%",
                    toggleActions: "play none none none"
                }
            });
        }

        if (dishPills.length) {
            gsap.from(dishPills, {
                y: 14,
                opacity: 0,
                duration: 0.42,
                stagger: 0.025,
                ease: "power2.out",
                clearProps: "transform,opacity",
                scrollTrigger: {
                    trigger: row,
                    start: "top 78%",
                    toggleActions: "play none none none"
                }
            });
        }
    });

    let resizeRaf = 0;
    const scheduleRebuild = () => {
        if (resizeRaf) cancelAnimationFrame(resizeRaf);
        resizeRaf = requestAnimationFrame(() => {
            resizeRaf = 0;
            buildSerpentineStringPath();
            ScrollTrigger.refresh();
        });
    };

    window.kjfRefreshShowcase = function () {
        buildSerpentineStringPath();
        ScrollTrigger.refresh();
    };

    if (typeof ResizeObserver !== "undefined") {
        const ro = new ResizeObserver(scheduleRebuild);
        ro.observe(wrap);
    } else {
        window.addEventListener("resize", scheduleRebuild, { passive: true });
    }
    window.addEventListener("load", scheduleRebuild, { once: true });
}

function setupHorizontalSlideHints() {
    const configs = [
        { wrapId: "kjfCategoryDeckWrap", scrollerId: "categoryTabs", label: "Slide right to see more categories" },
        { wrapId: "degustationStepperWrap", scrollerId: "degustationSteps", label: "Slide right to see more house specials" }
    ];

    const updaters = [];

    configs.forEach(({ wrapId, scrollerId, label }) => {
        const wrap = document.getElementById(wrapId);
        const scroller = document.getElementById(scrollerId);
        if (!wrap || !scroller) return;

        let btn = wrap.querySelector(".kjf-slide-next-btn");
        if (!btn) {
            btn = document.createElement("button");
            btn.type = "button";
            btn.className = "kjf-slide-next-btn";
            btn.setAttribute("aria-label", label);
            btn.innerHTML = `
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="m9 18 6-6-6-6"></path>
                </svg>
            `;
            wrap.appendChild(btn);
        }

        const update = () => {
            const remaining = scroller.scrollWidth - scroller.clientWidth - scroller.scrollLeft;
            const canSlideRight = scroller.scrollWidth > scroller.clientWidth + 6 && remaining > 12;
            btn.classList.toggle("is-visible", canSlideRight);
            btn.setAttribute("aria-hidden", String(!canSlideRight));
            btn.tabIndex = canSlideRight ? 0 : -1;
        };

        btn.addEventListener("click", () => {
            const step = Math.max(180, Math.round(scroller.clientWidth * 0.68));
            scroller.scrollBy({ left: step, behavior: "smooth" });
        });

        scroller.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
        if (typeof ResizeObserver !== "undefined") {
            const ro = new ResizeObserver(() => requestAnimationFrame(update));
            ro.observe(scroller);
            ro.observe(wrap);
        }
        updaters.push(update);
        requestAnimationFrame(update);
    });

    window.addEventListener("resize", () => {
        updaters.forEach((fn) => requestAnimationFrame(fn));
    }, { passive: true });

    window.kjfRefreshSlideHints = () => {
        updaters.forEach((fn) => requestAnimationFrame(fn));
    };
}

// App Boot
window.addEventListener("DOMContentLoaded", () => {
    document.body.dataset.smoke = state.smokeMode;
    tandoorSmoke = new HeroVolumetricSmoke3D(elements.heroSmokeCanvas);
    emberSparks = new KJFEmberSparkBurst(document.getElementById("sparkCanvas"));
    setupEventListeners();
    setupEditorialNavbar();
    setupRouteTransitions();
    setupHeroAnimationPause();
    renderCombo(0, 1);
    updateCartUI();
    renderMenu();
    setupHorizontalSlideHints();
    setupSignatureShowcase();
    setupSmoothScrollTransitions();
    updateCustomerUI();
    verifyCustomerTokenOnBoot();
    checkBackendHealth();

    // Boot real-time live order tracking
    const initialTrackCode = localStorage.getItem("kjf_active_order_code") || "KJF-31075CC";
    if (elements.orderSearchId) elements.orderSearchId.value = initialTrackCode;
    if (elements.displayOrderId) elements.displayOrderId.textContent = initialTrackCode;
    fetchLiveOrderStatus(initialTrackCode, true);
    startLiveTrackerPolling(initialTrackCode);
});
