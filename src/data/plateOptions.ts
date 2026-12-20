import type { DishPlateConfig, MenuItem, PlateOption } from "@/types";

const MIXABLE_RICE_AND_BEANS: PlateOption[] = [
  {
    id: "side-mix-jollof",
    name: "Jollof Rice (Mix)",
    price: 1200,
    emoji: "🍛",
    description: "Add smoky party jollof scoop on this plate",
  },
  {
    id: "side-mix-fried-rice",
    name: "Fried Rice (Mix)",
    price: 1400,
    emoji: "🍚",
    description: "Add Nigerian fried rice scoop on this plate",
  },
  {
    id: "side-mix-coconut-rice",
    name: "Coconut Rice (Mix)",
    price: 1100,
    emoji: "🥥",
    description: "Add creamy coconut rice scoop",
  },
  {
    id: "side-mix-native-jollof",
    name: "Native Jollof (Mix)",
    price: 1350,
    emoji: "🥘",
    description: "Add village-style palm oil jollof scoop",
  },
  {
    id: "side-white-rice",
    name: "White Rice (Scoop)",
    price: 900,
    emoji: "🍚",
    description: "Steamed fluffy white rice",
  },
  {
    id: "side-ofada",
    name: "Ofada Rice & Sauce",
    price: 1500,
    emoji: "🍃",
    description: "Local brown rice with ayamase",
  },
  {
    id: "side-beans",
    name: "Stewed Beans (Ewa)",
    price: 600,
    emoji: "🍲",
    description: "Soft honey beans with palm oil sauce",
  },
  {
    id: "side-beans-plain",
    name: "Plain Honey Beans",
    price: 500,
    emoji: "🫘",
    description: "Classic rice & beans pairing",
  },
];

const RICE_CLASSIC_SIDES: PlateOption[] = [
  {
    id: "side-dodo",
    name: "Fried Plantain (Dodo)",
    price: 700,
    emoji: "🍌",
    description: "Sweet golden ripe plantain slices",
  },
  {
    id: "side-moimoi",
    name: "Moi Moi",
    price: 800,
    emoji: "🫘",
    description: "Steamed savory bean pudding",
  },
  {
    id: "side-coleslaw",
    name: "Coleslaw",
    price: 500,
    emoji: "🥗",
    description: "Fresh creamy cabbage & carrot slaw",
  },
  {
    id: "side-salad",
    name: "Nigerian Salad",
    price: 500,
    emoji: "🥒",
    description: "Lettuce, tomatoes, cucumber & sweet corn",
  },
  {
    id: "side-pepper-sauce",
    name: "Extra Pepper Sauce",
    price: 300,
    emoji: "🌶️",
    description: "Rich spicy ata dindin stew",
  },
];

const RICE_SIDES: PlateOption[] = [
  ...MIXABLE_RICE_AND_BEANS,
  ...RICE_CLASSIC_SIDES,
];

function getRiceSidesForDish(dishName: string): PlateOption[] {
  const lower = dishName.toLowerCase();
  const isJollofOnly = lower.includes("jollof") && !lower.includes("native");
  const isFried = lower.includes("fried rice");
  const isCoconut = lower.includes("coconut");
  const isNative = lower.includes("native");

  return RICE_SIDES.filter((opt) => {
    if (isJollofOnly && opt.id === "side-mix-jollof") return false;
    if (isFried && opt.id === "side-mix-fried-rice") return false;
    if (isCoconut && opt.id === "side-mix-coconut-rice") return false;
    if (isNative && opt.id === "side-mix-native-jollof") return false;
    return true;
  });
}

