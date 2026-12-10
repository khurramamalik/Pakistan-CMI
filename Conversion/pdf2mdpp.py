import pdfplumber

pdf_path = "CMI2015.pdf"
output_path = "CMI2015.md"

def format_markdown_table(table):
    if not table or len(table) < 1:
        return ""
    
    # Clean cell text (remove internal newlines and extra spaces)
    cleaned = [
        [str(cell).replace("\n", " ").strip() if cell is not None else "" for cell in row]
        for row in table
    ]
    
    # Build header, separator, and data rows
    header = "| " + " | ".join(cleaned[0]) + " |"
    separator = "| " + " | ".join(["---"] * len(cleaned[0])) + " |"
    rows = ["| " + " | ".join(row) + " |" for row in cleaned[1:]]
    
    return "\n".join([header, separator] + rows)

try:
    print(f"Opening {pdf_path}...")
    with pdfplumber.open(pdf_path) as pdf, open(output_path, "w", encoding="utf-8") as f:
        total_pages = len(pdf.pages)
        print(f"Found {total_pages} pages. Extracting tables...")

        for i, page in enumerate(pdf.pages, start=1):
            tables = page.extract_tables()
            
            if tables:
                f.write(f"## Page {i}\n\n")
                for table in tables:
                    md_table = format_markdown_table(table)
                    if md_table:
                        f.write(md_table + "\n\n")
            
            # Print progress every 50 pages
            if i % 50 == 0 or i == total_pages:
                print(f"Processed {i} / {total_pages} pages...")

    print(f"\nDone! Saved cleanly to {output_path}")

except Exception as e:
    print(f"\nError: {e}")

input("\nPress Enter to close...")
