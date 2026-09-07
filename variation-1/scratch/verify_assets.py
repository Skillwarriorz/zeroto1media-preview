import os
import re

html_files = [
    r"d:\Zero to One Media\Website\index.html",
    r"d:\Zero to One Media\Website\about.html",
    r"d:\Zero to One Media\Website\services.html",
    r"d:\Zero to One Media\Website\blog.html",
    r"d:\Zero to One Media\Website\contact.html",
]

base_dir = r"d:\Zero to One Media\Website"
all_ok = True

for file_path in html_files:
    filename = os.path.basename(file_path)
    with open(file_path, "r", encoding="utf-8") as f:
        content = f.read()

    # Find src="assets/..." and href="assets/..."
    assets = re.findall(r'(?:src|href)=["\'](assets/[^"\']+)["\']', content)
    for asset in assets:
        # Strip query parameters if any
        clean_asset = asset.split("?")[0]
        full_path = os.path.join(base_dir, clean_asset.replace("/", os.sep))
        if os.path.exists(full_path):
            print(f"[{filename}] OK: {clean_asset}")
        else:
            print(f"[{filename}] ERROR MISSING: {clean_asset} -> ({full_path})")
            all_ok = False

if all_ok:
    print("\n>>> ALL ASSETS, DIAGRAMS & LOGOS VERIFIED 100% OK! <<<")
else:
    print("\n>>> SOME ASSETS ARE MISSING! <<<")
