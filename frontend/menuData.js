/**
 * KATHI JUNCTION (Barasat KJF) — AUTHORITATIVE MENU DATA MODULE
 * Single source of truth for the redesigned Menu Section categories, subsections,
 * dietary protein classifications, photography URLs, and provisional beverage prices.
 */

export const CATEGORY_FALLBACK_IMAGES = {
    "KJF Special Rolls": "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/25/Chicken_Kathi_Roll_%285646735923%29.jpg/960px-Chicken_Kathi_Roll_%285646735923%29.jpg",
    "Kebabs & Tikkas": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3a/Chicken_Tikka_1.jpg/960px-Chicken_Tikka_1.jpg",
    "Seekh Kebabs": "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/Indian_Chicken_Seekh_Kebab.jpg/960px-Indian_Chicken_Seekh_Kebab.jpg",
    "Shawarma": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Chicken_Shawarma_Wrap_-_Lavash_2024-09-11.jpg/960px-Chicken_Shawarma_Wrap_-_Lavash_2024-09-11.jpg",
    "Momos": "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/11/Steamed_momos_-_Tibetan_cuisine.jpg/960px-Steamed_momos_-_Tibetan_cuisine.jpg",
    "French Fries": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/95/Plate_of_chips_at_the_Chalet_Cafe%2C_Cowfold%2C_West_Sussex%2C_England.jpg/960px-Plate_of_chips_at_the_Chalet_Cafe%2C_Cowfold%2C_West_Sussex%2C_England.jpg",
    "Tea & Coffee": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/Masala_Chai.JPG/960px-Masala_Chai.JPG"
};

/**
 * Editable provisional prices for Tea & Coffee where printed menu pricing was partially blurred/unconfirmed.
 * Stored separately so outlet managers can confirm or update beverage pricing in one place before publishing.
 */
export const BEVERAGE_PROVISIONAL_PRICES = {
    "tea-7": 20, // Exotic Flavoured Tea (Herbal)
    "coffee-1": 25, // Coffee
    "tea-5": 15, // Darjeeling Tea (Herbal)
    "tea-6": 15, // Green Tea (Herbal)
    "tea-1": 10, // Masala Tea (Milk)
    "tea-2": 10, // Lemon Masala Tea
    "tea-3": 10, // Liquor Tea
    "tea-4": 10 // Milk Tea (Powder Milk)
};

/**
 * Ordered 7 main categories displayed in navigation cards, sticky jump bar, and category sections.
 */
export const MENU_CATEGORIES = [
    {
        id: "rolls",
        slug: "kjf-special-rolls",
        categoryName: "KJF Special Rolls",
        shortLabel: "Special Rolls",
        tagline: "WRAPPED WITH FLAVOUR",
        description: "Flaky hot-tawa parathas packed with charcoal-grilled chicken, seekh skewers, and signature house sauces.",
        repImageUrl: CATEGORY_FALLBACK_IMAGES["KJF Special Rolls"],
        subsections: [
            {
                id: "regular-rolls",
                title: "Regular Rolls",
                subtitle: "Crisp tawa parathas rolled hot to order"
            },
            {
                id: "gravy-rolls",
                title: "Gravy Rolls",
                subtitle: "Heaped with rich simmered tikka, malai & Afghani gravy"
            }
        ]
    },
    {
        id: "kebabs",
        slug: "kebabs-tikkas",
        categoryName: "Kebabs & Tikkas",
        shortLabel: "Kebabs & Tikkas",
        tagline: "STRAIGHT FROM THE COALS",
        description: "Juicy boneless skewers brushed with desi ghee, roasted over glowing charcoal and served with mint chutney.",
        repImageUrl: CATEGORY_FALLBACK_IMAGES["Kebabs & Tikkas"]
    },
    {
        id: "seekh",
        slug: "seekh-kebabs",
        categoryName: "Seekh Kebabs",
        shortLabel: "Seekh Kebabs",
        tagline: "GRILLED TO PERFECTION",
        description: "Hand-minced aromatic skewers blistered over open coal embers for unmistakable smokehouse richness.",
        repImageUrl: CATEGORY_FALLBACK_IMAGES["Seekh Kebabs"]
    },
    {
        id: "shawarma",
        slug: "shawarma",
        categoryName: "Shawarma",
        shortLabel: "Shawarma",
        tagline: "SLOW-CARVED MEDITERRANEAN",
        description: "Shaved rotisserie spiced chicken layered with pickled veggies and velvety house garlic toum.",
        repImageUrl: CATEGORY_FALLBACK_IMAGES["Shawarma"]
    },
    {
        id: "momos",
        slug: "momos",
        categoryName: "Momos",
        shortLabel: "Momos",
        tagline: "STEAMING HOT DUMPLINGS",
        description: "Delicate pleated pockets steamed fresh and paired with KJF's fiery roasted red chili-garlic dip.",
        repImageUrl: CATEGORY_FALLBACK_IMAGES["Momos"]
    },
    {
        id: "fries",
        slug: "french-fries",
        categoryName: "French Fries",
        shortLabel: "French Fries",
        tagline: "GOLDEN STREET CRISP",
        description: "Crisp-fried potato batons served piping hot — classic sea salted, dusted fiery peri peri, or cheese-loaded.",
        repImageUrl: CATEGORY_FALLBACK_IMAGES["French Fries"]
    },
    {
        id: "beverages",
        slug: "tea-coffee",
        categoryName: "Tea & Coffee",
        shortLabel: "Tea & Coffee",
        tagline: "CHAI GARAM • BREWED FRESH",
        description: "Single-estate Darjeeling infusions, herbal brews, frosted lemon tea, kadak masala chai, and whisked coffee.",
        notice: "Provisional beverage rates shown — confirm current outlet price before final print/publish.",
        repImageUrl: CATEGORY_FALLBACK_IMAGES["Tea & Coffee"]
    }
];

/**
 * Reconciles backend DB / footer category names onto the 7 structured UI menu sections.
 */
