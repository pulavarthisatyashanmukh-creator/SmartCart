"""
SmartCart - Stage 3: Data Loading & Cleaning
IBM Case Study Prototype

Loads the Online Retail dataset, prints summary statistics,
cleans the data and saves the result as a CSV file.

Usage:
    python analysis/analysis.py
"""

import os
import pandas as pd

# ---------------------------------------------
# PATHS
# ---------------------------------------------
BASE_DIR     = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATASET_PATH = os.path.join(BASE_DIR, "dataset", "Online Retail.xlsx")
OUTPUT_DIR   = os.path.join(BASE_DIR, "data")
OUTPUT_PATH  = os.path.join(OUTPUT_DIR, "cleaned_online_retail.csv")

# ---------------------------------------------
# 1. LOAD
# ---------------------------------------------
print("=" * 60)
print("  SmartCart - Stage 3: Data Loading & Cleaning")
print("=" * 60)

print("\n[1] Loading dataset from:")
print("    " + DATASET_PATH + "\n")
df = pd.read_excel(DATASET_PATH, dtype={"InvoiceNo": str, "CustomerID": str})
print("    Done.\n")

# ---------------------------------------------
# 2. RAW DATASET SUMMARY
# ---------------------------------------------
print("-" * 60)
print("[2] RAW DATASET SUMMARY")
print("-" * 60)

rows, cols = df.shape
print("  Shape              : " + str(rows) + " rows x " + str(cols) + " columns")

print("\n  Column names:")
for col in df.columns:
    print("    * " + col)

print("\n  Missing values per column:")
missing = df.isnull().sum()
for col, count in missing.items():
    pct = count / rows * 100
    flag = "  <- has nulls" if count > 0 else ""
    print("    {:<20} {:>7,}  ({:5.1f}%){}".format(col, count, pct, flag))

print("\n  Unique InvoiceNo   : " + str(df["InvoiceNo"].nunique()))
print("  Unique Description : " + str(df["Description"].nunique()))
print("  Unique CustomerID  : " + str(df["CustomerID"].nunique()))
print("  Duplicate rows     : " + str(df.duplicated().sum()))

rows_before = len(df)
print("\n  Total rows (before cleaning): " + str(rows_before))

# ---------------------------------------------
# 3. CLEAN
# ---------------------------------------------
print("\n" + "-" * 60)
print("[3] CLEANING")
print("-" * 60)

# 3a. Remove rows with missing InvoiceNo
before = len(df)
df = df.dropna(subset=["InvoiceNo"])
print("  Removed missing InvoiceNo   : " + str(before - len(df)) + " rows")

# 3b. Remove rows with missing Description
before = len(df)
df = df.dropna(subset=["Description"])
print("  Removed missing Description : " + str(before - len(df)) + " rows")

# 3c. Remove cancelled invoices (InvoiceNo starts with 'C')
before = len(df)
df = df[~df["InvoiceNo"].str.startswith("C")]
print("  Removed cancelled invoices  : " + str(before - len(df)) + " rows")

# 3d. Remove Quantity <= 0
before = len(df)
df = df[df["Quantity"] > 0]
print("  Removed Quantity <= 0       : " + str(before - len(df)) + " rows")

# 3e. Remove UnitPrice <= 0
before = len(df)
df = df[df["UnitPrice"] > 0]
print("  Removed UnitPrice <= 0      : " + str(before - len(df)) + " rows")

# 3f. Remove duplicate rows
before = len(df)
df = df.drop_duplicates()
print("  Removed duplicate rows      : " + str(before - len(df)) + " rows")

# ---------------------------------------------
# 4. SAVE CLEANED DATA
# ---------------------------------------------
print("\n" + "-" * 60)
print("[4] SAVING CLEANED DATA")
print("-" * 60)

os.makedirs(OUTPUT_DIR, exist_ok=True)
df.to_csv(OUTPUT_PATH, index=False)
print("  Saved to:")
print("    " + OUTPUT_PATH)

# ---------------------------------------------
# 5. BEFORE / AFTER SUMMARY
# ---------------------------------------------
rows_after = len(df)
removed_total = rows_before - rows_after
pct_removed = removed_total / rows_before * 100

print("\n" + "-" * 60)
print("[5] BEFORE / AFTER")
print("-" * 60)
print("  Rows before cleaning : " + str(rows_before))
print("  Rows after  cleaning : " + str(rows_after))
print("  Total rows removed   : " + str(removed_total) +
      "  ({:.1f}% of original)".format(pct_removed))
print("\n  Cleaned file: data/cleaned_online_retail.csv")
print("=" * 60)
print("  Stage 3 complete. Ready for Stage 4 (Apriori).")
print("=" * 60)
