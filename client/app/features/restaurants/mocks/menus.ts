import type { MenuGroup } from "../domain/restaurant.domain";

/** Made-up menus by restaurant id, for designing the preview. Replace with API data once the backend exists. */
export const sampleMenus: Readonly<Record<string, readonly MenuGroup[]>> = {
  "kanto-kusina": [
    {
      name: "Rice meals",
      items: [
        { name: "Tapsilog", price: 85 },
        { name: "Longsilog", price: 80 },
        { name: "Tocilog", price: 80 },
        { name: "Pork adobo with rice", price: 95 },
        { name: "Chicken inasal with rice", price: 120 },
        { name: "Sisig rice", price: 95, description: "Chopped sizzling pork with calamansi" },
      ],
    },
    {
      name: "Ulam only",
      items: [
        { name: "Bicol express", price: 75, description: "Pork in spicy coconut milk" },
        { name: "Ginisang munggo", price: 60, description: "Mung bean stew" },
        { name: "Laing", price: 65, description: "Taro leaves in coconut milk" },
      ],
    },
    {
      name: "Snacks",
      items: [
        { name: "Lumpiang shanghai", price: 60 },
        { name: "Turon", price: 25 },
        { name: "Banana cue", price: 25 },
      ],
    },
    {
      name: "Drinks",
      items: [
        { name: "Sago't gulaman", price: 25 },
        { name: "Calamansi juice", price: 30 },
        { name: "Bottled water", price: 20 },
      ],
    },
  ],
  "seoul-bowl": [
    {
      name: "Rice bowls",
      items: [
        { name: "Bibimbap", price: 169, description: "Rice, vegetables, egg and chili paste" },
        { name: "Beef bulgogi bowl", price: 199 },
        { name: "Spicy pork bowl", price: 179 },
        { name: "Chicken teriyaki bowl", price: 159 },
        { name: "Tofu and mushroom bowl", price: 149 },
      ],
    },
    {
      name: "To share",
      items: [
        { name: "Korean fried chicken, 6 pieces", price: 280 },
        { name: "Cheese tteokbokki", price: 189, description: "Chewy rice cakes in sweet chili sauce" },
        { name: "Japchae", price: 210, description: "Stir-fried glass noodles" },
      ],
    },
    {
      name: "Sides",
      items: [
        { name: "Kimchi", price: 45 },
        { name: "Fish cake skewers", price: 60 },
        { name: "Extra rice", price: 25 },
      ],
    },
    {
      name: "Drinks",
      items: [
        { name: "Iced barley tea", price: 35 },
        { name: "Banana milk", price: 75 },
      ],
    },
  ],
  "aling-berta": [
    {
      name: "Silog",
      items: [
        { name: "Tapsilog", price: 95 },
        { name: "Longsilog", price: 85 },
        { name: "Hotsilog", price: 75 },
        { name: "Bangsilog", price: 110, description: "Fried milkfish, garlic rice and egg" },
        { name: "Porksilog", price: 105 },
        { name: "Everything silog with tapa, longganisa, hotdog and two eggs", price: 150 },
      ],
    },
    {
      name: "Pares and soup",
      items: [
        { name: "Beef pares with garlic rice", price: 110, description: "Sweet braised beef with hot broth" },
        { name: "Pares mami", price: 95 },
        { name: "Bone marrow pares", price: 150 },
        { name: "Lugaw with egg", price: 75 },
      ],
    },
    {
      name: "Extras",
      items: [
        { name: "Garlic rice", price: 20 },
        { name: "Fried egg", price: 18 },
        { name: "Chicharon bulaklak", price: 85, description: "Crispy pork ruffle fat" },
      ],
    },
    {
      name: "Drinks",
      items: [
        { name: "Iced tea", price: 25 },
        { name: "Barako coffee", price: 35 },
        { name: "Softdrinks", price: 30 },
      ],
    },
  ],
  "umi-corner": [
    {
      name: "Sushi and maki",
      items: [
        { name: "California maki, 8 pieces", price: 180 },
        { name: "Spicy tuna maki, 8 pieces", price: 220 },
        { name: "Salmon nigiri, 4 pieces", price: 240 },
        { name: "Umi roll, 8 pieces", price: 320, description: "Salmon, mango, cream cheese and crispy bits" },
      ],
    },
    {
      name: "Rice bowls",
      items: [
        { name: "Chicken katsudon", price: 210, description: "Breaded chicken and egg over rice" },
        { name: "Gyudon", price: 230 },
        { name: "Salmon don", price: 350 },
        { name: "Tofu don", price: 180 },
      ],
    },
    {
      name: "Sides",
      items: [
        { name: "Gyoza, 5 pieces", price: 120 },
        { name: "Miso soup", price: 50 },
        { name: "Edamame", price: 90 },
      ],
    },
    {
      name: "Drinks",
      items: [
        { name: "Iced green tea", price: 60 },
        { name: "Ramune", price: 95 },
      ],
    },
  ],
  "dimsum-dash": [
    {
      name: "Steamed",
      items: [
        { name: "Pork siomai, 6 pieces", price: 99 },
        { name: "Shrimp siomai, 4 pieces", price: 99 },
        { name: "Hakaw, 4 pieces", price: 99, description: "Clear shrimp dumplings" },
        { name: "Chicken feet", price: 99 },
        { name: "Beancurd roll, 3 pieces", price: 99 },
      ],
    },
    {
      name: "Fried",
      items: [
        { name: "Pork wonton, 6 pieces", price: 99 },
        { name: "Radish cake, 3 pieces", price: 99 },
        { name: "Spring rolls, 3 pieces", price: 99 },
      ],
    },
    {
      name: "Rice and congee",
      items: [
        { name: "Yang chow fried rice", price: 99 },
        { name: "Pork and century egg congee", price: 99 },
      ],
    },
    {
      name: "Drinks",
      items: [
        { name: "Iced milk tea", price: 45 },
        { name: "Hot tea", price: 20 },
      ],
    },
  ],
  "burger-block": [
    {
      name: "Burgers",
      items: [
        { name: "Classic cheeseburger", price: 120 },
        { name: "Double smash burger", price: 180 },
        { name: "Mushroom Swiss burger", price: 170 },
        { name: "Crispy chicken burger", price: 150 },
        { name: "Bacon and egg burger", price: 190 },
        { name: "Block Tower", price: 220, description: "Three patties, bacon and onion rings" },
      ],
    },
    {
      name: "Meals",
      items: [
        { name: "Burger steak with rice", price: 130 },
        { name: "Chicken fingers with fries", price: 160 },
      ],
    },
    {
      name: "Sides",
      items: [
        { name: "Fries", price: 60 },
        { name: "Cheese fries", price: 85 },
        { name: "Onion rings", price: 80 },
      ],
    },
    {
      name: "Drinks",
      items: [
        { name: "Iced tea", price: 40 },
        { name: "Chocolate shake", price: 95 },
        { name: "Softdrinks", price: 45 },
      ],
    },
  ],
  "siopao-stop": [
    {
      name: "Siopao",
      items: [
        { name: "Asado siopao", price: 50 },
        { name: "Bola-bola siopao", price: 55 },
        { name: "Chicken siopao", price: 50 },
        { name: "Jumbo siopao with salted egg", price: 85 },
        { name: "Custard bun", price: 50 },
      ],
    },
    {
      name: "Meals",
      items: [
        { name: "Pork siomai with rice", price: 75 },
        { name: "Beef mami", price: 80 },
        { name: "Siopao and mami combo", price: 95 },
      ],
    },
    {
      name: "Siomai",
      items: [
        { name: "Pork siomai, 4 pieces", price: 50 },
        { name: "Fried siomai, 4 pieces", price: 55 },
      ],
    },
    {
      name: "Drinks",
      items: [
        { name: "Iced tea", price: 25 },
        { name: "Soy milk", price: 30 },
      ],
    },
  ],
  "tita-nena": [
    {
      name: "Sizzling plates",
      items: [
        { name: "Sizzling pork sisig", price: 120 },
        { name: "Sizzling bangus sisig", price: 135 },
        { name: "Sizzling tofu", price: 95 },
        { name: "Sizzling burger steak", price: 99 },
        { name: "Sizzling porkchop", price: 130 },
        { name: "Sizzling T-bone", price: 160 },
      ],
    },
    {
      name: "Rice meals",
      items: [
        { name: "Fried chicken with gravy", price: 95 },
        { name: "Pork tapa with egg", price: 105 },
        { name: "Hungarian sausage with rice", price: 85 },
      ],
    },
    {
      name: "Extras",
      items: [
        { name: "Extra rice", price: 15 },
        { name: "Extra gravy", price: 10 },
        { name: "Fried egg", price: 18 },
      ],
    },
    {
      name: "Drinks",
      items: [
        { name: "Iced tea", price: 25 },
        { name: "Buko juice", price: 40 },
      ],
    },
  ],
  "slurp-society": [
    {
      name: "Ramen",
      items: [
        { name: "Shoyu ramen", price: 199 },
        { name: "Tonkotsu ramen", price: 249, description: "Rich pork bone broth" },
        { name: "Spicy miso ramen", price: 269 },
        { name: "Black garlic ramen", price: 279 },
        { name: "Tantanmen", price: 259, description: "Sesame and chili broth with ground pork" },
        { name: "Vegetable ramen", price: 219 },
        { name: "Society special with extra chashu", price: 320 },
      ],
    },
    {
      name: "Toppings",
      items: [
        { name: "Extra chashu, 2 slices", price: 80 },
        { name: "Ajitama egg", price: 40, description: "Soft egg in soy sauce" },
        { name: "Extra noodles", price: 50 },
      ],
    },
    {
      name: "Sides",
      items: [
        { name: "Gyoza, 5 pieces", price: 110 },
        { name: "Karaage", price: 140 },
        { name: "Onigiri", price: 60 },
      ],
    },
    {
      name: "Drinks",
      items: [
        { name: "Iced green tea", price: 50 },
        { name: "Calpico", price: 85 },
      ],
    },
  ],
  "wing-theory": [
    {
      name: "Wings with rice",
      items: [
        { name: "3 wings with rice", price: 130, description: "Garlic parmesan, buffalo, honey soy, salted egg or yangnyeom" },
        { name: "4 wings with rice", price: 160 },
        { name: "Boneless wings with rice", price: 145 },
        { name: "6 wings, two flavors", price: 220 },
        { name: "Theory box, 8 wings", price: 260 },
      ],
    },
    {
      name: "Sides",
      items: [
        { name: "Fries", price: 60 },
        { name: "Mac and cheese", price: 85 },
        { name: "Coleslaw", price: 40 },
        { name: "Extra rice", price: 20 },
      ],
    },
    {
      name: "Drinks",
      items: [
        { name: "Bottomless iced tea", price: 55 },
        { name: "Softdrinks", price: 45 },
      ],
    },
  ],
  "study-cup": [
    {
      name: "Coffee",
      items: [
        { name: "Americano", price: 90 },
        { name: "Café latte", price: 120 },
        { name: "Spanish latte", price: 135 },
        { name: "Cold brew", price: 130 },
        { name: "Caramel macchiato", price: 150 },
        { name: "Dirty matcha", price: 165, description: "Matcha latte with a shot of espresso" },
      ],
    },
    {
      name: "Not coffee",
      items: [
        { name: "Hot chocolate", price: 120 },
        { name: "Matcha latte", price: 145 },
        { name: "Strawberry milk", price: 130 },
      ],
    },
    {
      name: "Food",
      items: [
        { name: "Tuna pesto pasta", price: 180 },
        { name: "Chicken sandwich", price: 160 },
        { name: "Grilled cheese", price: 120 },
      ],
    },
    {
      name: "Pastries",
      items: [
        { name: "Butter croissant", price: 95 },
        { name: "Banana bread", price: 90 },
        { name: "Chocolate chip cookie", price: 70 },
      ],
    },
  ],
  "noodle-nook": [
    {
      name: "Udon",
      items: [
        { name: "Kake udon", price: 140 },
        { name: "Beef udon", price: 210 },
        { name: "Tempura udon", price: 199 },
        { name: "Curry udon", price: 185 },
      ],
    },
    {
      name: "Soba",
      items: [
        { name: "Zaru soba", price: 150, description: "Cold buckwheat noodles with dipping sauce" },
        { name: "Hot kitsune soba", price: 160, description: "With sweet fried tofu" },
      ],
    },
    {
      name: "Sides",
      items: [
        { name: "Vegetable tempura", price: 95 },
        { name: "Shrimp tempura, 3 pieces", price: 130 },
        { name: "Onigiri", price: 55 },
      ],
    },
    {
      name: "Drinks",
      items: [
        { name: "Iced green tea", price: 45 },
        { name: "Hot genmaicha", price: 40, description: "Green tea with toasted rice" },
      ],
    },
  ],
  "basil-republic": [
    {
      name: "Rice meals",
      items: [
        { name: "Pad krapow with egg", price: 130, description: "Stir-fried minced pork with basil" },
        { name: "Thai basil chicken", price: 125 },
        { name: "Green curry with rice", price: 160 },
        { name: "Pork garlic pepper rice", price: 110 },
        { name: "Pineapple fried rice", price: 140 },
      ],
    },
    {
      name: "Noodles",
      items: [
        { name: "Pad Thai", price: 150 },
        { name: "Shrimp pad Thai", price: 190 },
        { name: "Tom yum noodles", price: 165 },
      ],
    },
    {
      name: "Snacks",
      items: [
        { name: "Fresh spring rolls", price: 85 },
        { name: "Som tam", price: 95, description: "Spicy green papaya salad" },
      ],
    },
    {
      name: "Desserts and drinks",
      items: [
        { name: "Mango sticky rice", price: 110 },
        { name: "Thai milk tea", price: 60 },
        { name: "Lemongrass iced tea", price: 45 },
      ],
    },
  ],
  "crust-theory": [
    {
      name: "Pizza, 10 inches",
      items: [
        { name: "Margherita", price: 199 },
        { name: "Pepperoni", price: 239 },
        { name: "Four cheese", price: 279 },
        { name: "Hawaiian", price: 229 },
        { name: "Garlic shrimp", price: 320 },
        { name: "Truffle mushroom", price: 299 },
      ],
    },
    {
      name: "By the slice",
      items: [
        { name: "Two cheese slices", price: 150 },
        { name: "Two pepperoni slices", price: 170 },
      ],
    },
    {
      name: "Pasta",
      items: [
        { name: "Carbonara", price: 169 },
        { name: "Baked macaroni", price: 159 },
        { name: "Spaghetti Bolognese", price: 155 },
      ],
    },
    {
      name: "Sides and drinks",
      items: [
        { name: "Garlic bread", price: 65 },
        { name: "Potato wedges", price: 85 },
        { name: "House lemonade", price: 60 },
        { name: "Softdrinks", price: 45 },
      ],
    },
  ],
  "boba-bureau": [
    {
      name: "Milk tea",
      items: [
        { name: "Classic milk tea", price: 70 },
        { name: "Wintermelon milk tea", price: 80 },
        { name: "Okinawa milk tea", price: 90 },
        { name: "Taro milk tea", price: 90 },
        { name: "Brown sugar boba milk", price: 115 },
      ],
    },
    {
      name: "Fruit tea",
      items: [
        { name: "Passion fruit green tea", price: 85 },
        { name: "Lychee oolong", price: 90 },
        { name: "Mango yakult", price: 95 },
      ],
    },
    {
      name: "Special",
      items: [
        { name: "Oreo cheesecake shake", price: 140 },
        { name: "Strawberry matcha", price: 145 },
        { name: "Bureau Deluxe with three toppings", price: 150 },
      ],
    },
    {
      name: "Add-ons",
      items: [
        { name: "Tapioca pearls", price: 15 },
        { name: "Nata de coco", price: 15 },
        { name: "Egg pudding", price: 20 },
        { name: "Cream cheese foam", price: 30 },
      ],
    },
  ],
  "wrap-star": [
    {
      name: "Wraps",
      items: [
        { name: "Beef shawarma", price: 65 },
        { name: "Chicken shawarma", price: 65 },
        { name: "Jumbo beef shawarma", price: 95 },
        { name: "Jumbo all-meat shawarma", price: 110 },
        { name: "Falafel wrap", price: 85, description: "Fried chickpea balls" },
      ],
    },
    {
      name: "Rice",
      items: [
        { name: "Beef shawarma rice", price: 89 },
        { name: "Chicken shawarma rice", price: 89 },
        { name: "Double meat shawarma rice", price: 130 },
        { name: "Kebab rice", price: 120 },
      ],
    },
    {
      name: "Extras",
      items: [
        { name: "Extra garlic sauce", price: 10 },
        { name: "Extra cheese", price: 15 },
        { name: "Fries", price: 45 },
      ],
    },
    {
      name: "Drinks",
      items: [
        { name: "Iced tea", price: 25 },
        { name: "Softdrinks", price: 30 },
      ],
    },
  ],
  "casa-burrito": [
    {
      name: "Burritos",
      items: [
        { name: "Chicken burrito", price: 170 },
        { name: "Beef burrito", price: 190 },
        { name: "Bean and cheese burrito", price: 150 },
        { name: "Casa Grande burrito", price: 240 },
      ],
    },
    {
      name: "Bowls and tacos",
      items: [
        { name: "Chicken burrito bowl", price: 180 },
        { name: "Carnitas bowl", price: 190, description: "Slow-cooked pork" },
        { name: "Beef tacos, 3 pieces", price: 160 },
        { name: "Fish tacos, 3 pieces", price: 175 },
        { name: "Cheese quesadilla", price: 140 },
      ],
    },
    {
      name: "Sides",
      items: [
        { name: "Nachos with salsa", price: 95 },
        { name: "Guacamole", price: 80 },
        { name: "Churros", price: 85 },
      ],
    },
    {
      name: "Drinks",
      items: [
        { name: "Horchata", price: 70, description: "Sweet rice milk with cinnamon" },
        { name: "House iced tea", price: 45 },
      ],
    },
  ],
  "waffle-ward": [
    {
      name: "Sweet waffles",
      items: [
        { name: "Butter and maple waffle", price: 80 },
        { name: "Nutella banana waffle", price: 130 },
        { name: "Strawberries and cream waffle", price: 150 },
        { name: "Cookies and cream waffle", price: 140 },
        { name: "Ube cheese waffle", price: 145 },
        { name: "Ward Tower with two scoops of ice cream", price: 170 },
      ],
    },
    {
      name: "Savory waffles",
      items: [
        { name: "Ham and cheese waffle", price: 120 },
        { name: "Fried chicken and waffle", price: 165 },
      ],
    },
    {
      name: "Ice cream",
      items: [
        { name: "One scoop", price: 60 },
        { name: "Two scoops", price: 100 },
      ],
    },
    {
      name: "Drinks",
      items: [
        { name: "Iced chocolate", price: 90 },
        { name: "Brewed coffee", price: 60 },
        { name: "Fresh milk", price: 50 },
      ],
    },
  ],
  "curry-club": [
    {
      name: "Curries with rice",
      items: [
        { name: "Butter chicken", price: 195 },
        { name: "Chicken tikka masala", price: 199 },
        { name: "Beef vindaloo", price: 230, description: "Hot and tangy" },
        { name: "Lamb rogan josh", price: 250 },
        { name: "Chana masala", price: 140, description: "Chickpeas in tomato curry" },
        { name: "Palak paneer", price: 170, description: "Soft cheese in spinach" },
      ],
    },
    {
      name: "Biryani",
      items: [
        { name: "Vegetable biryani", price: 130 },
        { name: "Chicken biryani", price: 180 },
      ],
    },
    {
      name: "Breads and snacks",
      items: [
        { name: "Plain naan", price: 45 },
        { name: "Garlic naan", price: 55 },
        { name: "Vegetable samosa, 2 pieces", price: 70 },
      ],
    },
    {
      name: "Drinks",
      items: [
        { name: "Mango lassi", price: 85 },
        { name: "Masala chai", price: 50 },
      ],
    },
  ],
  "leaf-logic": [
    {
      name: "Salads",
      items: [
        { name: "Classic Caesar", price: 160 },
        { name: "Chicken Caesar", price: 210 },
        { name: "Mango and kani salad", price: 190, description: "With crab sticks" },
        { name: "Roasted squash salad", price: 180 },
        { name: "Salmon and greens", price: 280 },
      ],
    },
    {
      name: "Grain bowls",
      items: [
        { name: "Chicken and brown rice bowl", price: 220 },
        { name: "Tofu and quinoa bowl", price: 210 },
        { name: "Tuna poke bowl", price: 260 },
      ],
    },
    {
      name: "Wraps and soup",
      items: [
        { name: "Chicken pesto wrap", price: 175 },
        { name: "Mushroom soup", price: 95 },
      ],
    },
    {
      name: "Drinks",
      items: [
        { name: "Cucumber lemonade", price: 75 },
        { name: "Green smoothie", price: 120 },
        { name: "Fresh orange juice", price: 95 },
      ],
    },
  ],
};