export function normalizeDishCategory(rawCategoryName = "", itemName = "", itemId = "") {
    const c = String(rawCategoryName || "").trim().toLowerCase();
    const n = String(itemName || "").trim().toLowerCase();
    const id = String(itemId || "").trim().toLowerCase();

    if (c === "seekh kebab" || c === "seekh kebabs") return "Seekh Kebabs";
    if (c === "momos & fries" || c === "momos and fries") {
        if (id.startsWith("fries-") || n.includes("fries")) return "French Fries";
        return "Momos";
    }
    if (c === "momos") return "Momos";
    if (c === "french fries" || c === "fries") return "French Fries";
    if (c === "kjf special rolls") return "KJF Special Rolls";
    if (c === "kebabs & tikkas") return "Kebabs & Tikkas";
    if (c === "shawarma") return "Shawarma";
    if (c === "tea & coffee") return "Tea & Coffee";

    const match = MENU_CATEGORIES.find((cat) => cat.categoryName.toLowerCase() === c);
    return match ? match.categoryName : (rawCategoryName || "KJF Special Rolls");
}

/**
 * Reconciles dish name aliases so backend records sync smoothly with printed menu labels.
 */
export function resolveMenuItemKey(itemName = "") {
    const key = String(itemName || "").trim().toLowerCase();
    if (key === "chef special (6 pcs)" || key === "chef special kebab (6 pcs)") return "chef special kebab (6 pcs)";
    if (key === "chicken seekh" || key === "chicken seekh kebab") return "chicken seekh kebab";
    if (key === "mutton seekh" || key === "mutton seekh kebab") return "mutton seekh kebab";
    return key;
}

/**
 * Resolves verified dietary classification ("veg" | "chicken" | "mutton" | null) only from verified attributes.
 */
export function resolveVerifiedProtein(item) {
    if (!item) return null;
    if (item.proteinType === "veg" || item.isVegetarian === true) return "veg";
    if (item.proteinType === "mutton") return "mutton";
    if (item.proteinType === "chicken") return "chicken";
    const text = `${item.name || ""} ${item.description || ""}`.toLowerCase();
    if (text.includes("mutton")) return "mutton";
    if (text.includes("chicken")) return "chicken";
    return null;
}

/**
 * Full 47-item Kathi Junction menu matching the exact category hierarchy and printed order.
 */
