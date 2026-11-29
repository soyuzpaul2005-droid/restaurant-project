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

const API_BASE = (typeof window !== "undefined" && window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1")
    ? "/api"
    : (window.location.port === "5173" || window.location.port === "3000" ? "http://localhost:5001/api" : "/api");

// Full Authentic Kathi Junction (KJF) Repertoire from Official Menu
const KJF_MENU_ITEMS = [
    // --- KJF SPECIAL ROLLS ---
    {
        id: "roll-1",
        name: "Butter Chicken Roll",
        categoryName: "KJF Special Rolls",
        price: 99,
        description: "Juicy chicken chunks smothered in rich makhani gravy, rolled in a flaky golden paratha with onions and mint dip.",
        imageUrl: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "380 kcal",
        spiceLevel: "Mild Makhani",
        pairing: "Kulhad Masala Chai"
    },
    {
        id: "roll-2",
        name: "Chicken Cheese Roll",
        categoryName: "KJF Special Rolls",
        price: 99,
        description: "Tender spiced chicken loaded with melted creamy cheese and herbs in a crisp grilled roll.",
        imageUrl: "https://images.unsplash.com/photo-1771268494481-cc301a1b7505?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "440 kcal",
        spiceLevel: "Cheesy Mild",
        pairing: "Cold Drink / Coffee"
    },
    {
        id: "roll-3",
        name: "Chicken Kali Mirch Roll",
        categoryName: "KJF Special Rolls",
        price: 99,
        description: "Succulent chicken tossed with freshly crushed black peppercorns and roasted coriander seeds.",
        imageUrl: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "360 kcal",
        spiceLevel: "Black Pepper Zest",
        pairing: "Lemon Masala Tea"
    },
    {
        id: "roll-4",
        name: "Tikka Roll",
        categoryName: "KJF Special Rolls",
        price: 105,
        description: "Classic charcoal-roasted chicken tikka wrapped with pickled onions and tangy mint chutney.",
        imageUrl: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "390 kcal",
        spiceLevel: "Classic Spiced",
        pairing: "Masala Chai"
    },
    {
        id: "roll-5",
        name: "Boti Kebab Roll",
        categoryName: "KJF Special Rolls",
        price: 105,
        description: "Bite-sized boneless chicken pieces charred on skewers and wrapped hot in paratha.",
        imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "410 kcal",
        spiceLevel: "Medium Spice",
        pairing: "Kadak Chai"
    },
    {
        id: "roll-6",
        name: "Achari Roll",
        categoryName: "KJF Special Rolls",
        price: 110,
        description: "Tender chicken infused with zesty mustard and pickled panch-phoron street spices.",
        imageUrl: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "370 kcal",
        spiceLevel: "Tangy & Spicy",
        pairing: "Lemon Tea"
    },
    {
        id: "roll-7",
        name: "Malai Roll",
        categoryName: "KJF Special Rolls",
        price: 110,
        description: "Melt-in-the-mouth chicken marinated in cashew paste, thick cream, and mild green cardamom.",
        imageUrl: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "450 kcal",
        spiceLevel: "Rich & Mild",
        pairing: "Filter Coffee"
    },
    {
        id: "roll-8",
        name: "Hariyali Roll",
        categoryName: "KJF Special Rolls",
        price: 110,
        description: "Fresh garden mint, cilantro, and green chili marinated chicken roasted over coals.",
        imageUrl: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "360 kcal",
        spiceLevel: "Herbal Green",
        pairing: "Green Tea"
    },
    {
        id: "roll-9",
        name: "Peri Peri Roll",
        categoryName: "KJF Special Rolls",
        price: 110,
        description: "Fiery African peri-peri tossed spiced chicken with crunchy peppers and garlic mayo.",
        imageUrl: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "420 kcal",
        spiceLevel: "Fiery Peri-Peri",
        pairing: "Chilled Soda"
    },
    {
        id: "roll-10",
        name: "Dry Chilli Chicken Roll",
        categoryName: "KJF Special Rolls",
        price: 110,
        description: "Street-style Indo-Chinese chilli chicken tossed with soy, garlic, and sliced capsicums.",
        imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "430 kcal",
        spiceLevel: "Zesty Indo-Chinese",
        pairing: "Cold Beverage"
    },
    {
        id: "roll-11",
        name: "Chicken Tikka Taj Roll",
        categoryName: "KJF Special Rolls",
        price: 110,
        description: "KJF signature Taj royal spice blend roasted chicken rolled hot on tawa.",
        imageUrl: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "400 kcal",
        spiceLevel: "Royal Spiced",
        pairing: "Masala Chai"
    },
    {
        id: "roll-12",
        name: "Angada Chicken Roll",
        categoryName: "KJF Special Rolls",
        price: 110,
        description: "Deep red tandoori spices and smoked red chilies giving that authentic angada kick.",
        imageUrl: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "390 kcal",
        spiceLevel: "Extra Hot",
        pairing: "Sweet Tea"
    },
    {
        id: "roll-13",
        name: "Afghani Roll",
        categoryName: "KJF Special Rolls",
        price: 115,
        description: "Royal white gravy marinated chicken, butter roasted and wrapped with sliced onions.",
        imageUrl: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "460 kcal",
        spiceLevel: "Creamy Afghani",
        pairing: "Darjeeling Tea"
    },
    {
        id: "roll-14",
        name: "BBQ Roll",
        categoryName: "KJF Special Rolls",
        price: 115,
        description: "Smoky sweet barbecue sauce glazed chicken with crunchy slaw and herbs.",
        imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "430 kcal",
        spiceLevel: "Smoky Sweet",
        pairing: "Coffee"
    },
    {
        id: "roll-15",
        name: "Chicken Seekh Roll",
        categoryName: "KJF Special Rolls",
        price: 115,
        description: "Spiced minced chicken seekh kebab fresh off skewers wrapped with green chutney.",
        imageUrl: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "410 kcal",
        spiceLevel: "Seekh Spiced",
        pairing: "Masala Chai"
    },
    {
        id: "roll-16",
        name: "Chicken Schezwan Roll",
        categoryName: "KJF Special Rolls",
        price: 120,
        description: "Spicy garlic schezwan tossed crispy chicken with spring onions and peppers.",
        imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "440 kcal",
        spiceLevel: "Schezwan Heat",
        pairing: "Lemon Soda"
    },
    {
        id: "roll-17",
        name: "Crispy Chicken Roll (Tossed)",
        categoryName: "KJF Special Rolls",
        price: 120,
        description: "Golden fried crunchy chicken fillets tossed in KJF secret seasoning and spicy mayo.",
        imageUrl: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "470 kcal",
        spiceLevel: "Crispy Crunch",
        pairing: "Coffee"
    },
    {
        id: "roll-18",
        name: "Mutton Seekh Roll",
        categoryName: "KJF Special Rolls",
        price: 170,
        description: "Prime minced mutton infused with royal aromatic spices, charcoal grilled and wrapped hot.",
        imageUrl: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "510 kcal",
        spiceLevel: "Royal Mutton",
        pairing: "Kadak Masala Chai"
    },
    {
        id: "roll-19",
        name: "Chicken Tikka Gravy Roll",
        categoryName: "KJF Special Rolls",
        price: 180,
        description: "Overloaded with tandoori chicken tikka simmered in thick spicy tawa gravy.",
        imageUrl: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "540 kcal",
        spiceLevel: "Rich Gravy",
        pairing: "Masala Chai"
    },
    {
        id: "roll-20",
        name: "Chicken Malai Gravy Roll",
        categoryName: "KJF Special Rolls",
        price: 190,
        description: "Decadent cream and cashew nut gravy rolled with tender malai chicken in butter paratha.",
        imageUrl: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "580 kcal",
        spiceLevel: "Rich Cashew Cream",
        pairing: "Filter Coffee"
    },
    {
        id: "roll-21",
        name: "Chicken Afghani Gravy Roll",
        categoryName: "KJF Special Rolls",
        price: 200,
        description: "The grandest roll on the menu — butter-loaded Afghani gravy with succulent charcoal chicken.",
        imageUrl: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "620 kcal",
        spiceLevel: "Royal Afghani",
        pairing: "Darjeeling Tea"
    },

    // --- KEBABS & TIKKAS ---
    {
        id: "kebab-1",
        name: "Boti Kebab (10 PCS)",
        categoryName: "Kebabs & Tikkas",
        price: 200,
        description: "10 pieces of bite-sized tender boneless chicken roasted with tandoori spices and lemon juice.",
        imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "450 kcal",
        spiceLevel: "Spiced",
        pairing: "Mint Chutney & Chai"
    },
    {
        id: "kebab-2",
        name: "Tikka Kebab (6 PCS)",
        categoryName: "Kebabs & Tikkas",
        price: 210,
        description: "6 pieces of iconic red tandoori chicken tikka charred over burning coals with chaat masala.",
        imageUrl: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "480 kcal",
        spiceLevel: "Charcoal Hot",
        pairing: "Masala Chai"
    },
    {
        id: "kebab-3",
        name: "Achari Kebab (6 PCS)",
        categoryName: "Kebabs & Tikkas",
        price: 220,
        description: "6 pieces of tangy achari spiced chicken tikka with pickled chili flavor and onions.",
        imageUrl: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "470 kcal",
        spiceLevel: "Pickled Spice",
        pairing: "Lemon Tea"
    },
    {
        id: "kebab-4",
        name: "Hariyali Kebab (6 PCS)",
        categoryName: "Kebabs & Tikkas",
        price: 220,
        description: "6 pieces of aromatic green herb chicken kebab infused with fresh mint, coriander and green chilies.",
        imageUrl: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "460 kcal",
        spiceLevel: "Herbal Mint",
        pairing: "Green Tea"
    },
    {
        id: "kebab-5",
        name: "Angada Kebab (6 PCS)",
        categoryName: "Kebabs & Tikkas",
        price: 220,
        description: "6 pieces of intensely roasted angada chicken skewers with crushed dry chilies and mustard oil.",
        imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "490 kcal",
        spiceLevel: "Fiery Tandoor",
        pairing: "Chilled Soda"
    },
    {
        id: "kebab-6",
        name: "Malai Kebab (6 PCS)",
        categoryName: "Kebabs & Tikkas",
        price: 230,
        description: "6 pieces of ultra-soft chicken breast marinated in fresh cream, cheese, and crushed white pepper.",
        imageUrl: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "520 kcal",
        spiceLevel: "Velvet Mild",
        pairing: "Filter Coffee"
    },
    {
        id: "kebab-7",
        name: "Chicken Tikka Taj Kebab (6 PCS)",
        categoryName: "Kebabs & Tikkas",
        price: 230,
        description: "6 pieces of Taj signature recipe tandoori chicken kebab seasoned with royal spices.",
        imageUrl: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "500 kcal",
        spiceLevel: "Taj Spiced",
        pairing: "Masala Chai"
    },
    {
        id: "kebab-8",
        name: "Afghani Kebab (6 PCS)",
        categoryName: "Kebabs & Tikkas",
        price: 240,
        description: "6 pieces of succulent chicken roasted in velvety cashew-curd marinade and brushed with melted butter.",
        imageUrl: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "550 kcal",
        spiceLevel: "Rich Afghani",
        pairing: "Darjeeling Tea"
    },
    {
        id: "kebab-9",
        name: "Chef Special Kebab (6 PCS)",
        categoryName: "Kebabs & Tikkas",
        price: 250,
        description: "KJF Head Chef's master recipe: 6 pieces of prime chicken with dual-layer spice glaze and roasted garlic.",
        imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "560 kcal",
        spiceLevel: "Chef Signature",
        pairing: "Kadak Chai"
    },

    // --- SEEKH KEBAB ---
    {
        id: "seekh-1",
        name: "Chicken Seekh Kebab",
        categoryName: "Seekh Kebab",
        price: 200,
        description: "Spiced minced chicken skewers roasted on tandoor coals, served with lemon wedges and mint dip.",
        imageUrl: "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "440 kcal",
        spiceLevel: "Aromatic Spice",
        pairing: "Masala Chai"
    },
    {
        id: "seekh-2",
        name: "Mutton Seekh Kebab",
        categoryName: "Seekh Kebab",
        price: 260,
        description: "Juicy minced mutton blended with brown onions, ginger, and royal garam masala, grilled over charcoal.",
        imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "520 kcal",
        spiceLevel: "Rich & Meaty",
        pairing: "Kadak Chai"
    },

    // --- SHAWARMA ---
    {
        id: "shaw-1",
        name: "Chicken Shawarma Roll",
        categoryName: "Shawarma",
        price: 150,
        description: "Thinly sliced rotisserie chicken marinated in Lebanese spices with garlic toum and pickles in rumali.",
        imageUrl: "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "450 kcal",
        spiceLevel: "Garlic Mediterranean",
        pairing: "Cold Beverage"
    },
    {
        id: "shaw-2",
        name: "Chicken Shawarma Salad",
        categoryName: "Shawarma",
        price: 180,
        description: "Heaped shredded chicken shawarma over crisp iceberg lettuce, tomatoes, jalapeños, and creamy garlic dressing.",
        imageUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: false,
        calories: "380 kcal",
        spiceLevel: "Zesty Herb",
        pairing: "Green Tea"
    },

    // --- MOMOS & FRIES ---
    {
        id: "momo-1",
        name: "Veg Momo (6 PCS)",
        categoryName: "Momos & Fries",
        price: 70,
        description: "6 pieces of steamed Himalayan dumplings filled with cabbage, carrots, onions, and served with spicy red chili chutney.",
        imageUrl: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=800&q=80",
        isVegetarian: true,
        isChefSpecial: false,
        calories: "220 kcal",
        spiceLevel: "Fiery Dip",
        pairing: "Masala Chai"
    },
    {
        id: "momo-2",
        name: "Chicken Momo (6 PCS)",
        categoryName: "Momos & Fries",
        price: 90,
        description: "6 pieces of steamed chicken momos stuffed with spiced minced chicken, coriander, and served with garlic chili dip.",
        imageUrl: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=800&q=80",
        isVegetarian: false,
        isChefSpecial: true,
        calories: "280 kcal",
        spiceLevel: "Juicy & Spiced",
        pairing: "Kadak Chai"
    },
    {
        id: "fries-1",
        name: "French Fries (Classic Salted)",
        categoryName: "Momos & Fries",
        price: 90,
        description: "Golden crispy fried potato fingers tossed in fine sea salt. Served hot with tomato ketchup.",
        imageUrl: "https://images.unsplash.com/photo-1576107232684-1279f3908594?auto=format&fit=crop&w=800&q=80",
        isVegetarian: true,
        isChefSpecial: false,
        calories: "320 kcal",
        spiceLevel: "Classic Salted",
        pairing: "Cold Coffee"
    },
    {
        id: "fries-2",
        name: "Peri Peri French Fries",
        categoryName: "Momos & Fries",
        price: 110,
        description: "Crispy fries dusted with fiery, zesty peri peri spice mix. 'Happier Vibes!'",
        imageUrl: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?auto=format&fit=crop&w=800&q=80",
        isVegetarian: true,
        isChefSpecial: true,
        calories: "340 kcal",
        spiceLevel: "Spicy Peri Peri",
        pairing: "Lemon Soda"
    },
    {
        id: "fries-3",
        name: "Cheesy French Fries",
        categoryName: "Momos & Fries",
        price: 130,
        description: "Hot crisp fries smothered in warm, velvety melted cheese sauce and herbs.",
        imageUrl: "https://images.unsplash.com/photo-1585109649139-366815a0d713?auto=format&fit=crop&w=800&q=80",
        isVegetarian: true,
        isChefSpecial: true,
        calories: "420 kcal",
        spiceLevel: "Cheesy Indulgence",
        pairing: "Cold Coffee"
    },

    // --- TEA & COFFEE ---
    {
        id: "tea-1",
        name: "Masala Tea (Milk)",
        categoryName: "Tea & Coffee",
        price: 10,
        description: "Chai Garam! Strong Assam tea boiled with fresh milk, crushed ginger, green cardamom and cinnamon. 'Chaye Bolo, Chaye Chaye!'",
        imageUrl: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80",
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
        price: 10,
        description: "Hot black tea with freshly squeezed lemon juice, rock salt, and chaat spices.",
        imageUrl: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80",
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
        price: 10,
        description: "Pure rich black tea liquor with warming tea aroma. No milk, clean taste.",
        imageUrl: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80",
        isVegetarian: true,
        isChefSpecial: false,
        calories: "20 kcal",
        spiceLevel: "Strong Black",
        pairing: "Digestif"
    },
    {
        id: "tea-4",
        name: "Milk Tea (Powder Milk)",
        categoryName: "Tea & Coffee",
        price: 10,
        description: "Classic sweet and comforting road-side style tea brewed with dairy milk powder.",
        imageUrl: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80",
        isVegetarian: true,
        isChefSpecial: false,
        calories: "85 kcal",
        spiceLevel: "Sweet & Creamy",
        pairing: "Snack Time"
    },
    {
        id: "tea-5",
        name: "Darjeeling Tea (Herbal)",
        categoryName: "Tea & Coffee",
        price: 15,
        description: "Delicate and floral single-estate whole leaf Darjeeling tea liquor.",
        imageUrl: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80",
        isVegetarian: true,
        isChefSpecial: false,
        calories: "15 kcal",
        spiceLevel: "Floral Muscatel",
        pairing: "Light Moments"
    },
    {
        id: "tea-6",
        name: "Green Tea (Herbal)",
        categoryName: "Tea & Coffee",
        price: 15,
        description: "Antioxidant-rich steamed whole green tea leaves for a detoxifying, refreshing pause.",
        imageUrl: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80",
        isVegetarian: true,
        isChefSpecial: false,
        calories: "10 kcal",
        spiceLevel: "Pure Green",
        pairing: "Health Choice"
    },
    {
        id: "tea-7",
        name: "Exotic Flavoured Tea (Herbal)",
        categoryName: "Tea & Coffee",
        price: 20,
        description: "Herbal infusion with dried wild flower petals, mint sprigs, and citrus peel.",
        imageUrl: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80",
        isVegetarian: true,
        isChefSpecial: true,
        calories: "25 kcal",
        spiceLevel: "Botanical Floral",
        pairing: "After Dinner"
    },
    {
        id: "coffee-1",
        name: "Coffee",
        categoryName: "Tea & Coffee",
        price: 25,
        description: "Hot freshly frothed roasted coffee with creamy milk and rich coffee crema.",
        imageUrl: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80",
        isVegetarian: true,
        isChefSpecial: true,
        calories: "110 kcal",
        spiceLevel: "Roasted Brew",
        pairing: "Rolls & Fries"
    }
];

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
    activeCategory: "all",
    searchQuery: "",
    vegOnly: false,
    sortBy: "featured",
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
    vegOnlyFilter: document.getElementById("vegOnlyFilter"),
    sortSelect: document.getElementById("sortSelect"),
    filterStatus: document.getElementById("filterStatus"),
    filterSummary: document.getElementById("filterSummary"),
    clearFiltersBtn: document.getElementById("clearFiltersBtn"),

    // Smoke & Sizzle
    smokeCanvas: document.getElementById("smokeCanvas"),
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
    if (window.kjfLenis) window.kjfLenis.stop();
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
    if (window.kjfLenis && !document.querySelector("dialog[open]")) {
        window.kjfLenis.start();
    }
}