const RICE_PROTEINS: PlateOption[] = [
  {
    id: "prot-grilled-chicken",
    name: "Grilled Chicken",
    price: 1800,
    emoji: "🍗",
    description: "Smoky spiced chicken quarter",
  },
  {
    id: "prot-beef",
    name: "Fried Beef",
    price: 1000,
    emoji: "🥩",
    description: "Tender seasoned beef chunk",
  },
  {
    id: "prot-turkey",
    name: "Peppered Turkey",
    price: 2500,
    emoji: "🦃",
    description: "Juicy fried turkey wing",
  },
  {
    id: "prot-fish",
    name: "Fried Fish (Titus)",
    price: 1200,
    emoji: "🐟",
    description: "Crispy golden mackerel cut",
  },
  {
    id: "prot-egg",
    name: "Boiled Egg",
    price: 400,
    emoji: "🥚",
    description: "Classic party rice companion",
  },
  {
    id: "prot-gizzard",
    name: "Peppered Gizzard",
    price: 1500,
    emoji: "🍢",
    description: "Spicy sautéed chicken gizzard",
  },
  {
    id: "prot-ponmo",
    name: "Cow Skin (Ponmo)",
    price: 600,
    emoji: "🍖",
    description: "Soft peppered ponmo strip",
  },
];

const NATIVE_JOLLOF_PROTEINS: PlateOption[] = [
  {
    id: "prot-assorted",
    name: "Assorted Meat",
    price: 1500,
    emoji: "🍖",
    description: "Mix of beef, tripe & cow skin",
  },
  {
    id: "prot-stockfish",
    name: "Stockfish (Panla)",
    price: 1800,
    emoji: "🐟",
    description: "Flaky smoked panla fish",
  },
  {
    id: "prot-ponmo",
    name: "Cow Skin (Ponmo)",
    price: 600,
    emoji: "🥩",
    description: "Soft palm-oil braised ponmo",
  },
  {
    id: "prot-dry-fish",
    name: "Smoked Dry Fish",
    price: 1500,
    emoji: "🐠",
    description: "Rich smoky traditional fish",
  },
  {
    id: "prot-grilled-chicken",
    name: "Grilled Chicken",
    price: 1800,
    emoji: "🍗",
    description: "Smoky spiced chicken quarter",
  },
  {
    id: "prot-egg",
    name: "Boiled Egg",
    price: 400,
    emoji: "🥚",
  },
];

const SWALLOW_SIDES: PlateOption[] = [
  {
    id: "side-pounded-yam",
    name: "Pounded Yam",
    price: 1500,
    emoji: "⚪",
    description: "Smooth, stretchy wrap",
  },
  {
    id: "side-amala",
    name: "Amala",
    price: 1000,
    emoji: "🟤",
    description: "Hot soft yam flour wrap",
  },
  {
    id: "side-eba",
    name: "Eba (Garri)",
    price: 800,
    emoji: "🟡",
    description: "Firm golden ijebu/yellow garri",
  },
  {
    id: "side-semo",
    name: "Semovita",
    price: 1000,
    emoji: "🤍",
    description: "Soft silky semo wrap",
  },
  {
    id: "side-fufu",
    name: "Fufu",
    price: 900,
    emoji: "🥟",
    description: "Traditional cassava swallow",
  },
  {
    id: "side-extra-soup",
    name: "Extra Soup Ladle",
    price: 500,
    emoji: "🥣",
    description: "More rich soup on top",
  },
  {
    id: "side-mix-ewedu",
    name: "Ewedu & Gbegiri (Mix)",
    price: 700,
    emoji: "🍃",
    description: "Classic abula soup mix",
  },
  {
    id: "side-white-rice",
    name: "White Rice (Side)",
    price: 900,
    emoji: "🍚",
    description: "Pair your soup with white rice",
  },
];

const SOUP_PAIRINGS_FOR_SWALLOW: PlateOption[] = [
  {
    id: "side-soup-egusi",
    name: "Egusi Soup",
    price: 1500,
    emoji: "🍲",
    description: "Rich melon seed soup",
  },
  {
    id: "side-soup-efo",
    name: "Efo Riro",
    price: 1500,
    emoji: "🥬",
    description: "Yoruba spinach stew",
  },
  {
    id: "side-soup-ogbono",
    name: "Ogbono Soup",
    price: 1400,
    emoji: "🥣",
    description: "Smooth draw soup",
  },
  {
    id: "side-soup-ewedu",
    name: "Ewedu & Gbegiri",
    price: 1200,
    emoji: "🍃",
    description: "Classic abula duo",
  },
  {
    id: "side-soup-stew",
    name: "Pepper Stew (Obe Ata)",
    price: 700,
    emoji: "🌶️",
    description: "Smoky palm oil stew",
  },
];