export const KJF_MENU_ITEMS = [
    // =========================================================================
    // 1. KJF SPECIAL ROLLS — REGULAR ROLLS (18)
    // =========================================================================
    {
        id: "roll-13",
        name: "Afghani Roll",
        categoryName: "KJF Special Rolls",
        subsection: "Regular Rolls",
        proteinType: "chicken",
        price: 115,
        priceConfirmed: true,
        description: "Royal cashew-butter marinated charcoal chicken wrapped hot with sliced red onions in crisp paratha.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/Afghani_Malai_Chicken_Tikka.jpg/960px-Afghani_Malai_Chicken_Tikka.jpg",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "460 kcal",
        spiceLevel: "Creamy Afghani",
        pairing: "Darjeeling Tea"
    },
    {
        id: "roll-6",
        name: "Achari Roll",
        categoryName: "KJF Special Rolls",
        subsection: "Regular Rolls",
        proteinType: "chicken",
        price: 110,
        priceConfirmed: true,
        description: "Tender tandoori chicken infused with tangy mustard pickle masala and crunchy street slaw.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a8/Chicken-kathi-roll-recipe.jpg/960px-Chicken-kathi-roll-recipe.jpg",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "370 kcal",
        spiceLevel: "Tangy & Spiced",
        pairing: "Lemon Masala Tea"
    },
    {
        id: "roll-4",
        name: "Tikka Roll",
        categoryName: "KJF Special Rolls",
        subsection: "Regular Rolls",
        proteinType: "chicken",
        price: 105,
        priceConfirmed: true,
        description: "Classic smoky red charcoal chicken tikka rolled with pickled onions and bright mint chutney.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/25/Chicken_Kathi_Roll_%285646735923%29.jpg/960px-Chicken_Kathi_Roll_%285646735923%29.jpg",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "390 kcal",
        spiceLevel: "Classic Spiced",
        pairing: "Masala Tea (Milk)"
    },
    {
        id: "roll-7",
        name: "Malai Roll",
        categoryName: "KJF Special Rolls",
        subsection: "Regular Rolls",
        proteinType: "chicken",
        price: 110,
        priceConfirmed: true,
        description: "Velvety cream and cashew-marinated chicken morsels folded into flaky golden-griddled paratha.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Chicken_Malai_Tikka.JPG/960px-Chicken_Malai_Tikka.JPG",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "450 kcal",
        spiceLevel: "Rich & Mild",
        pairing: "Coffee"
    },
    {
        id: "roll-8",
        name: "Hariyali Roll",
        categoryName: "KJF Special Rolls",
        subsection: "Regular Rolls",
        proteinType: "chicken",
        price: 110,
        priceConfirmed: true,
        description: "Garden-fresh mint, cilantro, and green chili roasted chicken tucked inside a warm crisp wrap.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Chicken_Seekh_kabab_%26_Hariyali_Tikka.jpg/960px-Chicken_Seekh_kabab_%26_Hariyali_Tikka.jpg",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "360 kcal",
        spiceLevel: "Herbal Green",
        pairing: "Green Tea (Herbal)"
    },
    {
        id: "roll-14",
        name: "BBQ Roll",
        categoryName: "KJF Special Rolls",
        subsection: "Regular Rolls",
        proteinType: "chicken",
        price: 115,
        priceConfirmed: true,
        description: "Smoky hickory barbecue-glazed chicken with caramelized onions and house pepper mayo.",
        imageUrl: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "430 kcal",
        spiceLevel: "Smoky Sweet",
        pairing: "Coffee"
    },
    {
        id: "roll-9",
        name: "Peri Peri Roll",
        categoryName: "KJF Special Rolls",
        subsection: "Regular Rolls",
        proteinType: "chicken",
        price: 110,
        priceConfirmed: true,
        description: "Fiery African peri-peri spiced grilled chicken tossed with crunchy peppers and garlic crema.",
        imageUrl: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "420 kcal",
        spiceLevel: "Fiery Peri-Peri",
        pairing: "Lemon Masala Tea"
    },
    {
        id: "roll-1",
        name: "Butter Chicken Roll",
        categoryName: "KJF Special Rolls",
        subsection: "Regular Rolls",
        proteinType: "chicken",
        price: 99,
        priceConfirmed: true,
        description: "All-time crowd favourite: succulent tandoori chicken simmered in signature buttery makhani sauce.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/Chicken_makhani.jpg/960px-Chicken_makhani.jpg",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "420 kcal",
        spiceLevel: "Mild & Creamy",
        pairing: "Masala Tea (Milk)"
    },
    {
        id: "roll-10",
        name: "Dry Chilli Chicken Roll",
        categoryName: "KJF Special Rolls",
        subsection: "Regular Rolls",
        proteinType: "chicken",
        price: 110,
        priceConfirmed: true,
        description: "Kolkata street-style wok-tossed chilli chicken with soy, roasted garlic, and crisp bell peppers.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Chicken_Chilli_1.jpg/960px-Chicken_Chilli_1.jpg",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "430 kcal",
        spiceLevel: "Zesty Indo-Chinese",
        pairing: "Liquor Tea"
    },
    {
        id: "roll-16",
        name: "Chicken Schezwan Roll",
        categoryName: "KJF Special Rolls",
        subsection: "Regular Rolls",
        proteinType: "chicken",
        price: 120,
        priceConfirmed: true,
        description: "Bold Sichuan pepper & red chili tossed crispy chicken finished with spring onions on flaky paratha.",
        imageUrl: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "440 kcal",
        spiceLevel: "Schezwan Heat",
        pairing: "Lemon Masala Tea"
    },
    {
        id: "roll-2",
        name: "Chicken Cheese Roll",
        categoryName: "KJF Special Rolls",
        subsection: "Regular Rolls",
        proteinType: "chicken",
        price: 99,
        priceConfirmed: true,
        description: "Charcoal-seared chicken overloaded with molten cheddar cheese and spiced KJF dressing.",
        imageUrl: "https://images.unsplash.com/photo-1771268494481-cc301a1b7505?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "480 kcal",
        spiceLevel: "Cheesy Mild",
        pairing: "Peri Peri French Fries"
    },
    {
        id: "roll-15",
        name: "Chicken Seekh Roll",
        categoryName: "KJF Special Rolls",
        subsection: "Regular Rolls",
        proteinType: "chicken",
        price: 115,
        priceConfirmed: true,
        description: "Freshly skewered minced chicken seekh kebab wrapped straight off embers with house mint chutney.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/Indian_Chicken_Seekh_Kebab.jpg/960px-Indian_Chicken_Seekh_Kebab.jpg",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "410 kcal",
        spiceLevel: "Seekh Spiced",
        pairing: "Masala Tea (Milk)"
    },
    {
        id: "roll-18",
        name: "Mutton Seekh Roll",
        categoryName: "KJF Special Rolls",
        subsection: "Regular Rolls",
        proteinType: "mutton",
        price: 170,
        priceConfirmed: true,
        description: "Prime spiced minced mutton charcoal-grilled to smoky perfection and wrapped with lime-kissed onions.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/Shami_kebab_again.jpg/960px-Shami_kebab_again.jpg",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "510 kcal",
        spiceLevel: "Royal Mutton",
        pairing: "Darjeeling Tea (Herbal)"
    },
    {
        id: "roll-17",
        name: "Crispy Chicken Roll (Tossed)",
        categoryName: "KJF Special Rolls",
        subsection: "Regular Rolls",
        proteinType: "chicken",
        price: 120,
        priceConfirmed: true,
        description: "Golden crunchy chicken strips tossed in signature sweet-spicy KJF glaze and creamy slaw.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c4/Nirulas_kathi_roll_meal_onboard_IndiGo_airline.jpg/960px-Nirulas_kathi_roll_meal_onboard_IndiGo_airline.jpg",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "470 kcal",
        spiceLevel: "Crispy Crunch",
        pairing: "Coffee"
    },
    {
        id: "roll-11",
        name: "Chicken Tikka Taj Roll",
        categoryName: "KJF Special Rolls",
        subsection: "Regular Rolls",
        proteinType: "chicken",
        price: 110,
        priceConfirmed: true,
        description: "House Taj garam masala marinated chicken roasted golden on hot tawa and rolled tight.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3a/Chicken_Tikka_1.jpg/960px-Chicken_Tikka_1.jpg",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "400 kcal",
        spiceLevel: "Taj Signature",
        pairing: "Masala Tea (Milk)"
    },
    {
        id: "roll-3",
        name: "Chicken Kali Mirch Roll",
        categoryName: "KJF Special Rolls",
        subsection: "Regular Rolls",
        proteinType: "chicken",
        price: 99,
        priceConfirmed: true,
        description: "Coarse cracked black pepper and velvety cream coat tender roasted chicken in a warm paratha.",
        imageUrl: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "360 kcal",
        spiceLevel: "Black Pepper Zest",
        pairing: "Lemon Masala Tea"
    },
    {
        id: "roll-12",
        name: "Angada Chicken Roll",
        categoryName: "KJF Special Rolls",
        subsection: "Regular Rolls",
        proteinType: "chicken",
        price: 110,
        priceConfirmed: true,
        description: "Fierce smoked chili & mustard-oil angada marinade giving a bold red-charred kick.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/Tandoori_chicken_Indian.jpg/960px-Tandoori_chicken_Indian.jpg",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "390 kcal",
        spiceLevel: "Extra Hot",
        pairing: "Milk Tea (Powder Milk)"
    },
    {
        id: "roll-5",
        name: "Boti Kebab Roll",
        categoryName: "KJF Special Rolls",
        subsection: "Regular Rolls",
        proteinType: "chicken",
        price: 105,
        priceConfirmed: true,
        description: "Bite-sized boneless chicken botis charred over glowing coals and wrapped hot in buttered paratha.",
        imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "410 kcal",
        spiceLevel: "Medium Spice",
        pairing: "Masala Tea (Milk)"
    },

    // =========================================================================
    // 1B. KJF SPECIAL ROLLS — GRAVY ROLLS (3)
    // =========================================================================
    {
        id: "roll-19",
        name: "Chicken Tikka Gravy Roll",
        categoryName: "KJF Special Rolls",
        subsection: "Gravy Rolls",
        proteinType: "chicken",
        price: 180,
        priceConfirmed: true,
        description: "Extra-hearty tawa paratha packed with smoky chicken tikka simmered in rich spiced gravy.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fd/Chicken_tikka_masala.jpg/960px-Chicken_tikka_masala.jpg",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "540 kcal",
        spiceLevel: "Rich Gravy",
        pairing: "Masala Tea (Milk)"
    },
    {
        id: "roll-20",
        name: "Chicken Malai Gravy Roll",
        categoryName: "KJF Special Rolls",
        subsection: "Gravy Rolls",
        proteinType: "chicken",
        price: 190,
        priceConfirmed: true,
        description: "Indulgent cream and roasted cashew gravy coating tender malai chicken inside warm butter paratha.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Chicken_Malai_Tikka.JPG/960px-Chicken_Malai_Tikka.JPG",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "580 kcal",
        spiceLevel: "Cashew Cream",
        pairing: "Coffee"
    },
    {
        id: "roll-21",
        name: "Chicken Afghani Gravy Roll",
        categoryName: "KJF Special Rolls",
        subsection: "Gravy Rolls",
        proteinType: "chicken",
        price: 200,
        priceConfirmed: true,
        description: "The grandest roll on the menu — decadent butter-laced Afghani gravy with charcoal chicken.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/44/Butter_Chicken_%282446546141%29.jpg/960px-Butter_Chicken_%282446546141%29.jpg",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "620 kcal",
        spiceLevel: "Royal Afghani",
        pairing: "Darjeeling Tea (Herbal)"
    },

    // =========================================================================
    // 2. KEBABS & TIKKAS (9)
    // =========================================================================
    {
        id: "kebab-8",
        name: "Afghani Kebab (6 PCS)",
        categoryName: "Kebabs & Tikkas",
        proteinType: "chicken",
        price: 240,
        priceConfirmed: true,
        description: "6 juicy pieces roasted in velvety cashew-yogurt marinade and brushed generously with melted butter.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/Afghani_Malai_Chicken_Tikka.jpg/960px-Afghani_Malai_Chicken_Tikka.jpg",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "550 kcal",
        spiceLevel: "Rich Afghani",
        pairing: "Darjeeling Tea (Herbal)"
    },
    {
        id: "kebab-3",
        name: "Achari Kebab (6 PCS)",
        categoryName: "Kebabs & Tikkas",
        proteinType: "chicken",
        price: 220,
        priceConfirmed: true,
        description: "6 zesty mustard-pickle spiced boneless chicken skewers charred crisp with chaat masala & lime.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Grilled_Tandoori_chicken.jpg/960px-Grilled_Tandoori_chicken.jpg",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "470 kcal",
        spiceLevel: "Pickled Spice",
        pairing: "Lemon Masala Tea"
    },
    {
        id: "kebab-2",
        name: "Tikka Kebab (6 PCS)",
        categoryName: "Kebabs & Tikkas",
        proteinType: "chicken",
        price: 210,
        priceConfirmed: true,
        description: "6 iconic crimson tandoori chicken tikka pieces roasted over glowing hardwood coals with onions.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3a/Chicken_Tikka_1.jpg/960px-Chicken_Tikka_1.jpg",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "480 kcal",
        spiceLevel: "Charcoal Hot",
        pairing: "Masala Tea (Milk)"
    },
    {
        id: "kebab-4",
        name: "Hariyali Kebab (6 PCS)",
        categoryName: "Kebabs & Tikkas",
        proteinType: "chicken",
        price: 220,
        priceConfirmed: true,
        description: "6 emerald herb chicken skewers marinated with fresh mint, coriander leaves, and green chili.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Chicken_Seekh_kabab_%26_Hariyali_Tikka.jpg/960px-Chicken_Seekh_kabab_%26_Hariyali_Tikka.jpg",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "460 kcal",
        spiceLevel: "Herbal Mint",
        pairing: "Green Tea (Herbal)"
    },
    {
        id: "kebab-6",
        name: "Malai Kebab (6 PCS)",
        categoryName: "Kebabs & Tikkas",
        proteinType: "chicken",
        price: 230,
        priceConfirmed: true,
        description: "6 tender morsels glazed with rich dairy cream, white pepper, and cardamom over gentle embers.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Chicken_Malai_Tikka.JPG/960px-Chicken_Malai_Tikka.JPG",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "520 kcal",
        spiceLevel: "Velvet Mild",
        pairing: "Coffee"
    },
    {
        id: "kebab-7",
        name: "Chicken Tikka Taj Kebab (6 PCS)",
        categoryName: "Kebabs & Tikkas",
        proteinType: "chicken",
        price: 230,
        priceConfirmed: true,
        description: "6 house Taj royal spice-crusted chicken tikkas finished with brown butter and coriander.",
        imageUrl: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "500 kcal",
        spiceLevel: "Taj Spiced",
        pairing: "Masala Tea (Milk)"
    },
    {
        id: "kebab-5",
        name: "Angada Kebab (6 PCS)",
        categoryName: "Kebabs & Tikkas",
        proteinType: "chicken",
        price: 220,
        priceConfirmed: true,
        description: "6 intensely smoked chicken skewers roasted with crushed red chilies and aromatic mustard glaze.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/Tandoori_chicken_Indian.jpg/960px-Tandoori_chicken_Indian.jpg",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "490 kcal",
        spiceLevel: "Fiery Tandoor",
        pairing: "Liquor Tea"
    },
    {
        id: "kebab-1",
        name: "Boti Kebab (10 PCS)",
        categoryName: "Kebabs & Tikkas",
        proteinType: "chicken",
        price: 200,
        priceConfirmed: true,
        description: "10 bite-sized tender boneless chicken pieces fire-roasted with lemon juice and house tandoor masala.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6c/Tandoori_platter.jpg/960px-Tandoori_platter.jpg",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "450 kcal",
        spiceLevel: "Spiced",
        pairing: "Mint Chutney & Chai"
    },
    {
        id: "kebab-9",
        name: "Chef Special (6 PCS)",
        categoryName: "Kebabs & Tikkas",
        proteinType: "chicken",
        price: 250,
        priceConfirmed: true,
        description: "KJF Head Chef's signature platter: 6 dual-marinated chicken pieces finished with charred garlic glaze.",
        imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "560 kcal",
        spiceLevel: "Chef Signature",
        pairing: "Masala Tea (Milk)"
    },

    // =========================================================================
    // 3. SEEKH KEBABS (2)
    // =========================================================================
    {
        id: "seekh-1",
        name: "Chicken Seekh",
        categoryName: "Seekh Kebabs",
        proteinType: "chicken",
        price: 200,
        priceConfirmed: true,
        description: "Juicy hand-minced chicken skewers grilled fresh over hardwood coals, served with mint chutney.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5d/Indian_Chicken_Seekh_Kebab.jpg/960px-Indian_Chicken_Seekh_Kebab.jpg",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "440 kcal",
        spiceLevel: "Aromatic Spice",
        pairing: "Masala Tea (Milk)"
    },
    {
        id: "seekh-2",
        name: "Mutton Seekh",
        categoryName: "Seekh Kebabs",
        proteinType: "mutton",
        price: 260,
        priceConfirmed: true,
        description: "Royal minced mutton blended with caramelized onions, fresh ginger & royal garam masala on skewers.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/Shami_kebab_again.jpg/960px-Shami_kebab_again.jpg",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "520 kcal",
        spiceLevel: "Rich & Meaty",
        pairing: "Exotic Flavoured Tea (Herbal)"
    },

    // =========================================================================
    // 4. SHAWARMA (2)
    // =========================================================================
    {
        id: "shaw-1",
        name: "Chicken Shawarma Roll",
        categoryName: "Shawarma",
        proteinType: "chicken",
        price: 150,
        priceConfirmed: true,
        description: "Slow-carved rotisserie chicken folded with crunchy pickles and rich garlic toum in soft flatbread.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Chicken_Shawarma_Wrap_-_Lavash_2024-09-11.jpg/960px-Chicken_Shawarma_Wrap_-_Lavash_2024-09-11.jpg",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "450 kcal",
        spiceLevel: "Garlic Mediterranean",
        pairing: "Peri Peri French Fries"
    },
    {
        id: "shaw-2",
        name: "Chicken Shawarma Salad",
        categoryName: "Shawarma",
        proteinType: "chicken",
        price: 180,
        priceConfirmed: true,
        description: "Carved rotisserie chicken heaped over crisp iceberg lettuce, tomatoes, jalapeños & garlic dressing.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Chicken_Shawarma_%2894298%29.jpg/960px-Chicken_Shawarma_%2894298%29.jpg",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "380 kcal",
        spiceLevel: "Zesty Herb",
        pairing: "Green Tea (Herbal)"
    },

    // =========================================================================
    // 5. MOMOS (2)
    // =========================================================================
    {
        id: "momo-1",
        name: "Veg Momo (6 PCS)",
        categoryName: "Momos",
        proteinType: "veg",
        price: 70,
        priceConfirmed: true,
        description: "6 delicate steamed vegetable dumplings filled with cabbage, carrots, herbs & spicy chili dip.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/11/Steamed_momos_-_Tibetan_cuisine.jpg/960px-Steamed_momos_-_Tibetan_cuisine.jpg",
        isVegetarian: true,
        isChefSpecial: false,
        calories: "220 kcal",
        spiceLevel: "Fiery Dip",
        pairing: "Masala Tea (Milk)"
    },
    {
        id: "momo-2",
        name: "Chicken Momo (6 PCS)",
        categoryName: "Momos",
        proteinType: "chicken",
        price: 90,
        priceConfirmed: true,
        description: "6 juicy minced chicken dumplings steamed fresh with spring scallions & fiery roasted garlic chutney.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/Steamed_Momos_-_KOLKATA.jpg/960px-Steamed_Momos_-_KOLKATA.jpg",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "280 kcal",
        spiceLevel: "Juicy & Spiced",
        pairing: "Masala Tea (Milk)"
    },

    // =========================================================================
    // 6. FRENCH FRIES (3)
    // =========================================================================
    {
        id: "fries-1",
        name: "French Fries (Classic Salted)",
        categoryName: "French Fries",
        proteinType: "veg",
        price: 90,
        priceConfirmed: true,
        description: "Crisp golden potato fries lightly tossed in fine sea salt and served piping hot.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/95/Plate_of_chips_at_the_Chalet_Cafe%2C_Cowfold%2C_West_Sussex%2C_England.jpg/960px-Plate_of_chips_at_the_Chalet_Cafe%2C_Cowfold%2C_West_Sussex%2C_England.jpg",
        isVegetarian: true,
        isChefSpecial: false,
        calories: "320 kcal",
        spiceLevel: "Classic Salted",
        pairing: "Coffee"
    },
    {
        id: "fries-2",
        name: "Peri Peri French Fries",
        categoryName: "French Fries",
        proteinType: "veg",
        price: 110,
        priceConfirmed: true,
        description: "Crispy fries generously dusted in fiery tangy peri-peri spice masala. 'Happier Vibes!'",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/19/Cajun_fries_from_Popeyes_Louisiana_Kitchen%2C_Stratford%2C_Ontario%2C_2025-08-04.jpg/960px-Cajun_fries_from_Popeyes_Louisiana_Kitchen%2C_Stratford%2C_Ontario%2C_2025-08-04.jpg",
        isVegetarian: true,
        isChefSpecial: true,
        calories: "340 kcal",
        spiceLevel: "Spicy Peri-Peri",
        pairing: "Lemon Masala Tea"
    },
    {
        id: "fries-3",
        name: "Cheesy French Fries",
        categoryName: "French Fries",
        proteinType: "veg",
        price: 130,
        priceConfirmed: true,
        description: "Hot golden fries smothered with velvety molten cheddar cheese glaze and aromatic herbs.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c2/Cheese_Fries.jpg/960px-Cheese_Fries.jpg",
        isVegetarian: true,
        isChefSpecial: true,
        calories: "420 kcal",
        spiceLevel: "Cheesy Indulgence",
        pairing: "Coffee"
    },

    // =========================================================================
    // 7. TEA & COFFEE (8) — Prices marked priceConfirmed: false & editable in BEVERAGE_PROVISIONAL_PRICES
    // =========================================================================
    {
        id: "tea-7",
        name: "Exotic Flavoured Tea (Herbal)",
        categoryName: "Tea & Coffee",
        proteinType: "veg",
        price: BEVERAGE_PROVISIONAL_PRICES["tea-7"],
        priceConfirmed: false,
        description: "Fragrant herbal infusion steeped with blossom botanicals, crisp mint leaves & warm citrus zest.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/de/Mixture_for_herbal_tea_02.jpg/960px-Mixture_for_herbal_tea_02.jpg",
        isVegetarian: true,
        isChefSpecial: true,
        calories: "25 kcal",
        spiceLevel: "Botanical Floral",
        pairing: "Kebabs & Seekh"
    },
    {
        id: "coffee-1",
        name: "Coffee",
        categoryName: "Tea & Coffee",
        proteinType: "veg",
        price: BEVERAGE_PROVISIONAL_PRICES["coffee-1"],
        priceConfirmed: false,
        description: "Freshly whipped roasted cafe coffee topped with creamy velvety milk foam.",
        imageUrl: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80",
        isVegetarian: true,
        isChefSpecial: true,
        calories: "110 kcal",
        spiceLevel: "Roasted Brew",
        pairing: "Rolls & Fries"
    },
    {
        id: "tea-5",
        name: "Darjeeling Tea (Herbal)",
        categoryName: "Tea & Coffee",
        proteinType: "veg",
        price: BEVERAGE_PROVISIONAL_PRICES["tea-5"],
        priceConfirmed: false,
        description: "Delicate golden single-estate Darjeeling whole leaf liquor with signature muscatel aroma.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/31/Darjeeling%2C_India%2C_Darjeeling_tea%2C_Black_tea.jpg/960px-Darjeeling%2C_India%2C_Darjeeling_tea%2C_Black_tea.jpg",
        isVegetarian: true,
        isChefSpecial: false,
        calories: "15 kcal",
        spiceLevel: "Floral Muscatel",
        pairing: "Afghani Roll"
    },
    {
        id: "tea-6",
        name: "Green Tea (Herbal)",
        categoryName: "Tea & Coffee",
        proteinType: "veg",
        price: BEVERAGE_PROVISIONAL_PRICES["tea-6"],
        priceConfirmed: false,
        description: "Pure antioxidant-rich steamed green tea leaves brewed for a crisp, cleansing pause.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a0/Green_Tea_in_Turkish_Cup_and_Saucer_01.jpg/960px-Green_Tea_in_Turkish_Cup_and_Saucer_01.jpg",
        isVegetarian: true,
        isChefSpecial: false,
        calories: "10 kcal",
        spiceLevel: "Clean Botanical",
        pairing: "Shawarma Salad"
    },
    {
        id: "tea-1",
        name: "Masala Tea (Milk)",
        categoryName: "Tea & Coffee",
        proteinType: "veg",
        price: BEVERAGE_PROVISIONAL_PRICES["tea-1"],
        priceConfirmed: false,
        description: "Chai Garam! Strong Assam brew boiled with rich milk, crushed ginger, green cardamom & cinnamon.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/04/Masala_Chai.JPG/960px-Masala_Chai.JPG",
        isVegetarian: true,
        isChefSpecial: true,
        calories: "90 kcal",
        spiceLevel: "Kadak Aromatic",
        pairing: "Pairs with Any Roll"
    },
    {
        id: "tea-2",
        name: "Lemon Masala Tea",
        categoryName: "Tea & Coffee",
        proteinType: "veg",
        price: BEVERAGE_PROVISIONAL_PRICES["tea-2"],
        priceConfirmed: false,
        description: "Piping hot black tea lifted with fresh squeezer lemon juice, black salt, and spiced jeera.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Lemon_tea_5.jpg/960px-Lemon_tea_5.jpg",
        isVegetarian: true,
        isChefSpecial: false,
        calories: "45 kcal",
        spiceLevel: "Tangy Zest",
        pairing: "Pairs with Kebabs"
    },
    {
        id: "tea-3",
        name: "Liquor Tea",
        categoryName: "Tea & Coffee",
        proteinType: "veg",
        price: BEVERAGE_PROVISIONAL_PRICES["tea-3"],
        priceConfirmed: false,
        description: "Kolkata's classic brisk black tea liquor brewed dark and clean without milk.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/A_cup_of_black_liquor_tea_at_a_household_in_West_Bengal.jpg/960px-A_cup_of_black_liquor_tea_at_a_household_in_West_Bengal.jpg",
        isVegetarian: true,
        isChefSpecial: false,
        calories: "20 kcal",
        spiceLevel: "Strong Black",
        pairing: "Dry Chilli Roll"
    },
    {
        id: "tea-4",
        name: "Milk Tea (Powder Milk)",
        categoryName: "Tea & Coffee",
        proteinType: "veg",
        price: BEVERAGE_PROVISIONAL_PRICES["tea-4"],
        priceConfirmed: false,
        description: "Comforting sweet roadside-style rich tea brewed velvety smooth with dairy milk powder.",
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6a/Masala_Chai.jpg/960px-Masala_Chai.jpg",
        isVegetarian: true,
        isChefSpecial: false,
        calories: "85 kcal",
        spiceLevel: "Sweet & Creamy",
        pairing: "Momos & Fries"
    }
];


