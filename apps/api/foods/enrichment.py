"""Catalog enrichment: descriptions, serving suggestions, and standard micronutrient values.

Micronutrients are only supplied where a well-established reference value is
available for the food's basis. Fields not listed remain null and are displayed
as unavailable by the UI rather than being fabricated.
"""

ENRICHMENTS: dict[str, dict] = {
    "Chicken Breast (Skinless, Cooked)": {
        "description": (
            "Boneless, skinless chicken breast, cooked. A lean, high-protein cut "
            "popular for grilling, roasting, meal prep, and salads."
        ),
        "best_enjoyed": "Grilled, roasted, or sliced into salads, sandwiches, and wraps.",
    },
    "Salmon (Atlantic, Baked)": {
        "description": (
            "Baked Atlantic salmon fillet. A fatty fish rich in protein and vitamin D."
        ),
        "best_enjoyed": "Baked, grilled, or flaked into salads and grain bowls.",
        "micronutrients": {"calcium_mg": 12.0, "iron_mg": 0.33},
    },
    "Whole Egg (Large)": {
        "description": (
            "One large whole chicken egg (about 50 g). A nutrient-dense source of "
            "protein, choline, and several vitamins."
        ),
        "best_enjoyed": "Boiled, scrambled, poached, or baked.",
    },
    "Rolled Oats (Dry)": {
        "description": (
            "Old-fashioned rolled oats. A whole-grain breakfast with soluble fiber."
        ),
        "best_enjoyed": "As oatmeal, granola, or in baked goods.",
    },
    "Brown Rice (Cooked)": {
        "description": (
            "Steamed long-grain brown rice. A whole-grain side with more fiber than white rice."
        ),
        "best_enjoyed": "As a base for bowls, pilafs, or side dishes.",
        "micronutrients": {"iron_mg": 0.56, "calcium_mg": 3.0},
    },
    "Apple (Raw)": {
        "description": "Medium fresh apple with skin (about 182 g). A fiber-rich fruit.",
        "best_enjoyed": "Fresh, sliced, baked, or in sauces.",
        "micronutrients": {"calcium_mg": 6.0, "iron_mg": 0.12},
    },
    "Banana (Raw)": {
        "description": "Medium fresh banana (about 118 g). A potassium-rich fruit.",
        "best_enjoyed": "Fresh, blended, or baked.",
        "micronutrients": {"calcium_mg": 6.0, "iron_mg": 0.26},
    },
    "Broccoli (Steamed)": {
        "description": (
            "Fresh steamed broccoli florets. A cruciferous vegetable high in vitamin C."
        ),
        "best_enjoyed": "Steamed, roasted, or sautéed.",
        "micronutrients": {"iron_mg": 0.67},
    },
    "Greek Yogurt (Plain, Nonfat)": {
        "description": "Plain strained nonfat Greek yogurt. A high-protein dairy.",
        "best_enjoyed": "With fruit and granola, or as a savory base.",
    },
    "Almonds (Raw)": {
        "description": "Whole raw almonds (about 28 g / 1 oz). A nutrient-dense nut.",
        "best_enjoyed": "Snacking, or in trail mixes and baked goods.",
    },
    "Whole Milk": {
        "description": (
            "Pasteurized whole cow's milk (about 240 ml). A source of calcium and vitamin D."
        ),
        "best_enjoyed": "Drink, or use in coffee, cereals, and cooking.",
    },
}