const SOUP_PROTEINS: PlateOption[] = [
  {
    id: "prot-beef",
    name: "Beef",
    price: 1000,
    emoji: "🥩",
    description: "Tender slow-cooked beef",
  },
  {
    id: "prot-assorted",
    name: "Assorted Meat (Orishirishi)",
    price: 1500,
    emoji: "🍖",
    description: "Mixed beef, shaki & ponmo",
  },
  {
    id: "prot-goat",
    name: "Goat Meat",
    price: 1800,
    emoji: "🐐",
    description: "Flavorful bone-in goat meat",
  },
  {
    id: "prot-stockfish",
    name: "Stockfish (Panla)",
    price: 1800,
    emoji: "🐟",
    description: "Rich savory stockfish cut",
  },
  {
    id: "prot-dry-fish",
    name: "Dry Fish",
    price: 1500,
    emoji: "🐠",
    description: "Smoked whole fish piece",
  },
  {
    id: "prot-ponmo",
    name: "Cow Skin (Ponmo)",
    price: 600,
    emoji: "🟫",
    description: "Soft gelatinous ponmo",
  },
  {
    id: "prot-shaki",
    name: "Shaki (Tripe)",
    price: 1200,
    emoji: "🍲",
    description: "Chewy classic tripe cut",
  },
];

const GRILL_SIDES: PlateOption[] = [
  {
    id: "side-onions",
    name: "Fresh Onions & Cabbage",
    price: 0,
    emoji: "🧅",
    included: true,
    description: "Complimentary suya garnish",
  },
  {
    id: "side-fried-yam",
    name: "Fried Yam (Dundun)",
    price: 800,
    emoji: "🍟",
    description: "Crispy yam chips with pepper",
  },
  {
    id: "side-dodo",
    name: "Fried Plantain (Dodo)",
    price: 700,
    emoji: "🍌",
    description: "Sweet caramelized plantain",
  },
  {
    id: "side-pepper-sauce",
    name: "Spicy Yaji / Pepper Sauce",
    price: 300,
    emoji: "🌶️",
    description: "Extra fiery dipping sauce",
  },
  {
    id: "side-coleslaw",
    name: "Coleslaw",
    price: 500,
    emoji: "🥗",
    description: "Cool creamy cabbage slaw",
  },
  {
    id: "side-masa",
    name: "Masa (Rice Cake)",
    price: 900,
    emoji: "🫓",
    description: "Soft northern rice cakes",
  },
  {
    id: "side-mix-jollof",
    name: "Jollof Rice (Side)",
    price: 1200,
    emoji: "🍛",
    description: "Pair grill with smoky jollof rice",
  },
  {
    id: "side-mix-fried-rice",
    name: "Fried Rice (Side)",
    price: 1400,
    emoji: "🍚",
    description: "Pair grill with fried rice",
  },
  {
    id: "side-white-rice",
    name: "White Rice & Stew",
    price: 1100,
    emoji: "🍛",
    description: "Fluffy white rice with pepper stew",
  },
];

const FISH_SIDES: PlateOption[] = [
  {
    id: "side-pepper-sauce",
    name: "Grilled Pepper Sauce",
    price: 0,
    emoji: "🌶️",
    included: true,
    description: "Included on top of the fish",
  },
  {
    id: "side-bole",
    name: "Bole (Roasted Plantain)",
    price: 800,
    emoji: "🍌",
    description: "Smoky charcoal-roasted plantain",
  },
  {
    id: "side-roasted-yam",
    name: "Roasted Yam",
    price: 800,
    emoji: "🥔",
    description: "Warm grilled yam slices",
  },
  {
    id: "side-coleslaw",
    name: "Coleslaw",
    price: 500,
    emoji: "🥗",
    description: "Cool creamy side slaw",
  },
  {
    id: "side-dodo",
    name: "Fried Plantain",
    price: 700,
    emoji: "🍌",
  },
  {
    id: "side-mix-jollof",
    name: "Jollof Rice (Side)",
    price: 1200,
    emoji: "🍛",
    description: "Pair fish with smoky jollof",
  },
  {
    id: "side-mix-fried-rice",
    name: "Fried Rice (Side)",
    price: 1400,
    emoji: "🍚",
    description: "Pair fish with fried rice",
  },
];