/**
 * Scroll-Animated 6-Section "Exploding 3D Food" Editorial Showcase Catalog
 * Derived from the attached KJF Kathi Junction menu board (strictly zero prices).
 */
export const SHOWCASE_SECTIONS = [
    {
        id: "kebabs",
        indexLabel: "01",
        title: "Kebabs & Tikkas",
        kicker: "CHARCOAL SKEWERS",
        tagline: "Same Spice. Bigger Smiles!",
        layoutSide: "left",
        heroImage: "./assets/showcase/kebabs-3d.png",
        heroAlt: "Charcoal-grilled spiced chicken tikka skewers with golden char marks",
        categoryFilterTarget: "Kebabs & Tikkas",
        dishes: [
            "Afghani Kebab",
            "Achari Kebab",
            "Tikka Kebab",
            "Hariyali Kebab",
            "Malai Kebab",
            "Chicken Tikka Taj Kebab",
            "Angada Kebab",
            "Boti Kebab",
            "Chef Special Kebab"
        ],
        sprites: [
            { src: "./assets/showcase/dof-coriander.png", layer: "far", tx: -295, ty: -230, rot: -26, scale: 0.72 },
            { src: "./assets/showcase/dof-star-anise.png", layer: "far", tx: 295, ty: -215, rot: 42, scale: 0.68 },
            { src: "./assets/showcase/dof-onion-ring.png", layer: "far", tx: -305, ty: 210, rot: 35, scale: 0.74 },
            { src: "./assets/showcase/sprite-green-chili.png", layer: "back", tx: -215, ty: -175, rot: -42, scale: 0.96 },
            { src: "./assets/showcase/sprite-mint-leaf.png", layer: "back", tx: 205, ty: -185, rot: 18, scale: 1.05 },
            { src: "./assets/showcase/sprite-coriander.png", layer: "back", tx: 252, ty: -62, rot: 26, scale: 0.94 },
            { src: "./assets/showcase/sprite-onion-ring.png", layer: "back", tx: -245, ty: 118, rot: -32, scale: 1.04 },
            { src: "./assets/showcase/sprite-garlic-clove.png", layer: "back", tx: -242, ty: -28, rot: -16, scale: 0.88 },
            { src: "./assets/showcase/sprite-lemon-wedge.png", layer: "back", tx: 215, ty: 170, rot: 28, scale: 0.98 },
            { src: "./assets/showcase/sprite-star-anise.png", layer: "back", tx: -92, ty: 212, rot: 24, scale: 0.86 },
            { src: "./assets/showcase/sprite-sauce-droplet.png", layer: "back", tx: 264, ty: 60, rot: 18, scale: 0.92 }
        ]
    },
    {
        id: "seekh",
        indexLabel: "02",
        title: "Seekh Kebab",
        kicker: "HAND-MINCED ON COALS",
        tagline: "Flavours that Hit Different!",
        layoutSide: "right",
        heroImage: "./assets/showcase/seekh-3d.png",
        heroAlt: "Juicy minced seekh kebabs sliced diagonally with crisp herb spice crust",
        categoryFilterTarget: "Seekh Kebabs",
        dishes: [
            "Chicken Seekh",
            "Mutton Seekh"
        ],
        sprites: [
            { src: "./assets/showcase/dof-mint-leaf.png", layer: "far", tx: 295, ty: -225, rot: 28, scale: 0.72 },
            { src: "./assets/showcase/dof-red-chili.png", layer: "far", tx: -300, ty: 225, rot: -38, scale: 0.70 },
            { src: "./assets/showcase/dof-coriander.png", layer: "far", tx: 300, ty: 210, rot: -24, scale: 0.68 },
            { src: "./assets/showcase/sprite-red-chili.png", layer: "back", tx: -222, ty: -168, rot: -34, scale: 0.94 },
            { src: "./assets/showcase/sprite-mint-leaf.png", layer: "back", tx: -245, ty: 20, rot: -22, scale: 1.04 },
            { src: "./assets/showcase/sprite-onion-ring.png", layer: "back", tx: 235, ty: -152, rot: 38, scale: 1.02 },
            { src: "./assets/showcase/sprite-garlic-clove.png", layer: "back", tx: 250, ty: 42, rot: 14, scale: 0.9 },
            { src: "./assets/showcase/sprite-lemon-wedge.png", layer: "back", tx: -208, ty: 172, rot: -26, scale: 0.96 },
            { src: "./assets/showcase/sprite-coriander.png", layer: "back", tx: 220, ty: 162, rot: -18, scale: 0.94 },
            { src: "./assets/showcase/sprite-star-anise.png", layer: "back", tx: -80, ty: -218, rot: 32, scale: 0.84 },
            { src: "./assets/showcase/sprite-green-chili.png", layer: "back", tx: 102, ty: 210, rot: 46, scale: 0.88 }
        ]
    },
    {
        id: "rolls",
        indexLabel: "03",
        title: "KJF Special Rolls",
        kicker: "SIGNATURE PARATHA WRAPS",
        tagline: "Good Food, Always a Good Idea — Everyday Rolls for Every Mood!",
        layoutSide: "left",
        heroImage: "./assets/showcase/rolls-3d.png",
        heroAlt: "Golden flaky Kathi rolls cut diagonally bursting with marinated chicken",
        categoryFilterTarget: "KJF Special Rolls",
        dishes: [
            "Afghani Roll",
            "Achari Roll",
            "Tikka Roll",
            "Malai Roll",
            "Hariyali Roll",
            "BBQ Roll",
            "Peri Peri Roll",
            "Butter Chicken Roll",
            "Dry Chilli Chicken Roll",
            "Chicken Schezwan Roll",
            "Chicken Cheese Roll",
            "Chicken Seekh Roll",
            "Mutton Seekh Roll",
            "Crispy Chicken Roll (Tossed)",
            "Chicken Tikka Taj Roll",
            "Chicken Kali Mirch Roll",
            "Angada Chicken Roll",
            "Boti Kebab Roll",
            "Chicken Tikka Gravy Roll",
            "Chicken Malai Gravy Roll",
            "Chicken Afghani Gravy Roll"
        ],
        sprites: [
            { src: "./assets/showcase/dof-onion-ring.png", layer: "far", tx: -305, ty: -215, rot: -40, scale: 0.72 },
            { src: "./assets/showcase/dof-coriander.png", layer: "far", tx: 300, ty: 220, rot: 28, scale: 0.70 },
            { src: "./assets/showcase/dof-lemon-wedge.png", layer: "far", tx: -290, ty: 230, rot: -22, scale: 0.66 },
            { src: "./assets/showcase/sprite-green-chili.png", layer: "back", tx: 232, ty: -172, rot: 42, scale: 0.96 },
            { src: "./assets/showcase/sprite-mint-leaf.png", layer: "back", tx: -112, ty: -218, rot: -18, scale: 1.04 },
            { src: "./assets/showcase/sprite-onion-ring.png", layer: "back", tx: -242, ty: -130, rot: -28, scale: 1.04 },
            { src: "./assets/showcase/sprite-garlic-clove.png", layer: "back", tx: -248, ty: 44, rot: 22, scale: 0.9 },
            { src: "./assets/showcase/sprite-coriander.png", layer: "back", tx: 225, ty: 168, rot: 22, scale: 0.94 },
            { src: "./assets/showcase/sprite-red-chili.png", layer: "back", tx: -210, ty: 178, rot: -42, scale: 0.92 },
            { src: "./assets/showcase/sprite-lemon-wedge.png", layer: "back", tx: 92, ty: 218, rot: 30, scale: 0.9 },
            { src: "./assets/showcase/sprite-cinnamon.png", layer: "back", tx: 252, ty: -40, rot: -25, scale: 0.92 },
            { src: "./assets/showcase/sprite-sauce-droplet.png", layer: "back", tx: 262, ty: 50, rot: 14, scale: 0.94 }
        ]
    },
    {
        id: "shawarma",
        indexLabel: "04",
        title: "Shawarma",
        kicker: "SLOW-CARVED ROTISSERIE",
        tagline: "Roasted Slices & Whipped Garlic Toum!",
        layoutSide: "right",
        heroImage: "./assets/showcase/shawarma-3d.png",
        heroAlt: "Loaded grilled chicken shawarma wrap overflowing with garlic toum and pickles",
        categoryFilterTarget: "Shawarma",
        dishes: [
            "Chicken Shawarma Roll",
            "Chicken Shawarma Salad"
        ],
        sprites: [
            { src: "./assets/showcase/dof-mint-leaf.png", layer: "far", tx: -295, ty: -215, rot: -30, scale: 0.72 },
            { src: "./assets/showcase/dof-onion-ring.png", layer: "far", tx: 305, ty: -210, rot: 44, scale: 0.70 },
            { src: "./assets/showcase/dof-clove.png", layer: "far", tx: 285, ty: 225, rot: -32, scale: 0.64 },
            { src: "./assets/showcase/sprite-sauce-droplet.png", layer: "back", tx: -228, ty: -156, rot: -24, scale: 0.98 },
            { src: "./assets/showcase/sprite-garlic-clove.png", layer: "back", tx: -102, ty: -214, rot: 18, scale: 0.94 },
            { src: "./assets/showcase/sprite-onion-ring.png", layer: "back", tx: 228, ty: -164, rot: 26, scale: 1.02 },
            { src: "./assets/showcase/sprite-mint-leaf.png", layer: "back", tx: 250, ty: 18, rot: -16, scale: 1.04 },
            { src: "./assets/showcase/sprite-coriander.png", layer: "back", tx: 220, ty: 162, rot: -22, scale: 0.94 },
            { src: "./assets/showcase/sprite-green-chili.png", layer: "back", tx: -214, ty: 176, rot: 36, scale: 0.92 },
            { src: "./assets/showcase/sprite-lemon-wedge.png", layer: "back", tx: 86, ty: 212, rot: 18, scale: 0.9 },
            { src: "./assets/showcase/sprite-clove.png", layer: "back", tx: -246, ty: 14, rot: 38, scale: 0.78 }
        ]
    },
    {
        id: "momos",
        indexLabel: "05",
        title: "Momos",
        kicker: "STEAMED ARTISAN DUMPLINGS",
        tagline: "Steaming Hot Pockets & Fiery Red Chutney!",
        layoutSide: "left",
        heroImage: "./assets/showcase/momos-3d.png",
        heroAlt: "Steaming hot artisan momos served alongside fiery red chili chutney",
        categoryFilterTarget: "Momos",
        dishes: [
            "Veg Momo",
            "Chicken Momo"
        ],
        sprites: [
            { src: "./assets/showcase/dof-red-chili.png", layer: "far", tx: 295, ty: -225, rot: 46, scale: 0.72 },
            { src: "./assets/showcase/dof-coriander.png", layer: "far", tx: -300, ty: -218, rot: -28, scale: 0.70 },
            { src: "./assets/showcase/dof-star-anise.png", layer: "far", tx: 280, ty: 225, rot: 22, scale: 0.66 },
            { src: "./assets/showcase/sprite-red-chili.png", layer: "back", tx: 230, ty: -162, rot: 32, scale: 0.96 },
            { src: "./assets/showcase/sprite-garlic-clove.png", layer: "back", tx: 250, ty: 22, rot: -20, scale: 0.92 },
            { src: "./assets/showcase/sprite-green-chili.png", layer: "back", tx: -228, ty: 156, rot: -38, scale: 0.94 },
            { src: "./assets/showcase/sprite-coriander.png", layer: "back", tx: -218, ty: -170, rot: 24, scale: 0.92 },
            { src: "./assets/showcase/sprite-mint-leaf.png", layer: "back", tx: -246, ty: -10, rot: -18, scale: 1.04 },
            { src: "./assets/showcase/sprite-onion-ring.png", layer: "back", tx: 96, ty: -218, rot: 28, scale: 0.96 },
            { src: "./assets/showcase/sprite-star-anise.png", layer: "back", tx: -86, ty: 212, rot: -32, scale: 0.82 },
            { src: "./assets/showcase/sprite-sauce-droplet.png", layer: "back", tx: 215, ty: 170, rot: -15, scale: 0.96 }
        ]
    },
    {
        id: "chai",
        indexLabel: "06",
        title: "Tea & Coffee",
        kicker: "KULHAD CHAI & HERBAL BREWS",
        tagline: "Chai Garam, Chaye Bolo, Chaye Chaye!",
        layoutSide: "right",
        heroImage: "./assets/showcase/chai-3d.png",
        heroAlt: "Steaming glass and kulhad masala chai with cardamom pods and ginger slices",
        categoryFilterTarget: "Tea & Coffee",
        isBeverageSection: true,
        dishes: [
            "Exotic Flavoured Tea (Herbal)",
            "Coffee",
            "Darjeeling Tea (Herbal)",
            "Green Tea (Herbal)",
            "Masala Tea (Milk)",
            "Lemon Masala Tea",
            "Liquor Tea",
            "Milk Tea (Powder Milk)"
        ],
        sprites: [
            { src: "./assets/showcase/dof-star-anise.png", layer: "far", tx: -290, ty: -220, rot: -34, scale: 0.72 },
            { src: "./assets/showcase/dof-clove.png", layer: "far", tx: 295, ty: -220, rot: 48, scale: 0.66 },
            { src: "./assets/showcase/dof-mint-leaf.png", layer: "far", tx: 285, ty: 222, rot: -20, scale: 0.70 },
            { src: "./assets/showcase/sprite-star-anise.png", layer: "back", tx: -218, ty: -158, rot: -28, scale: 0.92 },
            { src: "./assets/showcase/sprite-cinnamon.png", layer: "back", tx: 214, ty: -165, rot: 26, scale: 1.04 },
            { src: "./assets/showcase/sprite-clove.png", layer: "back", tx: -238, ty: 24, rot: 45, scale: 0.8 },
            { src: "./assets/showcase/sprite-mint-leaf.png", layer: "back", tx: 242, ty: 12, rot: -22, scale: 1.02 },
            { src: "./assets/showcase/sprite-lemon-wedge.png", layer: "back", tx: 214, ty: 162, rot: 34, scale: 0.96 },
            { src: "./assets/showcase/sprite-star-anise.png", layer: "back", tx: -90, ty: 208, rot: 54, scale: 0.84 },
            { src: "./assets/showcase/sprite-clove.png", layer: "back", tx: 102, ty: -210, rot: -36, scale: 0.78 },
            { src: "./assets/showcase/sprite-sauce-droplet.png", layer: "back", tx: -205, ty: 154, rot: -18, scale: 0.88 }
        ]
    }
];
