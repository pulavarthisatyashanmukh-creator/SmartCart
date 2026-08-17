"""
SmartCart - Stage 4: Apriori Algorithm & Association Rules
IBM Case Study Prototype

Reads the cleaned transaction data, builds baskets, applies the
Apriori algorithm and saves frequent itemsets and association rules.

Usage:
    python analysis/apriori.py
"""

import os
import sys
import pandas as pd
from mlxtend.frequent_patterns import apriori, association_rules
from mlxtend.preprocessing import TransactionEncoder

# ---------------------------------------------
# PATHS
# ---------------------------------------------
BASE_DIR       = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INPUT_PATH     = os.path.join(BASE_DIR, "data", "cleaned_online_retail.csv")
ITEMSETS_PATH  = os.path.join(BASE_DIR, "data", "frequent_itemsets.csv")
RULES_PATH     = os.path.join(BASE_DIR, "data", "association_rules.csv")

# ---------------------------------------------
# THRESHOLDS  (reduced gradually if needed)
# ---------------------------------------------
SUPPORT_STEPS    = [0.02, 0.01, 0.005]
CONFIDENCE_STEPS = [0.30, 0.20, 0.10]

# ---------------------------------------------
# 1. LOAD CLEANED DATA
# ---------------------------------------------
print("=" * 60)
print("  SmartCart - Stage 4: Apriori Algorithm")
print("=" * 60)

print("\n[1] Loading cleaned data from:")
print("    " + INPUT_PATH + "\n")

df = pd.read_csv(INPUT_PATH, dtype={"InvoiceNo": str, "CustomerID": str})
print("    Rows loaded : " + str(len(df)))

# ---------------------------------------------
# 2. BUILD TRANSACTION BASKETS
# ---------------------------------------------
print("\n" + "-" * 60)
print("[2] BUILDING TRANSACTION BASKETS")
print("-" * 60)

# Keep only UK transactions to reduce sparsity (largest single market)
df_uk = df[df["Country"] == "United Kingdom"].copy()
print("  UK rows used    : " + str(len(df_uk)))

# Group each InvoiceNo into a list of product descriptions
baskets = (
    df_uk.groupby("InvoiceNo")["Description"]
    .apply(list)
    .reset_index(name="products")
)

num_transactions  = len(baskets)
unique_products   = df_uk["Description"].nunique()

print("  Transactions    : " + str(num_transactions))
print("  Unique products : " + str(unique_products))

# Convert to plain Python lists for TransactionEncoder
transaction_list = baskets["products"].tolist()

# ---------------------------------------------
# 3. ONE-HOT ENCODE
# ---------------------------------------------
print("\n" + "-" * 60)
print("[3] ONE-HOT ENCODING")
print("-" * 60)

te = TransactionEncoder()
te_array = te.fit(transaction_list).transform(transaction_list)
df_encoded = pd.DataFrame(te_array, columns=te.columns_)
print("  Matrix shape : " + str(df_encoded.shape[0]) + " rows x " + str(df_encoded.shape[1]) + " columns")

# ---------------------------------------------
# 4. APRIORI  (threshold auto-reduction)
# ---------------------------------------------
print("\n" + "-" * 60)
print("[4] APRIORI ALGORITHM")
print("-" * 60)

frequent_itemsets = None
final_support    = None
final_confidence = None

for sup in SUPPORT_STEPS:
    print("\n  Trying min_support = " + str(sup) + " ...")
    fi = apriori(df_encoded, min_support=sup, use_colnames=True)
    if len(fi) > 0:
        frequent_itemsets = fi
        final_support = sup
        print("  Found " + str(len(fi)) + " frequent itemsets.")
        break
    else:
        print("  No itemsets found — reducing threshold.")

if frequent_itemsets is None or len(frequent_itemsets) == 0:
    print("\n  ERROR: No frequent itemsets found even at lowest threshold.")
    sys.exit(1)

