import dotenv from "dotenv";
import mongoose from "mongoose";
import Category from "../models/Category.js";
import MenuItem from "../models/MenuItem.js";
import { ensureDefaultAdmin } from "../utils/initAdmin.js";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: resolve(scriptDirectory, "../.env") });

const categories = [
    { name: "KJF Special Rolls", description: "Everyday rolls for every mood, tossed on hot tawa" },
    { name: "Kebabs & Tikkas", description: "Charcoal-roasted tikkas and tender kebabs" },
    { name: "Seekh Kebab", description: "Juicy minced chicken and mutton skewers" },
    { name: "Shawarma", description: "Middle Eastern spiced chicken rolls and salad" },
    { name: "Momos & Fries", description: "Steamed Himalayan dumplings and crispy seasoned fries" },
    { name: "Tea & Coffee", description: "Chai Garam, Chaye Bolo, Chaye Chaye! Kadak tea and coffee" }
];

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
        imageUrl: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/95/Plate_of_chips_at_the_Chalet_Cafe%2C_Cowfold%2C_West_Sussex%2C_England.jpg/960px-Plate_of_chips_at_the_Chalet_Cafe%2C_Cowfold%2C_West_Sussex%2C_England.jpg",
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

async function seed() {
    const uri = process.env.MONGO_URI;
    if (!uri) {
        console.error("MONGO_URI is missing in .env");
        process.exit(1);
    }

    console.log("Connecting to MongoDB for seeding...");
    await mongoose.connect(uri, {
        dbName: "restaurant_db",
        serverSelectionTimeoutMS: 5000
    });
    console.log("Connected to MongoDB.");

    // 1. Seed Categories
    const categoryMap = new Map();
    for (const catData of categories) {
        const cat = await Category.findOneAndUpdate(
            { name: catData.name },
            { $set: { description: catData.description, isActive: true } },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        categoryMap.set(cat.name, cat._id);
    }
    console.log(`Seeded ${categories.length} categories.`);

    // 2. Seed All Menu Items from frontend/app.js
    let seededCount = 0;
    for (const item of KJF_MENU_ITEMS) {
        const categoryId = categoryMap.get(item.categoryName) || null;
        await MenuItem.findOneAndUpdate(
            { name: item.name },
            {
                $set: {
                    id: item.id || `item-${seededCount + 1}`,
                    categoryName: item.categoryName,
                    category: categoryId,
                    price: item.price,
                    description: item.description,
                    imageUrl: item.imageUrl || "",
                    isVegetarian: Boolean(item.isVegetarian),
                    isChefSpecial: Boolean(item.isChefSpecial),
                    calories: item.calories || "",
                    spiceLevel: item.spiceLevel || "Medium Spiced",
                    pairing: item.pairing || "Kulhad Masala Chai",
                    isAvailable: true
                }
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        seededCount++;
    }
    console.log(`Successfully seeded ${seededCount} authentic KJF menu items with rich metadata!`);

    // 3. Ensure Default Admin exists
    await ensureDefaultAdmin();

    console.log("Database seeding completed successfully!");
    await mongoose.disconnect();
    process.exit(0);
}

seed().catch((err) => {
    console.error("Seeding failed:", err);
    process.exit(1);
});
