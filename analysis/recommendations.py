"""
SmartCart - Stage 5: Recommendation Engine
IBM Case Study Prototype

Reads association_rules.csv and provides product recommendations
based on the actual Apriori-generated rules.

Usage:
    python analysis/recommendations.py
    python analysis/recommendations.py "PINK REGENCY TEACUP AND SAUCER"
"""

import os
import sys
import json
import pandas as pd

# ---------------------------------------------
# PATHS
# ---------------------------------------------
BASE_DIR       = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RULES_PATH     = os.path.join(BASE_DIR, "data", "association_rules.csv")
OUTPUT_PATH    = os.path.join(BASE_DIR, "data", "recommendations.json")

# Number of top recommendations to return
TOP_N = 3

# ---------------------------------------------
# LOAD RULES
# ---------------------------------------------
def load_rules(path):
    """Load association rules CSV and return as DataFrame."""
    df = pd.read_csv(path)
    return df

# ---------------------------------------------
# CORE: GET RECOMMENDATIONS
# ---------------------------------------------
def get_recommendations(product_name, rules_df, top_n=TOP_N):
    """
    Find top recommendations for a given product name.

    Looks for rules where the product appears in the antecedents.
    Returns a list of dicts sorted by lift desc, confidence desc.

    Parameters
    ----------
    product_name : str   - exact product name (case-insensitive match)
    rules_df     : DataFrame - loaded association rules
    top_n        : int   - max recommendations to return

    Returns
    -------
    list of dict, each with:
        product, recommended_product, support, confidence, lift
    """
    product_upper = product_name.strip().upper()
    recommendations = []

    for _, row in rules_df.iterrows():
        # Antecedents may be a single product or comma-separated list
        antecedents = [a.strip().upper() for a in row["antecedents"].split(",")]

        # Only match rules where this product is in the antecedents
        if product_upper not in antecedents:
            continue

        # Consequents may also be a list — each becomes a separate recommendation
        consequents = [c.strip() for c in row["consequents"].split(",")]

        for rec in consequents:
            rec_upper = rec.strip().upper()

            # Exclude the input product from recommendations
            if rec_upper == product_upper:
                continue

            recommendations.append({
                "product":             product_name.strip().upper(),
                "recommended_product": rec.strip(),
                "support":             round(float(row["support"]),    4),
                "confidence":          round(float(row["confidence"]), 4),
                "lift":                round(float(row["lift"]),       4),
            })

    if not recommendations:
        return []

    # Sort by lift desc, then confidence desc
    recommendations.sort(key=lambda x: (-x["lift"], -x["confidence"]))

    # Deduplicate by recommended_product (keep highest-lift version)
    seen = set()
    unique_recs = []
    for rec in recommendations:
        key = rec["recommended_product"].upper()
        if key not in seen:
            seen.add(key)
            unique_recs.append(rec)

    return unique_recs[:top_n]

# ---------------------------------------------
# PRINT HELPER
# ---------------------------------------------
def print_recommendations(product, recs):
    """Print recommendations in a readable format."""
    print("\n  Product : " + product)
    print("  " + "-" * 54)

    if not recs:
        print("  No recommendations found for this product.")
        print("  (Product may not appear in any frequent itemset.)")
        return

    for i, r in enumerate(recs, 1):
        print("  #{} {}".format(i, r["recommended_product"]))
        print("     Confidence : {:.4f}".format(r["confidence"]))
        print("     Lift       : {:.4f}".format(r["lift"]))
        print("     Support    : {:.4f}".format(r["support"]))

# ---------------------------------------------
# MAIN
# ---------------------------------------------
def main():
    print("=" * 60)
    print("  SmartCart - Stage 5: Recommendation Engine")
    print("=" * 60)

    # Load rules
    print("\n[1] Loading association rules from:")
    print("    " + RULES_PATH)
    rules_df = load_rules(RULES_PATH)
    print("    Rules loaded : " + str(len(rules_df)))

    # Determine which product to test
    # Accept a command-line argument, or use a known product from the rules
    if len(sys.argv) > 1:
        test_product = " ".join(sys.argv[1:]).strip().upper()
    else:
        # Default test product — confirmed present in antecedents
        test_product = "GREEN REGENCY TEACUP AND SAUCER"

    # ---------------------------------------------
    # Run recommendation engine
    # ---------------------------------------------
    print("\n" + "-" * 60)
    print("[2] RECOMMENDATION TEST")
    print("-" * 60)

    recs = get_recommendations(test_product, rules_df, top_n=TOP_N)
    print_recommendations(test_product, recs)

    # ---------------------------------------------
    # Also run a second example for variety
    # ---------------------------------------------
    second_product = "WOODEN HEART CHRISTMAS SCANDINAVIAN"
    if second_product.upper() != test_product.upper():
        print("\n" + "-" * 60)
        print("[3] SECOND EXAMPLE")
        print("-" * 60)
        recs2 = get_recommendations(second_product, rules_df, top_n=TOP_N)
        print_recommendations(second_product, recs2)

    # ---------------------------------------------
    # Save results for the primary product to JSON
    # ---------------------------------------------
    print("\n" + "-" * 60)
    print("[4] SAVING RECOMMENDATIONS")
    print("-" * 60)

    output = {
        "query_product":   test_product,
        "top_n":           TOP_N,
        "recommendations": recs,
        "rules_source":    RULES_PATH,
        "note":            "Results derived from Apriori association rules on the Online Retail dataset.",
    }

    os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)
    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(output, f, indent=2)

    print("  Saved to:")
    print("    " + OUTPUT_PATH)

    # ---------------------------------------------
    # Summary
    # ---------------------------------------------
    print("\n" + "=" * 60)
    print("[5] SUMMARY")
    print("=" * 60)
    print("  Rules available            : " + str(len(rules_df)))
    print("  Query product              : " + test_product)
    print("  Recommendations returned   : " + str(len(recs)))
    print("\n  Engine is ready for dashboard integration.")
    print("=" * 60)
    print("  Stage 5 complete.")
    print("=" * 60)


if __name__ == "__main__":
    main()