function setupDialogLightDismiss(dialogEl) {
    if (!dialogEl) return;

    dialogEl.addEventListener("close", () => {
        dialogEl.removeAttribute("data-closing");
        if (window.kjfLenis && !document.querySelector("dialog[open]")) {
            window.kjfLenis.start();
        }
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
   1. TANDOOR SMOKE & CHARCOAL EMBER PHYSICS
   Volumetric billowy white smoke rolling from bottom (matching 4K stage smoke),
   with cached sprites, cached hero dimensions, and auto-pause when offscreen.
   ========================================================================== */
class TandoorSmokeSimulation {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext("2d", { alpha: true });
        this.particles = [];
        this.mouse = { x: -2000, y: -2000, prevX: -2000, prevY: -2000, vx: 0, vy: 0, active: false };
        this.width = 0;
        this.height = 0;
        this.heroHeight = 0;
        this.maxParticles = 140;
        this.time = 0;
        this.mouseTimeout = null;
        this.scrollY = 0;
        this.lastScrollY = 0;
        this.scrollVelocity = 0;
        this.rafId = null;

        // Pre-render smoke lobes & ember glow sprites once to avoid per-frame gradient allocation
        this.puffSprites = [this.createPuffSprite(0), this.createPuffSprite(1), this.createPuffSprite(2)];
        this.emberSprite = this.createEmberSprite();

        this.initResize();
        this.bindEvents();
        this.spawnInitialCloudBank();
        this.ensureLoopRunning();
    }

    createEmberSprite() {
        const sprite = document.createElement("canvas");
        const size = 96;
        sprite.width = size;
        sprite.height = size;
        const sCtx = sprite.getContext("2d");
        const c = size / 2;
        const grad = sCtx.createRadialGradient(c, c, 0, c, c, c);
        grad.addColorStop(0, "hsla(38, 95%, 70%, 0.9)");
        grad.addColorStop(0.35, "hsla(28, 90%, 55%, 0.48)");
        grad.addColorStop(1, "hsla(18, 90%, 50%, 0)");
        sCtx.fillStyle = grad;
        sCtx.fillRect(0, 0, size, size);
        return sprite;
    }

    createPuffSprite(variant) {
        const sprite = document.createElement("canvas");
        const size = 256;
        sprite.width = size;
        sprite.height = size;
        const sCtx = sprite.getContext("2d");
        const center = size / 2;

        const lobes = variant === 0 ? [
            { x: center, y: center, r: 80, a: 0.38 },
            { x: center - 28, y: center + 12, r: 64, a: 0.28 },
            { x: center + 26, y: center + 8, r: 68, a: 0.28 },
            { x: center - 8, y: center - 24, r: 62, a: 0.24 },
            { x: center + 16, y: center - 18, r: 56, a: 0.22 }
        ] : variant === 1 ? [
            { x: center, y: center, r: 85, a: 0.35 },
            { x: center + 32, y: center - 14, r: 65, a: 0.26 },
            { x: center - 24, y: center - 18, r: 58, a: 0.24 },
            { x: center + 10, y: center + 26, r: 72, a: 0.30 },
            { x: center - 30, y: center + 18, r: 62, a: 0.26 }
        ] : [
            { x: center, y: center, r: 76, a: 0.40 },
            { x: center - 36, y: center - 6, r: 60, a: 0.25 },
            { x: center + 34, y: center + 14, r: 66, a: 0.28 },
            { x: center + 4, y: center - 30, r: 54, a: 0.22 },
            { x: center - 12, y: center + 30, r: 68, a: 0.29 }
        ];

        lobes.forEach(lobe => {
            const grad = sCtx.createRadialGradient(lobe.x, lobe.y, 0, lobe.x, lobe.y, lobe.r);
            grad.addColorStop(0, `rgba(242, 245, 248, ${lobe.a})`);
            grad.addColorStop(0.35, `rgba(215, 222, 228, ${lobe.a * 0.72})`);
            grad.addColorStop(0.68, `rgba(175, 182, 190, ${lobe.a * 0.28})`);
            grad.addColorStop(1, "rgba(20, 22, 25, 0)");

            sCtx.fillStyle = grad;
            sCtx.beginPath();
            sCtx.arc(lobe.x, lobe.y, lobe.r, 0, Math.PI * 2);
            sCtx.fill();
        });

        return sprite;
    }

    initResize() {
        const heroEl = document.getElementById("heroSection");
        const resize = () => {
            this.width = this.canvas.width = window.innerWidth;
            this.height = this.canvas.height = window.innerHeight;
            this.heroHeight = heroEl ? heroEl.offsetHeight : (this.height || window.innerHeight);
        };
        window.addEventListener("resize", resize, { passive: true });
        if (typeof ResizeObserver === "function" && heroEl) {
            new ResizeObserver(() => {
                this.heroHeight = heroEl.offsetHeight || this.height || window.innerHeight;
            }).observe(heroEl);
        }
        resize();
    }

    syncScroll(currentScrollY) {
        this.scrollVelocity = currentScrollY - this.lastScrollY;
        this.lastScrollY = currentScrollY;
        this.scrollY = currentScrollY;
        if (state.smokeMode !== "off" && currentScrollY < (this.heroHeight || window.innerHeight) * 0.48) {
            this.ensureLoopRunning();
        }
    }

    ensureLoopRunning() {
        if (this.rafId !== null || document.hidden) return;
        this.rafId = requestAnimationFrame(() => this.loop());
    }

    bindEvents() {
        this.scrollY = window.scrollY || window.pageYOffset || 0;
        this.lastScrollY = this.scrollY;

        window.addEventListener("scroll", () => {
            if (!window.kjfLenis) {
                this.syncScroll(window.scrollY || window.pageYOffset || 0);
            }
        }, { passive: true });

        document.addEventListener("visibilitychange", () => {
            if (!document.hidden) this.ensureLoopRunning();
        });

        window.addEventListener("mousemove", (e) => {
            if (this.rafId === null) return;
            const nowX = e.clientX;
            const nowY = e.clientY;

            if (this.mouse.prevX !== -2000) {
                this.mouse.vx = nowX - this.mouse.prevX;
                this.mouse.vy = nowY - this.mouse.prevY;
            }

            this.mouse.prevX = nowX;
            this.mouse.prevY = nowY;
            this.mouse.x = nowX;
            this.mouse.y = nowY;
            this.mouse.active = true;

            clearTimeout(this.mouseTimeout);
            this.mouseTimeout = setTimeout(() => {
                this.mouse.vx = 0;
                this.mouse.vy = 0;
            }, 80);
        }, { passive: true });

        window.addEventListener("mouseleave", () => {
            this.mouse.active = false;
            this.mouse.x = -2000;
            this.mouse.y = -2000;
        });

        window.addEventListener("mousedown", (e) => {
            if (state.smokeMode === "off" || this.scrollY >= (this.heroHeight || this.height) * 0.48) return;
            this.burst(e.clientX, e.clientY + this.scrollY, 28);
            this.ensureLoopRunning();
        });
    }

    spawnInitialCloudBank() {
        const count = 32;
        for (let i = 0; i < count; i++) {
            const x = (this.width / count) * i + (Math.random() - 0.5) * 60;
            const y = this.height * 0.78 + Math.random() * (this.height * 0.24);
            this.spawnPuff(x, y, {
                life: Math.random() * 0.6 + 0.3,
                size: Math.random() * 80 + 70,
                maxSize: Math.random() * 240 + 160
            });
        }
    }

    spawnPuff(x, y, overrides = {}) {
        if (this.particles.length >= this.maxParticles) return;

        const isEmber = state.smokeMode === "embers" || (state.smokeMode !== "off" && Math.random() < 0.10);
        const baseSpeed = Math.random() * 0.65 + 0.35;
        const drift = (Math.random() - 0.5) * 0.6;

        this.particles.push({
            x: x + (Math.random() - 0.5) * 50,
            y: y + (Math.random() - 0.5) * 25,
            vx: drift,
            vy: -baseSpeed,
            size: overrides.size || (isEmber ? Math.random() * 3.5 + 2 : Math.random() * 75 + 60),
            maxSize: overrides.maxSize || (isEmber ? Math.random() * 6 + 3 : Math.random() * 260 + 170),
            growth: isEmber ? 0.04 : Math.random() * 0.42 + 0.22,
            life: overrides.life !== undefined ? overrides.life : 1.0,
            maxLife: 1.0,
            decay: isEmber ? Math.random() * 0.012 + 0.008 : Math.random() * 0.0032 + 0.0018,
            angle: Math.random() * Math.PI * 2,
            spin: (Math.random() - 0.5) * 0.010,
            spriteIndex: Math.floor(Math.random() * 3),
            isEmber: isEmber,
            seed: Math.random() * 100
        });
    }

    burst(x, y, count = 28) {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const force = Math.random() * 4.2 + 1.2;
            this.particles.push({
                x: x + Math.cos(angle) * 12,
                y: y + Math.sin(angle) * 12,
                vx: Math.cos(angle) * force,
                vy: Math.sin(angle) * force - 0.6,
                size: Math.random() * 65 + 45,
                maxSize: Math.random() * 220 + 140,
                growth: 0.55,
                life: 1.0,
                maxLife: 1.0,
                decay: Math.random() * 0.006 + 0.0035,
                angle: Math.random() * Math.PI * 2,
                spin: (Math.random() - 0.5) * 0.02,
                spriteIndex: Math.floor(Math.random() * 3),
                isEmber: Math.random() < 0.22,
                seed: Math.random() * 100
            });
        }
        this.ensureLoopRunning();
    }

    loop() {
        this.rafId = null;
        if (document.hidden || state.smokeMode === "off") {
            this.canvas.style.opacity = "0";
            this.canvas.style.visibility = "hidden";
            this.ctx.clearRect(0, 0, this.width, this.height);
            return;
        }

        const heroHeight = this.heroHeight || this.height || window.innerHeight;
        const scrollRatio = Math.max(0, this.scrollY / (heroHeight * 0.45));
        const vanishAlpha = Math.max(0, 1 - Math.pow(Math.min(1, scrollRatio), 1.6));

        // Pause canvas rendering cleanly while scrolled past hero into Menu
        if (vanishAlpha <= 0.005 || this.scrollY >= heroHeight * 0.48) {
            this.canvas.style.opacity = "0";
            this.canvas.style.visibility = "hidden";
            if (this.particles.length > 0) {
                this.particles.length = 0;
                this.ctx.clearRect(0, 0, this.width, this.height);
            }
            return;
        }

        this.canvas.style.visibility = "visible";
        this.canvas.style.opacity = vanishAlpha.toString();
        this.ctx.clearRect(0, 0, this.width, this.height);
        this.time += 0.016;
        this.scrollVelocity *= 0.88;

        if (scrollRatio < 0.32 && this.particles.length < this.maxParticles) {
            const spawnRate = state.smokeMode === "intense" ? 3 : 2;
            for (let s = 0; s < spawnRate; s++) {
                const emitX = Math.random() * (this.width + 120) - 60;
                const emitY = this.height + Math.random() * 35;
                this.spawnPuff(emitX, emitY);
            }
        }

        const repelRadius = 210;
        const mouseX = this.mouse.x;
        const mouseY = this.mouse.y;
        const hasMouse = this.mouse.active && mouseX > -150 && mouseX < this.width + 150 && mouseY > -150 && mouseY < this.height + 150;

        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];

            if (scrollRatio > 0.02) {
                const surge = Math.min(6, Math.max(0, this.scrollVelocity * 0.16)) + scrollRatio * 1.8;
                p.vy -= surge * 0.14;
                p.vx += Math.sin(p.y * 0.018 + this.time * 3.5) * scrollRatio * 1.1;
                p.life -= scrollRatio * 0.008;
            }

            const wave = Math.sin(this.time * 1.5 + p.seed) * 0.28;
            p.vx += wave * 0.06;
            p.x += p.vx;
            p.y += p.vy;
            p.angle += p.spin;

            p.vx *= 0.982;
            p.vy = Math.max(-5.5, p.vy * 0.992);

            const screenY = p.y - this.scrollY * 1.15;

            let cursorDist = 9999;
            if (hasMouse) {
                const dx = p.x - mouseX;
                const dy = screenY - mouseY;
                cursorDist = Math.hypot(dx, dy);

                if (cursorDist < repelRadius && cursorDist > 0.001) {
                    const nx = dx / cursorDist;
                    const ny = dy / cursorDist;
                    const ratio = 1 - (cursorDist / repelRadius);
                    const force = Math.pow(ratio, 1.35) * 16;

                    p.vx += nx * force * 0.45;
                    p.vy += ny * force * 0.45;
                    p.x += nx * force * 2.4;
                    p.y += ny * force * 2.4;

                    const mouseSpeed = Math.hypot(this.mouse.vx, this.mouse.vy);
                    if (mouseSpeed > 0.4) {
                        const swirl = ratio * Math.min(mouseSpeed, 18) * 0.18;
                        p.vx += -ny * swirl;
                        p.vy += nx * swirl;
                    }
                }
            }

            p.size = Math.min(p.maxSize, p.size + p.growth);
            p.life -= p.decay;

            if (p.life <= 0 || screenY < -p.size || p.x < -p.size || p.x > this.width + p.size) {
                this.particles.splice(i, 1);
                continue;
            }

            let baseAlpha = p.life > 0.88 ? (1.0 - p.life) / 0.12 : p.life / 0.88;
            let alpha = baseAlpha * vanishAlpha;

            if (hasMouse && cursorDist < 160) {
                alpha *= Math.pow(cursorDist / 160, 2);
            }

            if (alpha <= 0.006) continue;

            this.ctx.save();
            if (p.isEmber) {
                this.ctx.globalCompositeOperation = "lighter";
                this.ctx.globalAlpha = Math.min(1, alpha * 0.9);
                const r = p.size * 2;
                this.ctx.drawImage(this.emberSprite, p.x - r, screenY - r, r * 2, r * 2);
            } else {
                this.ctx.globalCompositeOperation = "screen";
                this.ctx.globalAlpha = Math.min(0.65, alpha * 0.75);
                this.ctx.translate(p.x, screenY);
                this.ctx.rotate(p.angle);
                const sprite = this.puffSprites[p.spriteIndex];
                const drawRadius = p.size;
                this.ctx.drawImage(sprite, -drawRadius, -drawRadius, drawRadius * 2, drawRadius * 2);
            }
            this.ctx.restore();
        }

        this.rafId = requestAnimationFrame(() => this.loop());
    }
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
function resolveSafeImageUrl(url) {
    if (!url || typeof url !== "string") {
        return "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80";
    }
    const trimmed = url.trim();
    if (trimmed.includes("unsplash.com/photos/")) {
        if (trimmed.includes("HPDhFrGisGQ") || trimmed.includes("rolled-crepes")) {
            return "https://images.unsplash.com/photo-1771268494481-cc301a1b7505?auto=format&fit=crop&w=800&q=80";
        }
        return "https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80";
    }
    if (trimmed.includes("drive.google.com")) {
        return "https://images.unsplash.com/photo-1771268494481-cc301a1b7505?auto=format&fit=crop&w=800&q=80";
    }
    return trimmed;
}

