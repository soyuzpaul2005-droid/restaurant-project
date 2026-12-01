/**
 * KATHI JUNCTION (Barasat KJF) — MODULAR 3D ROUNDISH MENU UI COMPONENTS
 * Pure markup builders for Category Selector Cards, Sticky Jump Rail,
 * Editorial Category & Subsection Blocks, 3D Plated Dish Cards, and Quick-View Modal.
 */

import {
    CATEGORY_FALLBACK_IMAGES,
    resolveVerifiedProtein
} from "./menuData.js";

/**
 * Escapes unsafe HTML characters in dynamic strings.
 */
export function escapeHtml(str = "") {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

/**
 * Sanitizes and resolves image URLs with category-specific verified culinary fallbacks.
 */
export function resolveMenuImageUrl(url, categoryName = "KJF Special Rolls") {
    const fallback = CATEGORY_FALLBACK_IMAGES[categoryName] || CATEGORY_FALLBACK_IMAGES["KJF Special Rolls"];
    if (!url || typeof url !== "string") return fallback;
    const trimmed = url.trim();
    if (!trimmed || trimmed.includes("unsplash.com/photos/") || trimmed.includes("drive.google.com") || trimmed.includes("photo-1576107232684")) {
        return fallback;
    }
    return trimmed;
}

/**
 * Renders the circular Add (+) button or rounded [-] qty [+] stepper inside a card slot.
 */
export function renderDishActionControl(dishId, dishName = "dish", qty = 0, isAvailable = true) {
    const safeName = escapeHtml(dishName);
    if (isAvailable === false) {
        return `<span class="kjf-sold-out-pill" aria-disabled="true">Sold Out</span>`;
    }
    if (qty <= 0) {
        return `
            <button type="button" class="dish-add-btn kjf-plus-fab" onclick="window.quickAddToCart('${escapeHtml(dishId)}')" aria-label="Add ${safeName} to basket">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
                    <line x1="12" y1="5" x2="12" y2="19"></line>
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
            </button>
        `;
    }
    return `
        <div class="dish-qty-stepper kjf-qty-pill" role="group" aria-label="Quantity for ${safeName}">
            <button type="button" class="dish-qty-btn dish-qty-dec" onclick="window.adjustDishQtyFromCard('${escapeHtml(dishId)}', -1)" aria-label="Decrease quantity of ${safeName}">&minus;</button>
            <span class="dish-qty-count" aria-live="polite">${qty}</span>
            <button type="button" class="dish-qty-btn dish-qty-inc" onclick="window.adjustDishQtyFromCard('${escapeHtml(dishId)}', 1)" aria-label="Increase quantity of ${safeName}">+</button>
        </div>
    `;
}

/**
 * Renders verified dietary indicator pill without inventing unverified tags.
 */
function renderDietaryBadge(item) {
    const protein = resolveVerifiedProtein(item);
    if (protein === "veg") {
        return `<span class="kjf-diet-pill is-veg" title="Vegetarian"><span class="kjf-diet-dot" aria-hidden="true"></span>Veg</span>`;
    }
    if (protein === "mutton") {
        return `<span class="kjf-diet-pill is-mutton" title="Mutton"><span class="kjf-diet-dot" aria-hidden="true"></span>Mutton</span>`;
    }
    if (protein === "chicken") {
        return `<span class="kjf-diet-pill is-chicken" title="Chicken"><span class="kjf-diet-dot" aria-hidden="true"></span>Chicken</span>`;
    }
    return "";
}

/**
 * Renders the interactive Category Icon Cards (clicking any card opens only that category drawer).
 */
export function renderCategoryDeck(categories, countMap, openCategoryName = null) {
    const totalCount = Object.values(countMap).reduce((sum, n) => sum + n, 0);
    const fullMenuOpen = openCategoryName === "all";

    const cardsMarkup = [
        `
        <button type="button"
            class="kjf-cat-card cat-tab ${fullMenuOpen ? "active" : ""}"
            data-category="all"
            data-cat-id="all"
            aria-controls="menuPopupDrawer"
            aria-expanded="${fullMenuOpen ? "true" : "false"}">
            <div class="kjf-cat-orb-wrap">
                <img src="${escapeHtml(categories[0]?.repImageUrl || CATEGORY_FALLBACK_IMAGES["KJF Special Rolls"])}" alt="" width="120" height="120" class="kjf-cat-orb-img" loading="eager" decoding="async">
            </div>
            <div class="kjf-cat-card-info">
                <span class="kjf-cat-name">FULL MENU</span>
                <span class="kjf-cat-count">${totalCount} dishes</span>
            </div>
            <span class="kjf-cat-chevron" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
            </span>
        </button>
        `,
        ...categories.map((cat) => {
            const count = countMap[cat.categoryName] || 0;
            const isOpen = openCategoryName === cat.categoryName;
            const displayLabel = (cat.shortLabel || cat.categoryName).toUpperCase();
            return `
            <button type="button"
                class="kjf-cat-card cat-tab ${isOpen ? "active" : ""}"
                data-category="${escapeHtml(cat.categoryName)}"
                data-cat-id="${escapeHtml(cat.id)}"
                aria-controls="menuPopupDrawer"
                aria-expanded="${isOpen ? "true" : "false"}">
                <div class="kjf-cat-orb-wrap">
                    <img src="${escapeHtml(cat.repImageUrl)}" alt="${escapeHtml(cat.categoryName)}" width="120" height="120" class="kjf-cat-orb-img" loading="lazy" decoding="async" onerror="this.onerror=null; this.src='${escapeHtml(CATEGORY_FALLBACK_IMAGES[cat.categoryName] || CATEGORY_FALLBACK_IMAGES["KJF Special Rolls"])}';">
                </div>
                <div class="kjf-cat-card-info">
                    <span class="kjf-cat-name">${escapeHtml(displayLabel)}</span>
                    <span class="kjf-cat-count">${count} ${count === 1 ? "dish" : "dishes"}</span>
                </div>
                <span class="kjf-cat-chevron" aria-hidden="true">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                </span>
            </button>
            `;
        })
    ];

    return cardsMarkup.join("");
}

/**
 * Renders the single-category popup drawer content (header with Close × + filtered dishes).
 */
export function renderPopupDrawerMarkup(categories, openCategoryName, filteredItems, getQtyFn, isSearchOrDietFiltered = false) {
    const matchedCat = categories.find((c) => c.categoryName === openCategoryName);
    const isFullOrFilter = !matchedCat;
    const targetCategories = matchedCat ? [matchedCat] : categories;

    const headerKicker = matchedCat
        ? matchedCat.tagline
        : (isSearchOrDietFiltered ? "LIVE FILTER RESULTS" : "COMPLETE KJF REPERTOIRE");
    const headerTitle = matchedCat
        ? matchedCat.categoryName
        : (isSearchOrDietFiltered ? "Matching Dishes" : "Full Kathi Junction Menu");
    const headerSub = matchedCat
        ? matchedCat.description
        : `${filteredItems.length} ${filteredItems.length === 1 ? "dish" : "dishes"} available to order`;

    const sectionsHtml = renderMenuSectionsMarkup(
        targetCategories,
        filteredItems,
        getQtyFn,
        isFullOrFilter && isSearchOrDietFiltered
    );

    return `
        <div class="kjf-drawer-head">
            <div class="kjf-drawer-head-copy">
                <span class="kjf-category-tagline">${escapeHtml(headerKicker)}</span>
                <div class="kjf-drawer-title-row">
                    <h3 class="kjf-drawer-title">${escapeHtml(headerTitle)}</h3>
                    <span class="kjf-category-badge">${filteredItems.length} ${filteredItems.length === 1 ? "dish" : "dishes"}</span>
                </div>
                <p class="kjf-drawer-sub">${escapeHtml(headerSub)}</p>
            </div>
            <button type="button" class="kjf-drawer-close-btn" id="closeMenuDrawerBtn" aria-label="Close category menu drawer">&times;</button>
        </div>
        <div class="kjf-drawer-body">
            ${sectionsHtml}
        </div>
    `;
}

/**
 * Renders Part 3: Scroll-Animated Exploding 3D Food Showcase (zero prices, zero Add-to-Cart buttons).
 */
export function renderSignatureShowcaseMarkup(sections) {
    return sections.map((sec, idx) => {
        const isRightVisual = sec.layoutSide === "right";
        const isCompactRolls = sec.dishes.length > 10;

        const spritesMarkup = sec.sprites.map((sp, sIdx) => `
            <div
                class="kjf-sprite-orbit is-${escapeHtml(sp.layer)}"
                data-tx="${sp.tx}"
                data-ty="${sp.ty}"
                data-rot="${sp.rot}"
                data-scale="${sp.scale}"
                aria-hidden="true">
                <img
                    src="${escapeHtml(sp.src)}"
                    alt=""
                    aria-hidden="true"
                    width="148"
                    height="148"
                    loading="eager"
                    decoding="async"
                    class="kjf-explode-sprite"
                    style="--sp-delay: ${(sIdx * 0.37).toFixed(2)}s; --sp-dur: ${(2.5 + (sIdx % 4) * 0.42).toFixed(2)}s;">
            </div>
        `).join("");

        const dishesListMarkup = sec.dishes.map((dishName, dIdx) => `
            <li class="kjf-showcase-dish-pill" style="--dish-i: ${dIdx};">
                <span class="kjf-showcase-dot" aria-hidden="true"></span>
                <span>${escapeHtml(dishName)}</span>
            </li>
        `).join("");

        return `
            <article class="kjf-showcase-row ${isRightVisual ? "is-visual-right" : "is-visual-left"}"
                id="showcase-${escapeHtml(sec.id)}"
                data-showcase-index="${idx}"
                aria-labelledby="showcase-title-${escapeHtml(sec.id)}">

                <div class="kjf-showcase-visual-col">
                    <div class="kjf-showcase-anchor" data-string-anchor="${idx}" aria-hidden="true"></div>
                    <div class="kjf-stage-3d ${sec.isBeverageSection ? "is-chai-stage" : ""}">
                        <div class="kjf-stage-ambient-glow" aria-hidden="true"></div>
                        <div class="kjf-stage-real-smoke" aria-hidden="true">
                            <img src="./assets/showcase/sprite-real-smoke.png" alt="" width="400" height="400" loading="eager" decoding="async" class="kjf-smoke-wisp kjf-smoke-wisp-a">
                            <img src="./assets/showcase/sprite-real-smoke.png" alt="" width="400" height="400" loading="eager" decoding="async" class="kjf-smoke-wisp kjf-smoke-wisp-b">
                        </div>
                        ${sec.isBeverageSection ? `
                            <div class="kjf-chai-steam-overlay" aria-hidden="true">
                                <span></span><span></span><span></span>
                            </div>
                        ` : ""}
                        ${spritesMarkup}
                        <img
                            src="${escapeHtml(sec.heroImage)}"
                            alt="${escapeHtml(sec.heroAlt)}"
                            width="900"
                            height="900"
                            loading="eager"
                            decoding="sync"
                            class="kjf-stage-hero-img">
                    </div>
                </div>

                <div class="kjf-showcase-text-col">
                    <div class="kjf-showcase-meta">
                        <span class="kjf-showcase-index">${escapeHtml(sec.indexLabel)}</span>
                        <span class="kjf-showcase-kicker">${escapeHtml(sec.kicker)}</span>
                    </div>
                    <h3 class="kjf-showcase-title" id="showcase-title-${escapeHtml(sec.id)}">${escapeHtml(sec.title)}</h3>
                    ${sec.tagline ? `<p class="kjf-showcase-tagline">&ldquo;${escapeHtml(sec.tagline)}&rdquo;</p>` : ""}

                    <ul class="kjf-showcase-dish-list ${isCompactRolls ? "is-multi-col" : ""}" aria-label="${escapeHtml(sec.title)} signature dishes">
                        ${dishesListMarkup}
                    </ul>
                </div>
            </article>
        `;
    }).join("");
}

/**
 * Renders a single 3D elevated roundish food card with circular floating plate showcase.
 */
export function renderDishCard(item, idx = 0, cartQty = 0) {
    const imgSrc = resolveMenuImageUrl(item.imageUrl, item.categoryName);
    const fallbackImg = CATEGORY_FALLBACK_IMAGES[item.categoryName] || CATEGORY_FALLBACK_IMAGES["KJF Special Rolls"];
    const safeName = escapeHtml(item.name);
    const safeCat = escapeHtml(item.categoryName);
    const isUnconfirmedPrice = item.priceConfirmed === false;
    const isUnavailable = item.isAvailable === false;
    const isBeverage = item.categoryName === "Tea & Coffee";

    const priceMarkup = isUnconfirmedPrice
        ? `<div class="kjf-price-stack">
               <span class="kjf-dish-price">₹${Number(item.price)}<sup class="kjf-price-star" title="Provisional price — confirm before publishing">*</sup></span>
               <span class="kjf-price-pending-pill">Confirm Price</span>
           </div>`
        : `<div class="kjf-price-stack">
               <span class="kjf-dish-price">₹${Number(item.price)}</span>
               <span class="kjf-dish-kcal">${escapeHtml(item.calories || "Freshly made")}</span>
           </div>`;

    return `
        <article class="dish-card kjf-dish-card ${isUnavailable ? "is-out-of-stock" : ""}"
            data-id="${escapeHtml(item.id)}"
            data-category="${safeCat}"
            style="--card-stagger: ${Math.min(idx, 12)};">

            <div class="kjf-card-top-badges">
                ${renderDietaryBadge(item)}
                ${item.isChefSpecial ? `<span class="kjf-special-pill">&#10022; Special</span>` : ""}
            </div>

            <button type="button"
                class="kjf-plate-trigger"
                onclick="window.openCustomizationStudio('${escapeHtml(item.id)}')"
                aria-label="Inspect ${safeName}">
                <div class="kjf-plate-rim">
                    <div class="kjf-plate-well">
                        <img
                            src="${escapeHtml(imgSrc)}"
                            alt="${safeName}"
                            class="kjf-plate-img"
                            width="360"
                            height="360"
                            loading="${idx < 6 ? "eager" : "lazy"}"
                            decoding="async"
                            onerror="this.onerror=null; this.src='${escapeHtml(fallbackImg)}';">
                    </div>
                </div>
            </button>

            <div class="kjf-dish-content">
                <div class="kjf-dish-eyebrow">
                    <span>${escapeHtml(item.subsection || item.categoryName)}</span>
                    ${!isUnavailable && !isBeverage ? `
                        <button type="button" class="kjf-customize-link" onclick="window.openCustomizationStudio('${escapeHtml(item.id)}')">
                            Customize
                        </button>
                    ` : ""}
                </div>

                <h3 class="kjf-dish-title">
                    <button type="button" class="kjf-title-btn" onclick="window.openCustomizationStudio('${escapeHtml(item.id)}')">
                        ${safeName}
                    </button>
                </h3>

                <p class="kjf-dish-desc">${escapeHtml(item.description)}</p>

                <div class="kjf-dish-footer">
                    ${priceMarkup}
                    <div class="dish-action-slot kjf-card-action" data-dish-id="${escapeHtml(item.id)}" data-dish-name="${safeName}">
                        ${renderDishActionControl(item.id, item.name, cartQty, item.isAvailable)}
                    </div>
                </div>
            </div>
        </article>
    `;
}

/**
 * Renders all visible category sections (and subsections like Regular Rolls vs Gravy Rolls).
 */
export function renderMenuSectionsMarkup(categories, filteredItems, getQtyFn, isFiltered = false) {
    if (!filteredItems || filteredItems.length === 0) {
        return `
            <div class="kjf-empty-state" role="status">
                <div class="kjf-empty-orb" aria-hidden="true">🍽️</div>
                <h3 class="kjf-empty-title">No dishes match those filters</h3>
                <p class="kjf-empty-desc">
                    Try searching for Afghani Roll, Tikka Kebab, Seekh, Shawarma, Momos, Fries, or Masala Chai — or clear all filters to explore all 47 dishes.
                </p>
                <button type="button" class="kjf-pill-cta-btn" onclick="window.resetMenuFilters()">
                    Reset All Filters
                </button>
            </div>
        `;
    }

    const blocks = [];
    for (const cat of categories) {
        const catItems = filteredItems.filter((item) => item.categoryName === cat.categoryName);
        if (catItems.length === 0) continue;

        let innerGridMarkup = "";
        if (cat.subsections && cat.subsections.length > 0 && !isFiltered) {
            const subBlocks = cat.subsections.map((sub) => {
                const subItems = catItems.filter((i) => (i.subsection || "Regular Rolls") === sub.title);
                if (subItems.length === 0) return "";
                return `
                    <div class="kjf-subsection" id="sub-${escapeHtml(sub.id)}">
                        <div class="kjf-subsection-head">
                            <div>
                                <h4 class="kjf-subsection-title">${escapeHtml(sub.title)}</h4>
                                <p class="kjf-subsection-sub">${escapeHtml(sub.subtitle)}</p>
                            </div>
                            <span class="kjf-subsection-count">${subItems.length} items</span>
                        </div>
                        <div class="kjf-dish-grid">
                            ${subItems.map((item, idx) => renderDishCard(item, idx, getQtyFn(item.id))).join("")}
                        </div>
                    </div>
                `;
            });
            innerGridMarkup = subBlocks.join("");
        } else {
            innerGridMarkup = `
                <div class="kjf-dish-grid">
                    ${catItems.map((item, idx) => renderDishCard(item, idx, getQtyFn(item.id))).join("")}
                </div>
            `;
        }

        blocks.push(`
            <section class="kjf-category-section"
                id="cat-${escapeHtml(cat.id)}"
                data-category-section="${escapeHtml(cat.categoryName)}"
                data-cat-id="${escapeHtml(cat.id)}"
                aria-labelledby="cat-heading-${escapeHtml(cat.id)}">
                <header class="kjf-category-header">
                    <div class="kjf-category-header-main">
                        <span class="kjf-category-tagline">${escapeHtml(cat.tagline)}</span>
                        <div class="kjf-category-title-row">
                            <h3 class="kjf-category-title" id="cat-heading-${escapeHtml(cat.id)}">${escapeHtml(cat.categoryName)}</h3>
                            <span class="kjf-category-badge">${catItems.length} ${catItems.length === 1 ? "dish" : "dishes"}</span>
                        </div>
                        <p class="kjf-category-desc">${escapeHtml(cat.description)}</p>
                        ${cat.notice ? `<p class="kjf-category-notice">Note: ${escapeHtml(cat.notice)}</p>` : ""}
                    </div>
                </header>
                ${innerGridMarkup}
            </section>
        `);
    }

    return blocks.join("");
}

/**
 * Renders the Reference-3 inspired split-pane 3D Quick-View & Customization Modal.
 */
export function renderCustomModalContent(dish, addons, customState) {
    const imgSrc = resolveMenuImageUrl(dish.imageUrl, dish.categoryName);
    const fallbackImg = CATEGORY_FALLBACK_IMAGES[dish.categoryName] || CATEGORY_FALLBACK_IMAGES["KJF Special Rolls"];
    const safeName = escapeHtml(dish.name);
    const isBeverage = dish.categoryName === "Tea & Coffee";
    const spiceChoices = isBeverage
        ? ["Classic House Brew", "Less Sugar", "Strong Ginger / Extra Hot"]
        : ["Mild", "Medium Spicy (KJF Recommended)", "Extra Fiery Mirch"];

    const addonCards = addons.map((addon) => `
        <button type="button"
            class="kjf-custom-addon-pill addon-card"
            data-addon-id="${escapeHtml(addon.id)}"
            data-price="${Number(addon.price)}"
            aria-pressed="false"
            onclick="window.toggleAddon(this, '${escapeHtml(addon.id)}', ${Number(addon.price)}, '${escapeHtml(addon.name)}')">
            <span class="addon-info">
                <input type="checkbox" id="addon_${escapeHtml(addon.id)}" tabindex="-1" hidden>
                <span class="kjf-custom-radio-dot" aria-hidden="true"></span>
                <span class="addon-name">${escapeHtml(addon.name)}</span>
            </span>
            <span class="addon-price">+₹${Number(addon.price)}</span>
        </button>
    `).join("");

    return `
        <div class="kjf-custom-modal-shell">
            <button type="button" class="close-modal-btn kjf-custom-close" onclick="window.closeCustomizationStudio()" aria-label="Close customization dialog">&times;</button>

            <div class="kjf-custom-visual-pane">
                <div class="kjf-custom-plate-glow" aria-hidden="true"></div>
                <div class="kjf-custom-plate-frame">
                    <img src="${escapeHtml(imgSrc)}"
                        alt="${safeName}"
                        class="kjf-custom-plate-img"
                        width="420"
                        height="420"
                        onerror="this.onerror=null; this.src='${escapeHtml(fallbackImg)}';">
                </div>
                <div class="kjf-custom-meta-pills">
                    ${renderDietaryBadge(dish)}
                    <span class="kjf-custom-meta-chip">${escapeHtml(dish.calories || "Hot & Fresh")}</span>
                    ${dish.pairing ? `<span class="kjf-custom-meta-chip">Pairs w/ ${escapeHtml(dish.pairing)}</span>` : ""}
                </div>
            </div>

            <div class="kjf-custom-details-pane">
                <span class="kjf-custom-kicker">${escapeHtml(dish.subsection || dish.categoryName)}</span>
                <h1 class="kjf-custom-title" id="customDishTitle">${safeName}</h1>
                <p class="kjf-custom-desc">${escapeHtml(dish.description)}</p>
                ${dish.priceConfirmed === false ? `<p class="kjf-custom-price-warn">Provisional rate shown (₹${Number(dish.price)}). Confirm with outlet if needed.</p>` : ""}

                <div class="kjf-custom-section-label">${isBeverage ? "Brew Preference" : "Choose Heat Level"}</div>
                <div class="kjf-custom-spice-row">
                    ${spiceChoices.map((lvl, i) => `
                        <button type="button"
                            class="kjf-custom-spice-pill spice-choice-btn ${i === (isBeverage ? 0 : 1) ? "active" : ""}"
                            onclick="window.selectSpiceLevel(this, '${escapeHtml(lvl)}')">
                            ${escapeHtml(lvl)}
                        </button>
                    `).join("")}
                </div>

                <div class="kjf-custom-section-label">${isBeverage ? "Optional Sides & Add-ons" : "Extra Add-ons"}</div>
                <div class="kjf-custom-addon-grid">
                    ${addonCards}
                </div>

                <div class="kjf-custom-bottom-bar">
                    <div class="kjf-modal-stepper" role="group" aria-label="Quantity selector">
                        <button type="button" class="kjf-modal-step-btn" onclick="window.adjustCustomModalQty(-1)" aria-label="Decrease quantity">&minus;</button>
                        <span id="customModalQtyValue" class="kjf-modal-step-val">${Number(customState?.qty || 1)}</span>
                        <button type="button" class="kjf-modal-step-btn" onclick="window.adjustCustomModalQty(1)" aria-label="Increase quantity">+</button>
                    </div>
                    <button type="button" class="kjf-modal-add-cta" onclick="window.addCustomizedItemToCart()">
                        <span>Add to Basket</span>
                        <strong id="customDishPricePreview">₹${Number(dish.price) * Number(customState?.qty || 1)}</strong>
                    </button>
                </div>
            </div>
        </div>
    `;
}