const GRILL_EXTRA_PROTEINS: PlateOption[] = [
  {
    id: "prot-extra-suya",
    name: "Extra Suya Beef",
    price: 1500,
    emoji: "🍢",
    description: "Additional yaji beef skewers",
  },
  {
    id: "prot-gizzard",
    name: "Peppered Gizzard",
    price: 1500,
    emoji: "🍗",
    description: "Spicy sautéed gizzard bites",
  },
  {
    id: "prot-wing",
    name: "Grilled Chicken Wing",
    price: 1200,
    emoji: "🍗",
    description: "Char-grilled smoky wing",
  },
  {
    id: "prot-ponmo",
    name: "Cow Skin (Ponmo)",
    price: 600,
    emoji: "🍖",
    description: "Peppered soft ponmo",
  },
  {
    id: "prot-kidney",
    name: "Spicy Kidney / Liver",
    price: 1000,
    emoji: "🥩",
  },
];

const STREET_FOOD_PROTEINS: PlateOption[] = [
  {
    id: "prot-egg",
    name: "Boiled Egg",
    price: 400,
    emoji: "🥚",
  },
  {
    id: "prot-sausage",
    name: "Grilled Sausage",
    price: 500,
    emoji: "🌭",
  },
  {
    id: "prot-gizzard",
    name: "Peppered Gizzard",
    price: 1200,
    emoji: "🍢",
  },
  {
    id: "prot-fish",
    name: "Fried Fish",
    price: 1000,
    emoji: "🐟",
  },
];

const CAT_RICE = "11111111-1111-1111-1111-111111111111";
const CAT_GRILL = "22222222-2222-2222-2222-222222222222";
const CAT_SOUP = "33333333-3333-3333-3333-333333333333";
const CAT_STREET = "44444444-4444-4444-4444-444444444444";
const CAT_DRINK = "55555555-5555-5555-5555-555555555555";