# ---------------------------------------------
# 5. ASSOCIATION RULES  (threshold auto-reduction)
# ---------------------------------------------
print("\n" + "-" * 60)
print("[5] ASSOCIATION RULES")
print("-" * 60)

rules = None
final_confidence = None

for conf in CONFIDENCE_STEPS:
    print("\n  Trying min_confidence = " + str(conf) + " ...")
    r = association_rules(
        frequent_itemsets,
        metric="confidence",
        min_threshold=conf,
        num_itemsets=len(frequent_itemsets)
    )
    if len(r) > 0:
        rules = r
        final_confidence = conf
        print("  Found " + str(len(r)) + " association rules.")
        break
    else:
        print("  No rules found — reducing threshold.")

if rules is None or len(rules) == 0:
    print("\n  ERROR: No association rules generated.")
    sys.exit(1)

# ---------------------------------------------
# 6. CALCULATE & SORT
# ---------------------------------------------
print("\n" + "-" * 60)
print("[6] METRICS & SORTING")
print("-" * 60)

# Keep key metrics; support, confidence and lift are already present
rules = rules[["antecedents", "consequents", "support", "confidence", "lift"]].copy()

# Sort by lift descending
rules = rules.sort_values("lift", ascending=False).reset_index(drop=True)

print("  Sorted by lift (descending).")
print("  Final min_support    : " + str(final_support))
print("  Final min_confidence : " + str(final_confidence))

# ---------------------------------------------
# 7. SAVE OUTPUTS
# ---------------------------------------------
print("\n" + "-" * 60)
print("[7] SAVING RESULTS")
print("-" * 60)

# Frequent itemsets — convert frozensets to strings for CSV
frequent_itemsets_out = frequent_itemsets.copy()
frequent_itemsets_out["itemsets"] = frequent_itemsets_out["itemsets"].apply(
    lambda x: ", ".join(sorted(list(x)))
)
frequent_itemsets_out.to_csv(ITEMSETS_PATH, index=False)
print("  Frequent itemsets saved to:")
print("    " + ITEMSETS_PATH)

# Association rules — convert frozensets to strings for CSV
rules_out = rules.copy()
rules_out["antecedents"] = rules_out["antecedents"].apply(
    lambda x: ", ".join(sorted(list(x)))
)
rules_out["consequents"] = rules_out["consequents"].apply(
    lambda x: ", ".join(sorted(list(x)))
)
rules_out["support"]    = rules_out["support"].round(4)
rules_out["confidence"] = rules_out["confidence"].round(4)
rules_out["lift"]       = rules_out["lift"].round(4)

rules_out.to_csv(RULES_PATH, index=False)
print("  Association rules saved to:")
print("    " + RULES_PATH)

# ---------------------------------------------
# 8. SUMMARY REPORT
# ---------------------------------------------
print("\n" + "=" * 60)
print("[8] SUMMARY")
print("=" * 60)
print("  Transactions             : " + str(num_transactions))
print("  Unique products          : " + str(unique_products))
print("  Frequent itemsets found  : " + str(len(frequent_itemsets)))
print("  Association rules found  : " + str(len(rules)))
print("  Final min_support        : " + str(final_support))
print("  Final min_confidence     : " + str(final_confidence))

# Top 10 rules
print("\n  Top 10 Rules by Lift:")
print("  " + "-" * 56)

top10 = rules_out.head(10)
for i, row in top10.iterrows():
    ant = row["antecedents"]
    con = row["consequents"]
    sup = row["support"]
    conf = row["confidence"]
    lift = row["lift"]
    print("  #{:<2}  [{}]".format(i + 1, ant))
    print("       -> [{}]".format(con))
    print("       Support={:.4f}  Confidence={:.4f}  Lift={:.4f}".format(sup, conf, lift))
    print()

print("=" * 60)
print("  Stage 4 complete. Ready for Stage 5 (Dashboard integration).")
print("=" * 60)