function renderMenu() {
    let items = [...state.menuItems];

    if (state.activeCategory !== "all") {
        items = items.filter(item =>
            (item.categoryName || "").toLowerCase() === state.activeCategory.toLowerCase()
        );
    }

    if (state.searchQuery.trim()) {
        const q = state.searchQuery.toLowerCase().trim();
        items = items.filter(item =>
            item.name.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q) ||
            item.categoryName.toLowerCase().includes(q)
        );
    }

    if (state.vegOnly) {
        items = items.filter(item => item.isVegetarian === true);
    }

    if (state.sortBy === "price-low") {
        items.sort((a, b) => a.price - b.price);
    } else if (state.sortBy === "price-high") {
        items.sort((a, b) => b.price - a.price);
    } else if (state.sortBy === "name") {
        items.sort((a, b) => a.name.localeCompare(b.name));
    }

    const isFiltered = state.activeCategory !== "all" || state.searchQuery || state.vegOnly;
    if (isFiltered) {
        elements.filterStatus.style.display = "flex";
        const parts = [];
        if (state.activeCategory !== "all") parts.push(`"${state.activeCategory}"`);
        if (state.searchQuery) parts.push(`Query: "${state.searchQuery}"`);
        if (state.vegOnly) parts.push("Vegetarian only");
        elements.filterSummary.textContent = parts.join(" &bull; ");
    } else {
        elements.filterStatus.style.display = "none";
    }

    if (items.length === 0) {
        elements.menuGrid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 4.5rem 1rem;">
                <span style="font-size: 3rem;">🔍</span>
                <h3 style="font-family: var(--font-serif); margin-top: 1rem; color: var(--gold-bright);">No Matching Rolls Found</h3>
                <p style="color: var(--text-secondary); max-width: 420px; margin: 0.5rem auto 1.5rem;">
                    Try resetting filters or searching for Butter Chicken, Tikka, Shawarma or Chai!
                </p>
                <button class="btn btn-primary" onclick="window.resetMenuFilters()">Reset All Filters</button>
            </div>
        `;
        return;
    }

    elements.menuGrid.innerHTML = items.map((item, idx) => `
        <article class="dish-card ${item.isAvailable === false ? 'is-out-of-stock' : ''}" data-id="${item.id}" style="--card-stagger: ${Math.min(idx, 15)};">
            <div class="dish-media">
                <img src="${resolveSafeImageUrl(item.imageUrl)}" alt="${item.name}" class="dish-img" width="800" height="500" loading="lazy" decoding="async" onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=800&q=80';">
                <div class="dish-badges">
                    ${item.isVegetarian ? `<span class="badge-tag badge-veg">🌱 Veg</span>` : `<span class="badge-tag badge-veg" style="background: rgba(226, 109, 92, 0.9);">Non-Veg</span>`}
                    ${item.isChefSpecial ? `<span class="badge-tag badge-chef">✦ KJF Special</span>` : ''}
                    ${item.isAvailable === false ? `<span class="badge-tag badge-stock">Out of Stock</span>` : ''}
                </div>
                ${item.isAvailable === false ? '' : `
                <button type="button" class="dish-quick-view-btn" onclick="window.openCustomizationStudio('${item.id}')">
                    Customize &bull; Add-ons
                </button>
                `}
            </div>
            <div class="dish-body">
                <div class="dish-meta-line">
                    <span class="dish-category-label">${item.categoryName}</span>
                    <span class="dish-calorie">${item.calories || 'Hot & Fresh'}</span>
                </div>
                <h3 class="dish-title">${item.name}</h3>
                <p class="dish-desc">${item.description}</p>
                <div class="dish-footer">
                    <span class="dish-price">₹${item.price}</span>
                    <div class="dish-btn-group">
                        ${item.isAvailable === false ? `
                            <button type="button" class="dish-add-btn" disabled style="opacity: 0.55; cursor: not-allowed; background: #374151; color: #9ca3af; border: none; padding: 0.45rem 0.9rem; border-radius: 6px; font-weight: 600;">
                                Out of Stock
                            </button>
                        ` : `
                            <button type="button" class="dish-customize-btn" onclick="window.openCustomizationStudio('${item.id}')">
                                Options
                            </button>
                            <span class="dish-action-slot" data-dish-id="${item.id}" data-dish-name="${item.name.replace(/"/g, '&quot;')}">
                                ${renderDishActionMarkup(item.id, item.name)}
                            </span>
                        `}
                    </div>
                </div>
            </div>
        </article>
    `).join("");
}

/* ==========================================================================
   6. BESPOKE ROLL CUSTOMIZATION STUDIO
   ========================================================================== */
window.openCustomizationStudio = function (itemId) {
    const dish = state.menuItems.find(i => i.id === itemId);
    if (!dish) return;
    if (dish.isAvailable === false) {
        showToast(`"${dish.name}" is currently out of stock.`, "error");
        return;
    }

    state.customizingItem = dish;
    state.selectedAddons = [];
    state.customSpiceLevel = "Medium Spicy";

    const addons = [
        { id: "egg", name: "Add Double Egg on Paratha", price: 20 },
        { id: "cheese", name: "Add Melted Cheddar Cheese", price: 25 },
        { id: "wrap", name: "Upgrade to Soft Rumali Roti", price: 10 },
        { id: "chutney", name: "Extra Spiced Mint Chutney & Onions", price: 10 },
        { id: "chai", name: "Pair with Kulhad Masala Chai", price: 10 }
    ];

    elements.customizationModal.innerHTML = `
        <div class="modal-header">
            <div>
                <h1 class="modal-title" id="customDishTitle">${dish.name}</h1>
                <p class="modal-sub">${dish.categoryName} &bull; Base Price: ₹${dish.price}</p>
            </div>
            <button type="button" class="close-modal-btn" onclick="window.closeCustomizationStudio()" aria-label="Close customization dialog">&times;</button>
        </div>

        <div style="height: 190px; overflow: hidden; border-radius: var(--radius-md); margin-bottom: 1.4rem;">
            <img src="${dish.imageUrl}" alt="${dish.name}" style="width: 100%; height: 100%; object-fit: cover;">
        </div>

        <p style="color: var(--text-secondary); font-size: 0.92rem; line-height: 1.6; margin-bottom: 1.2rem;">
            ${dish.description}
        </p>

        <div class="form-section-title">1. Choose Spice Level</div>
        <div style="display: flex; gap: 0.5rem; margin-bottom: 1.2rem; flex-wrap: wrap;">
            ${['Mild', 'Medium Spicy (KJF Recommended)', 'Extra Fiery Mirch'].map(lvl => `
                <button type="button" class="btn btn-outline btn-sm spice-choice-btn ${lvl.includes('Medium') ? 'active' : ''}" style="${lvl.includes('Medium') ? 'background: var(--gold-subtle); border-color: var(--gold-primary);' : ''}" onclick="window.selectSpiceLevel(this, '${lvl}')">
                    ${lvl}
                </button>
            `).join('')}
        </div>

        <div class="form-section-title">2. Extra Add-ons & Chai Combos</div>
        <div class="addon-list">
            ${addons.map(addon => `
                <div class="addon-card" data-addon-id="${addon.id}" data-price="${addon.price}" onclick="window.toggleAddon(this, '${addon.id}', ${addon.price}, '${addon.name}')">
                    <div class="addon-info" style="pointer-events: none;">
                        <input type="checkbox" id="addon_${addon.id}" tabindex="-1">
                        <span class="addon-name">${addon.name}</span>
                    </div>
                    <span class="addon-price">+₹${addon.price}</span>
                </div>
            `).join('')}
        </div>

        <div class="order-final-preview">
            <span>Item Total with Add-ons:</span>
            <strong id="customDishPricePreview">₹${dish.price}</strong>
        </div>

        <button type="button" class="btn btn-primary btn-block" onclick="window.addCustomizedItemToCart()">
            <span>Add to Basket &bull; Rolls That Rock</span>
        </button>
    `;

    openModalDialog(elements.customizationModalBackdrop);
};

window.closeCustomizationStudio = function () {
    closeModalDialog(elements.customizationModalBackdrop);
    state.customizingItem = null;
};

window.selectSpiceLevel = function (btn, level) {
    document.querySelectorAll(".spice-choice-btn").forEach(b => {
        b.style.background = "";
        b.style.borderColor = "";
    });
    btn.style.background = "var(--gold-subtle)";
    btn.style.borderColor = "var(--gold-primary)";
    state.customSpiceLevel = level;
};

window.toggleAddon = function (card, addonId, price, name) {
    const cb = card.querySelector("input[type=checkbox]");
    cb.checked = !cb.checked;
    card.classList.toggle("selected", cb.checked);

    if (cb.checked) {
        state.selectedAddons.push({ id: addonId, name, price });
    } else {
        state.selectedAddons = state.selectedAddons.filter(a => a.id !== addonId);
    }

    const dish = state.customizingItem;
    const addTotal = state.selectedAddons.reduce((s, a) => s + a.price, 0);
    const finalPrice = dish.price + addTotal;
    document.getElementById("customDishPricePreview").textContent = `₹${finalPrice}`;
};

window.addCustomizedItemToCart = function () {
    const dish = state.customizingItem;
    if (!dish) return;

    const addTotal = state.selectedAddons.reduce((s, a) => s + a.price, 0);
    const unitPrice = dish.price + addTotal;
    const customNotes = state.selectedAddons.length > 0
        ? `[${state.customSpiceLevel}] + ${state.selectedAddons.map(a => a.name.split(' ')[1] || a.name).join(', ')}`
        : `[${state.customSpiceLevel}]`;

    state.cart.push({
        id: `${dish.id}-${Date.now()}`,
        baseDishId: dish.id,
        dbId: dish.dbId || null,
        name: dish.name,
        price: unitPrice,
        imageUrl: dish.imageUrl,
        categoryName: dish.categoryName,
        addons: state.selectedAddons.map(a => a.id),
        customNotes: customNotes,
        quantity: 1
    });

    saveCart();
    updateCartUI();
    window.closeCustomizationStudio();
    showToast(`Added custom "${dish.name}" to your basket!`);

    elements.cartCount.classList.add("bump");
    setTimeout(() => elements.cartCount.classList.remove("bump"), 300);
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
    const safeName = String(dishName).replace(/"/g, "&quot;");
    if (qty <= 0) {
        return `
            <button type="button" class="dish-add-btn" onclick="window.quickAddToCart('${dishId}')">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                <span>Add</span>
            </button>
        `;
    }
    return `
        <div class="dish-qty-stepper" role="group" aria-label="Quantity for ${safeName}">
            <button type="button" class="dish-qty-btn dish-qty-dec" onclick="window.adjustDishQtyFromCard('${dishId}', -1)" aria-label="Decrease quantity of ${safeName}">&minus;</button>
            <span class="dish-qty-count" aria-live="polite">${qty}</span>
            <button type="button" class="dish-qty-btn dish-qty-inc" onclick="window.adjustDishQtyFromCard('${dishId}', 1)" aria-label="Increase quantity of ${safeName}">+</button>
        </div>
    `;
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
            const label = isLive
                ? "KJF Kitchen + MongoDB Live"
                : "KJF API Connected (DB Standby)";
            elements.backendStatus.innerHTML = `
                <span class="status-dot online"></span>
                <span style="color: var(--success);">${label}</span>
            `;
            if (isLive) {
                await syncMenuWithBackend();
            }
        } else {
            setBackendNotice();
        }
    } catch (_) {
        setBackendNotice();
    }
}

async function syncMenuWithBackend() {
    try {
        const res = await fetch(`${API_BASE}/menu`);
        if (!res.ok) return;
        const data = await res.json();
        if (!data.success || !Array.isArray(data.items) || data.items.length === 0) return;

        const dbByName = new Map();
        for (const dbItem of data.items) {
            dbByName.set(dbItem.name.trim().toLowerCase(), dbItem);
        }

        const matchedNames = new Set();
        const synced = [];

        for (const localItem of KJF_MENU_ITEMS) {
            const key = localItem.name.trim().toLowerCase();
            const aliasKey = key === "chef special kebab (6 pcs)" ? "chef special (6 pcs)" : key;
            const dbMatch = dbByName.get(key) || dbByName.get(aliasKey);

            if (dbMatch) {
                matchedNames.add(dbMatch.name.trim().toLowerCase());
                synced.push({
                    ...localItem,
                    id: dbMatch.id || dbMatch._id || localItem.id,
                    dbId: dbMatch._id,
                    price: dbMatch.price,
                    isAvailable: dbMatch.isAvailable !== false,
                    description: dbMatch.description || localItem.description,
                    imageUrl: dbMatch.imageUrl || localItem.imageUrl
                });
            }
        }

        for (const dbItem of data.items) {
            const key = dbItem.name.trim().toLowerCase();
            if (!matchedNames.has(key)) {
                synced.push({
                    id: dbItem.id || dbItem._id,
                    dbId: dbItem._id,
                    name: dbItem.name,
                    categoryName: dbItem.categoryName || (dbItem.category && dbItem.category.name) || "KJF Special Rolls",
                    price: dbItem.price,
                    description: dbItem.description,
                    imageUrl: dbItem.imageUrl || "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=800&q=80",
                    isVegetarian: Boolean(dbItem.isVegetarian),
                    isChefSpecial: Boolean(dbItem.isChefSpecial),
                    isAvailable: dbItem.isAvailable !== false,
                    calories: dbItem.calories || "Hot & Fresh",
                    spiceLevel: dbItem.spiceLevel || "Classic Spiced",
                    pairing: dbItem.pairing || "Kulhad Masala Chai"
                });
            }
        }

        if (synced.length > 0) {
            state.menuItems = synced;
            const countAllEl = document.getElementById("countAll");
            if (countAllEl) countAllEl.textContent = String(synced.length);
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
    elements.backendStatus.innerHTML = `
        <span class="status-dot online"></span>
        <span>KJF Live &bull; Available on Zomato & Swiggy</span>
    `;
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

    elements.categoryTabs.addEventListener("click", (e) => {
        const tab = e.target.closest(".cat-tab");
        if (!tab) return;
        document.querySelectorAll(".cat-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        state.activeCategory = tab.dataset.category;
        renderMenu();
    });

    elements.vegOnlyFilter.addEventListener("change", (e) => {
        state.vegOnly = e.target.checked;
        renderMenu();
    });

    elements.sortSelect.addEventListener("change", (e) => {
        state.sortBy = e.target.value;
        renderMenu();
    });

    elements.clearFiltersBtn.addEventListener("click", window.resetMenuFilters);

    elements.searchTrigger.addEventListener("click", () => {
        openModalDialog(elements.searchOverlay);
        elements.modalSearchInput?.focus();
    });
    elements.closeSearchBtn.addEventListener("click", () => {
        closeModalDialog(elements.searchOverlay);
    });
    elements.modalSearchInput.addEventListener("input", (e) => {
        state.searchQuery = e.target.value;
        renderMenu();
    });

    document.querySelectorAll(".quick-tag").forEach(tag => {
        tag.addEventListener("click", () => {
            const term = tag.dataset.search;
            elements.modalSearchInput.value = term;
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
        link.addEventListener("click", () => {
            const cat = link.dataset.catLink;
            if (!cat) return;
            state.activeCategory = cat;
            document.querySelectorAll(".cat-tab").forEach(t => {
                t.classList.toggle("active", t.dataset.category === cat);
            });
            renderMenu();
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
    state.activeCategory = "all";
    state.searchQuery = "";
    state.vegOnly = false;
    elements.vegOnlyFilter.checked = false;
    elements.modalSearchInput.value = "";
    document.querySelectorAll(".cat-tab").forEach(tab => {
        tab.classList.toggle("active", tab.dataset.category === "all");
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

    if (elements.customerIconTrigger) {
        elements.customerIconTrigger.classList.toggle("logged-in", isLogged);
        elements.customerIconTrigger.title = isLogged ? `Account: ${state.customerUser.name}` : "Sign In / Register";
        elements.customerIconTrigger.setAttribute(
            "aria-label",
            isLogged ? `Customer Account (${state.customerUser.name})` : "Sign In or View Account"
        );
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

const ROLL_EASING = "cubic-bezier(0.16, 1, 0.3, 1)";

/**
 * Determines whether a pointer entered or exited closer to the top or bottom edge.
 */
function detectCursorVerticalEdge(element, clientY) {
    const rect = element.getBoundingClientRect();
    const midpoint = rect.top + rect.height / 2;
    return clientY <= midpoint ? "top" : "bottom";
}

/**
 * Attaches GPU-composited directional roll-on hover animations (60fps translate3d)
 * to vertical navigation items on desktop pointers without forced reflows.
 */
function setupDirectionalRollItems(root) {
    if (!root) return;
    const fineHover = typeof matchMedia === "function" && matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduceMotion = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fineHover || reduceMotion) return;

    root.querySelectorAll(".roll-nav-item").forEach((item) => {
        const pillBg = item.querySelector(".roll-pill-bg");
        const textTrack = item.querySelector(".roll-text-track");
        if (!pillBg || !textTrack || typeof pillBg.animate !== "function") return;

        let pillAnim = null;
        let trackAnim = null;

        item.addEventListener("mouseenter", (e) => {
            const edge = detectCursorVerticalEdge(item, e.clientY);
            if (pillAnim) pillAnim.cancel();
            if (trackAnim) trackAnim.cancel();

            // Enter from top -> roll downward; enter from bottom -> roll upward
            const pillStartY = edge === "top" ? "-104%" : "104%";
            const textEndY = edge === "top" ? "100%" : "-100%";

            pillBg.style.opacity = "1";
            pillAnim = pillBg.animate(
                [
                    { transform: `translate3d(0, ${pillStartY}, 0)`, opacity: 1 },
                    { transform: "translate3d(0, 0, 0)", opacity: 1 }
                ],
                { duration: 420, easing: ROLL_EASING, fill: "forwards" }
            );
            pillAnim.finished.catch(() => {});

            trackAnim = textTrack.animate(
                [
                    { transform: "translate3d(0, 0, 0)" },
                    { transform: `translate3d(0, ${textEndY}, 0)` }
                ],
                { duration: 460, easing: ROLL_EASING, fill: "forwards" }
            );
            trackAnim.finished.catch(() => {});
        });

        item.addEventListener("mouseleave", (e) => {
            const edge = detectCursorVerticalEdge(item, e.clientY);
            if (pillAnim) pillAnim.cancel();
            if (trackAnim) trackAnim.cancel();

            // Exit through bottom -> sweep downward; exit through top -> sweep upward
            const pillEndY = edge === "top" ? "-104%" : "104%";
            const textEndY = edge === "top" ? "-100%" : "100%";

            const currentExitPill = pillBg.animate(
                [{ transform: `translate3d(0, ${pillEndY}, 0)`, opacity: 1 }],
                { duration: 360, easing: ROLL_EASING, fill: "forwards" }
            );
            pillAnim = currentExitPill;
            currentExitPill.finished
                .then(() => {
                    if (pillAnim === currentExitPill) {
                        pillBg.style.opacity = "0";
                    }
                })
                .catch(() => {});

            const currentExitTrack = textTrack.animate(
                [
                    { transform: "translate3d(0, 0, 0)" },
                    { transform: `translate3d(0, ${textEndY}, 0)` }
                ],
                { duration: 420, easing: ROLL_EASING, fill: "forwards" }
            );
            trackAnim = currentExitTrack;
            currentExitTrack.finished
                .then(() => {
                    if (trackAnim === currentExitTrack) {
                        currentExitTrack.cancel();
                    }
                })
                .catch(() => {});
        });
    });
}

/**
 * Syncs the active indicator dot in the navigation card with scroll position and clicks.
 */
function setupActiveSectionObserver(navItems, panel) {
    if (!navItems.length) return;

    const setActiveItem = (targetId) => {
        navItems.forEach((link) => {
            const match = link.dataset.navSection === targetId;
            link.classList.toggle("is-active", match);
            if (match) link.setAttribute("aria-current", "page");
            else link.removeAttribute("aria-current");
        });
    };

    navItems.forEach((link) => {
        link.addEventListener("click", (e) => {
            if (link.dataset.navSection) setActiveItem(link.dataset.navSection);
            if (panel && typeof panel.hidePopover === "function") panel.hidePopover();
            const href = link.getAttribute("href");
            if (href && href.startsWith("#")) {
                e.preventDefault();
                window.navigateToSection(href);
            }
        });
    });

    if (typeof IntersectionObserver !== "function") return;
    const sections = navItems
        .map((link) => document.getElementById(link.dataset.navSection || ""))
        .filter(Boolean);

    const observer = new IntersectionObserver(
        (entries) => {
            const visible = entries
                .filter((entry) => entry.isIntersecting)
                .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
            if (visible?.target?.id) {
                setActiveItem(visible.target.id);
            }
        },
        { rootMargin: "-30% 0px -50% 0px", threshold: [0.15, 0.4] }
    );
    sections.forEach((section) => observer.observe(section));
}

/**
 * Handles MongoDB-backed newsletter submissions from the middle popup card.
 */
function setupNewsletterSignupForm() {
    const form = document.getElementById("navNewsletterForm");
    const emailInput = document.getElementById("navNewsletterEmail");
    const submitBtn = document.getElementById("navNewsletterSubmit");
    const feedback = document.getElementById("navNewsletterFeedback");
    if (!form || !emailInput || !submitBtn || !feedback) return;

    const setFeedback = (msg, statusClass = "") => {
        feedback.textContent = msg;
        feedback.classList.remove("is-success", "is-error");
        if (statusClass) feedback.classList.add(statusClass);
    };

    emailInput.addEventListener("input", () => {
        if (feedback.classList.contains("is-error")) setFeedback("");
    });

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = emailInput.value.trim().toLowerCase();
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setFeedback("Please enter a valid email address.", "is-error");
            emailInput.focus();
            return;
        }

        submitBtn.disabled = true;
        setFeedback("Subscribing...");

        try {
            const res = await fetch(`${API_BASE}/newsletter`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, source: "navbar-popup" })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data.success) {
                throw new Error(data.message || "Could not subscribe right now.");
            }
            setFeedback(data.message || "Subscribed!", "is-success");
            emailInput.value = "";
            showToast(data.message || "Subscribed for Barasat specials!", "success");
        } catch (err) {
            setFeedback(err.message || "Subscription failed. Please try again.", "is-error");
        } finally {
            submitBtn.disabled = false;
        }
    });
}

/**
 * Smoothly transitions between the Hero Homepage and Menu / target sections using
 * Same-Document View Transitions with focus routing and Lenis synchronization.
 */
function setupRouteTransitions() {
    const pageStage = document.getElementById("pageStage");
    const stackedPopover = document.getElementById("stackedNavPopover");

    const computeTargetY = (targetEl) => {
        if (!targetEl || targetEl.id === "heroSection") return 0;
        const headerEl = document.getElementById("header");
        const headerOffset = headerEl ? headerEl.offsetHeight + 8 : 78;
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

    const applyImmediateScroll = (targetY) => {
        if (window.kjfLenis) {
            window.kjfLenis.scrollTo(targetY, { immediate: true, force: true });
        } else {
            window.scrollTo({ top: targetY, behavior: "instant" });
        }
        if (tandoorSmoke) tandoorSmoke.syncScroll(targetY);
    };

    window.navigateToSection = (hashOrId) => {
        const cleanId = (!hashOrId || hashOrId === "#") ? "heroSection" : String(hashOrId).replace(/^#/, "");
        const targetEl = document.getElementById(cleanId);
        if (!targetEl) return;

        if (stackedPopover) {
            try {
                if (stackedPopover.matches(":popover-open") || stackedPopover.classList.contains(":popover-open")) {
                    stackedPopover.hidePopover?.();
                }
            } catch (_) {}
        }

        const currentY = window.scrollY || window.pageYOffset || 0;
        const targetY = computeTargetY(targetEl);
        const reduceMotion = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
        const distance = Math.abs(targetY - currentY);

        if (reduceMotion) {
            applyImmediateScroll(targetY);
            focusDestination(targetEl);
            return;
        }

        if (pageStage && typeof document.startViewTransition === "function" && distance > 140) {
            pageStage.style.viewTransitionName = "page-stage";
            const transition = document.startViewTransition(() => {
                applyImmediateScroll(targetY);
            });
            transition.finished.finally(() => {
                pageStage.style.viewTransitionName = "";
                focusDestination(targetEl);
            });
            return;
        }

        if (window.kjfLenis) {
            window.kjfLenis.scrollTo(targetY, {
                duration: 0.9,
                onComplete: () => focusDestination(targetEl)
            });
        } else {
            window.scrollTo({ top: targetY, behavior: "smooth" });
            setTimeout(() => focusDestination(targetEl), 420);
        }
    };

    // Intercept all internal hash links outside the stacked nav (hero CTAs, header CTA, footer links)
    document.addEventListener("click", (e) => {
        const link = e.target.closest('a[href^="#"]');
        if (!link || link.closest("#stackedNavPopover")) return;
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

/**
 * Initializes GPU-friendly Lenis smooth inertial scrolling (honoring reduced-motion).
 */
async function setupLenisSmoothScrolling() {
    if (
        typeof matchMedia === "function" &&
        !matchMedia("(prefers-reduced-motion: no-preference)").matches
    ) {
        return;
    }

    try {
        const mod = await import("https://unpkg.com/lenis@1.3.29/dist/lenis.mjs");
        const Lenis = mod.default || mod.Lenis;
        if (typeof Lenis !== "function") return;

        const lenis = new Lenis({
            lerp: 0.11,
            smoothWheel: true,
            wheelMultiplier: 1.0,
            touchMultiplier: 1.3,
            autoRaf: false
        });
        window.kjfLenis = lenis;

        lenis.on("scroll", ({ scroll }) => {
            if (tandoorSmoke) tandoorSmoke.syncScroll(scroll);
        });

        let lenisRafId = null;
        const tick = (time) => {
            lenis.raf(time);
            if (!document.hidden) {
                lenisRafId = requestAnimationFrame(tick);
            } else {
                lenisRafId = null;
            }
        };
        lenisRafId = requestAnimationFrame(tick);

        document.addEventListener("visibilitychange", () => {
            if (!document.hidden && lenisRafId === null) {
                lenisRafId = requestAnimationFrame(tick);
            }
        });
    } catch (_) {
        // Fallback smoothly to native scrolling if offline/CSP blocks CDN
    }
}

/**
 * Configures the floating stacked modular card menu popover, labels, and fallback anchoring.
 */
function setupStackedNavigation() {
    if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
        import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js").catch(() => {});
    }

    const trigger = document.getElementById("navMenuTrigger");
    const triggerLabel = document.getElementById("navMenuTriggerLabel");
    const panel = document.getElementById("stackedNavPopover");
    if (!trigger || !panel) return;

    const positionFallback = () => {
        if (CSS.supports("position-area", "block-end")) return;
        const tRect = trigger.getBoundingClientRect();
        const pRect = panel.getBoundingClientRect();
        const pad = 10;
        let top = tRect.bottom + 10;
        if (top + pRect.height > window.innerHeight - pad) {
            top = Math.max(pad, Math.min(tRect.bottom + 10, window.innerHeight - pRect.height - pad));
        }
        const left = Math.max(pad, Math.min(tRect.right - pRect.width, window.innerWidth - pRect.width - pad));
        panel.style.top = `${Math.round(top)}px`;
        panel.style.left = `${Math.round(left)}px`;
    };

    const syncTriggerState = (isOpen) => {
        trigger.setAttribute("aria-expanded", String(isOpen));
        if (triggerLabel) triggerLabel.textContent = isOpen ? "CLOSE" : "MENU";
    };

    panel.addEventListener("toggle", (e) => {
        const isOpen = e.newState === "open";
        syncTriggerState(isOpen);
        if (isOpen) {
            requestAnimationFrame(positionFallback);
        }
    });

    const isPopoverOpen = () => {
        if (panel.classList.contains(":popover-open")) return true;
        try {
            return panel.matches(":popover-open");
        } catch (_) {
            return false;
        }
    };

    window.addEventListener("resize", () => {
        if (isPopoverOpen()) {
            requestAnimationFrame(positionFallback);
        }
    });

    const bannerLink = panel.querySelector(".nav-banner-link");
    if (bannerLink) {
        bannerLink.addEventListener("click", () => {
            if (typeof panel.hidePopover === "function") panel.hidePopover();
        });
    }

    const navItems = Array.from(panel.querySelectorAll(".roll-nav-item"));
    setupDirectionalRollItems(panel);
    setupActiveSectionObserver(navItems, panel);
    setupNewsletterSignupForm();
}

// App Boot
window.addEventListener("DOMContentLoaded", () => {
    document.body.dataset.smoke = state.smokeMode;
    tandoorSmoke = new TandoorSmokeSimulation(elements.smokeCanvas);
    setupEventListeners();
    setupStackedNavigation();
    setupRouteTransitions();
    setupHeroAnimationPause();
    setupLenisSmoothScrolling();
    renderCombo(0, 1);
    updateCartUI();
    renderMenu();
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