export function getDishPlateConfig(item: MenuItem): DishPlateConfig {
  const name = item.name.toLowerCase();
  const tags = item.tags.map((t) => t.toLowerCase());

  // 1. Drinks
  if (item.category_id === CAT_DRINK || tags.includes("drink")) {
    const isChapman = name.includes("chapman");
    const isZobo = name.includes("zobo");
    const sides: PlateOption[] = [
      {
        id: "side-chilled",
        name: "Chilled (Ice Cold)",
        price: 0,
        emoji: "🧊",
        included: true,
      },
      {
        id: "side-extra-ice",
        name: "Extra Ice Cubes",
        price: 0,
        emoji: "❄️",
        included: true,
      },
      {
        id: "side-room-temp",
        name: "Room Temperature",
        price: 0,
        emoji: "🌡️",
        included: true,
      },
    ];
    if (isChapman) {
      sides.push({
        id: "side-garnish",
        name: "Extra Cucumber & Lemon",
        price: 200,
        emoji: "🍋",
      });
    }
    if (isZobo) {
      sides.push({
        id: "side-ginger",
        name: "Extra Ginger Kick",
        price: 0,
        emoji: "🫚",
        included: true,
      });
    }
    return {
      portionSingular: isChapman ? "glass" : "bottle",
      portionPlural: isChapman ? "glasses" : "bottles",
      portionPrompt: isChapman
        ? "How many glasses?"
        : "How many bottles?",
      portionHelper: "Freshly chilled and sealed for delivery",
      sidesTitle: "Serving Preference",
      sidesSubtitle: "How would you like it served?",
      proteinsTitle: "",
      proteinsSubtitle: "",
      plateUnitSingular: "drink",
      plateUnitPlural: "drinks",
      isDrink: true,
      maxPortions: 10,
      sides,
      proteins: [],
    };
  }

  // 2. Rice Dishes
  if (item.category_id === CAT_RICE || name.includes("rice") || name.includes("jollof")) {
    const isNative = name.includes("native");
    return {
      portionSingular: "portion",
      portionPlural: "portions",
      portionPrompt: `How many portions of ${item.name}?`,
      portionHelper: "1 portion = 1 full scoop base on your plate",
      sidesTitle: "Mix Foods & Side Dishes",
      sidesSubtitle: "Mix rice & rice, rice & beans, plantain, or moi moi on the same plate",
      proteinsTitle: "Pick Your Proteins",
      proteinsSubtitle: "Choose as many meats, fish, or eggs as you want",
      plateUnitSingular: "plate",
      plateUnitPlural: "plates",
      isDrink: false,
      maxPortions: 6,
      sides: getRiceSidesForDish(item.name),
      proteins: isNative ? NATIVE_JOLLOF_PROTEINS : RICE_PROTEINS,
    };
  }

  // 3. Soups & Swallows
  if (item.category_id === CAT_SOUP || tags.includes("soup") || tags.includes("swallow")) {
    const isSwallowOnly =
      tags.includes("swallow") ||
      name.includes("pounded yam") ||
      name.includes("amala") ||
      name.includes("eba") ||
      name.includes("semo") ||
      name.includes("fufu");

    if (isSwallowOnly) {
      return {
        portionSingular: "wrap",
        portionPlural: "wraps",
        portionPrompt: `How many wraps of ${item.name}?`,
        portionHelper: "Soft, hot wraps packed fresh in thermal foil",
        sidesTitle: "Pick Your Soup(s)",
        sidesSubtitle: "Select the soup to go with your swallow",
        proteinsTitle: "Add Proteins to Your Soup",
        proteinsSubtitle: "Point to every meat or fish you want inside",
        plateUnitSingular: "plate",
        plateUnitPlural: "plates",
        isDrink: false,
        maxPortions: 6,
        sides: SOUP_PAIRINGS_FOR_SWALLOW,
        proteins: SOUP_PROTEINS,
      };
    }

    return {
      portionSingular: "bowl",
      portionPlural: "bowls",
      portionPrompt: `How many bowls of ${item.name}?`,
      portionHelper: "1 bowl serves generously with your swallow",
      sidesTitle: "Choose Swallow(s) & Extras",
      sidesSubtitle: "Every soup plate loves a good swallow",
      proteinsTitle: "Add Proteins (Meats & Fish)",
      proteinsSubtitle: "Mix and match like ordering straight from the pot",
      plateUnitSingular: "plate",
      plateUnitPlural: "plates",
      isDrink: false,
      maxPortions: 6,
      sides: SWALLOW_SIDES,
      proteins: SOUP_PROTEINS,
    };
  }

  // 4. Grilled & Roasted
  if (item.category_id === CAT_GRILL || tags.includes("grilled")) {
    const isFish = name.includes("fish");
    return {
      portionSingular: "portion",
      portionPlural: "portions",
      portionPrompt: `How many portions of ${item.name}?`,
      portionHelper: "Served smoky hot straight off the grill",
      sidesTitle: isFish ? "Choose Sides for Your Fish" : "Choose Grill Sides",
      sidesSubtitle: "Pair with yam, plantain, or pepper sauce",
      proteinsTitle: "Add Extra Proteins",
      proteinsSubtitle: "Want extra meat or gizzard on the same plate?",
      plateUnitSingular: "plate",
      plateUnitPlural: "plates",
      isDrink: false,
      maxPortions: 6,
      sides: isFish ? FISH_SIDES : GRILL_SIDES,
      proteins: GRILL_EXTRA_PROTEINS,
    };
  }

  // 5. Street Food
  if (item.category_id === CAT_STREET || tags.includes("snack")) {
    if (name.includes("akara")) {
      return {
        portionSingular: "portion",
        portionPlural: "portions",
        portionPrompt: "How many portions of Akara? (6 pcs each)",
        portionHelper: "Crispy golden bean cakes fried to order",
        sidesTitle: "Pair With Sides",
        sidesSubtitle: "Classic Nigerian morning & evening pairings",
        proteinsTitle: "Add Extras / Protein",
        proteinsSubtitle: "Optional add-ons for a fuller pack",
        plateUnitSingular: "pack",
        plateUnitPlural: "packs",
        isDrink: false,
        maxPortions: 6,
        sides: [
          { id: "side-bread", name: "Agege Bread", price: 700, emoji: "🍞" },
          { id: "side-pap", name: "Hot Pap (Ogi / Akamu)", price: 600, emoji: "🥣" },
          { id: "side-custard", name: "Creamy Custard", price: 700, emoji: "🍮" },
          { id: "side-pepper", name: "Pepper Sauce Dip", price: 200, emoji: "🌶️" },
        ],
        proteins: STREET_FOOD_PROTEINS.slice(0, 3),
      };
    }

    if (name.includes("small chops")) {
      return {
        portionSingular: "platter",
        portionPlural: "platters",
        portionPrompt: "How many Small Chops platters?",
        portionHelper: "Includes spring rolls, samosa, puff puff & gizzard",
        sidesTitle: "Extra Finger Foods",
        sidesSubtitle: "Load up your platter with extras",
        proteinsTitle: "Extra Grill Bites",
        proteinsSubtitle: "Add more savory proteins to share",
        plateUnitSingular: "platter",
        plateUnitPlural: "platters",
        isDrink: false,
        maxPortions: 6,
        sides: [
          { id: "side-samosa", name: "Extra Samosa (2 pcs)", price: 500, emoji: "🥟" },
          { id: "side-springroll", name: "Extra Spring Rolls (2 pcs)", price: 500, emoji: "🌯" },
          { id: "side-puff", name: "Extra Puff Puff (5 pcs)", price: 400, emoji: "🍩" },
          { id: "side-dip", name: "Spicy Dip Sauce", price: 200, emoji: "🌶️" },
        ],
        proteins: [
          { id: "prot-gizzard", name: "Peppered Gizzard", price: 1200, emoji: "🍢" },
          { id: "prot-chicken-strips", name: "Grilled Chicken Strips", price: 1500, emoji: "🍗" },
          { id: "prot-suya-bits", name: "Beef Suya Bits", price: 1200, emoji: "🥩" },
          { id: "prot-sausage", name: "Sausage Bites", price: 500, emoji: "🌭" },
        ],
      };
    }

    return {
      portionSingular: "pack",
      portionPlural: "packs",
      portionPrompt: `How many packs of ${item.name}?`,
      portionHelper: "Packed fresh & warm for snacking",
      sidesTitle: "Optional Sides & Dips",
      sidesSubtitle: "Add something sweet, spicy, or chilled",
      proteinsTitle: "Add Protein Side",
      proteinsSubtitle: "Make it a heavier bite",
      plateUnitSingular: "pack",
      plateUnitPlural: "packs",
      isDrink: false,
      maxPortions: 8,
      sides: [
        { id: "side-dip", name: "Spicy Pepper Dip", price: 200, emoji: "🌶️" },
        { id: "side-zobo-cup", name: "Chilled Zobo Cup", price: 500, emoji: "🥤" },
        { id: "side-puff-extra", name: "Extra Puff Puff (5 pcs)", price: 400, emoji: "🍩" },
      ],
      proteins: STREET_FOOD_PROTEINS,
    };
  }

  // Default fallback for any custom admin-added dish
  return {
    portionSingular: "portion",
    portionPlural: "portions",
    portionPrompt: `How many portions of ${item.name}?`,
    portionHelper: "Build your plate with sides and proteins",
    sidesTitle: "Choose Side Dishes",
    sidesSubtitle: "Pick your favorite sides",
    proteinsTitle: "Pick Your Proteins",
    proteinsSubtitle: "Add proteins to your plate",
    plateUnitSingular: "plate",
    plateUnitPlural: "plates",
    isDrink: false,
    maxPortions: 6,
    sides: RICE_SIDES,
    proteins: RICE_PROTEINS,
  };
}
