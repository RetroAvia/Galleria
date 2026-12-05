#!/usr/bin/env python3
"""
Builds the static WebP assets and data/projects.json manifest for RetroAvia Galleria
from curated folders in D:\\RETROAVIA (zero Supabase dependency).
"""

from __future__ import annotations

import json
import re
import shutil
from pathlib import Path
from typing import Any

from PIL import Image, ImageOps

GALLERIA_ROOT = Path(__file__).resolve().parent.parent
RETROAVIA_ARCHIVE = Path(r"D:\RETROAVIA")
CONFIGURATOR_BASE = "https://configuratore-five.vercel.app"
INSTAGRAM_DM = "https://ig.me/m/retroavia_"

MAX_FULL_DIM = 1280
MAX_THUMB_DIM = 520
FULL_QUALITY = 82
THUMB_QUALITY = 78

IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".jfif"}
SKIP_NAME_RE = re.compile(
    r"(collage|logo|icon|trace|screenshot|schermata|template|scocca|banner|406da00b|^images$)",
    re.IGNORECASE,
)

FEATURED_SLUGS = {
    "casio-spiderman",
    "casio-zelda",
    "casio-blastoise",
    "gba-sp-charizard",
    "gba-sp-mega-charizard-x",
    "gba-sp-gengar",
    "gba-sp-pikachu-2-0",
    "gba-sp-mega-shiny-rayquaza",
    "gba-sp-lugia",
    "gba-sp-stranger-things",
    "gbc-charizard",
    "gba-groudon",
    "dsi-spiderman",
    "custodia-3d-gba-sp-umbreon-vmax",
    "stand-gengar-3d",
    "retroclicker-antistress",
}


def slugify(text: str) -> str:
    s = text.lower().strip()
    s = re.sub(r"[&+]", " ", s)
    s = re.sub(r"[^a-z0-9]+", "-", s)
    return s.strip("-")


def clean_title(raw: str, prefix_strip: str = "") -> str:
    t = raw.strip()
    if prefix_strip and t.lower().startswith(prefix_strip.lower()):
        t = t[len(prefix_strip) :].strip()
    t = t.replace("MewTwo", "Mewtwo").replace("SpiderMan", "Spider-Man").replace("Spiderman", "Spider-Man")
    return t


def load_clean_image(path: Path) -> Image.Image | None:
    if path.suffix.lower() not in IMAGE_EXTS:
        return None
    if SKIP_NAME_RE.search(path.stem):
        return None
    try:
        if path.stat().st_size < 80 * 1024:
            return None
        with Image.open(path) as raw:
            im = ImageOps.exif_transpose(raw)
            w, h = im.size
            if min(w, h) < 550:
                return None
            ratio = w / h
            if ratio < 0.5 or ratio > 2.2:
                return None
            if "A" in im.getbands():
                alpha = im.getchannel("A")
                # Check edge pixels for cutout transparency
                edges = []
                for x in range(0, w, max(1, w // 16)):
                    edges.append(alpha.getpixel((x, 0)))
                    edges.append(alpha.getpixel((x, h - 1)))
                transparent_edges = sum(1 for a in edges if a < 220)
                if transparent_edges > len(edges) * 0.35:
                    return None
                bg = Image.new("RGB", (w, h), (18, 14, 12))
                bg.paste(im.convert("RGBA"), mask=alpha)
                return bg
            return im.convert("RGB")
    except Exception:
        return None


def score_candidate(path: Path, prefer_subdirs: tuple[str, ...] = ()) -> tuple[int, str]:
    name = path.name.lower()
    score = 0
    for idx, sub in enumerate(prefer_subdirs):
        if sub.lower() in str(path.parent).lower():
            score += 50 - idx * 10
    if "cover" in name or "promo" in name:
        score += 30
    elif "gallery" in name or "concept" in name:
        score += 20
    elif re.search(r"\b0?[1-4]\b", path.stem):
        score += 15
    elif name.startswith("img_"):
        score -= 5
    # Slight deterministic preference for moderate-to-high file sizes
    return (-score, path.name.lower())


def collect_project_specs() -> list[dict[str, Any]]:
    specs: list[dict[str, Any]] = []

    # 1. Casio Custom
    casio_root = RETROAVIA_ARCHIVE / "Casio"
    if casio_root.exists():
        for sub in sorted(casio_root.iterdir()):
            if not sub.is_dir() or sub.name in {"Immagini Quadranti", "Ritorno Al Futuro"}:
                continue
            theme = clean_title(sub.name)
            slug = slugify(f"casio-{theme}")
            extra_files = []
            if sub.name.lower() == "spiderman":
                extra = Path(r"c:\Progetti\Configuratore\public\gallery\casio-f91w-spiderman-watch.jpg")
                if extra.exists():
                    extra_files.append(extra)
            specs.append(
                {
                    "slug": slug,
                    "title": f"Casio F-91W {theme}",
                    "titleEn": f"Casio F-91W {theme}",
                    "category": "casio",
                    "folder": sub,
                    "recursive": True,
                    "extra_files": extra_files,
                    "configUrl": f"{CONFIGURATOR_BASE}/orologi/casio-f91w",
                    "description": f"Casio F-91W personalizzato a tema {theme} con quadrante stampato su misura e filtro/grafica coordinata.",
                    "descriptionEn": f"Custom {theme}-themed Casio F-91W featuring a custom printed dial insert and matching artwork.",
                }
            )

    # 2. GBA SP
    sp_root = RETROAVIA_ARCHIVE / "Foto e Video" / "GBA SP"
    if sp_root.exists():
        for sub in sorted(sp_root.iterdir()):
            if not sub.is_dir() or sub.name.lower() == "scocche":
                continue
            theme = clean_title(sub.name, "GBA SP")
            slug = slugify(f"gba-sp-{theme}")
            specs.append(
                {
                    "slug": slug,
                    "title": f"Game Boy Advance SP {theme}",
                    "titleEn": f"Game Boy Advance SP {theme}",
                    "category": "gba-sp",
                    "folder": sub,
                    "recursive": True,
                    "configUrl": f"{CONFIGURATOR_BASE}/console/gba-sp",
                    "description": f"Game Boy Advance SP custom a tema {theme}: scocca dedicata, schermo IPS ad alta luminosità e tasti coordinati.",
                    "descriptionEn": f"Custom {theme} Game Boy Advance SP build with themed shell, high-brightness IPS display and matching buttons.",
                }
            )

    # 3. GBA
    gba_root = RETROAVIA_ARCHIVE / "Foto e Video" / "GBA"
    if gba_root.exists():
        for sub in sorted(gba_root.iterdir()):
            if not sub.is_dir() or "aliexpress" in sub.name.lower():
                continue
            theme = clean_title(sub.name, "GBA")
            slug = slugify(f"gba-{theme}")
            specs.append(
                {
                    "slug": slug,
                    "title": f"Game Boy Advance {theme}",
                    "titleEn": f"Game Boy Advance {theme}",
                    "category": "gba",
                    "folder": sub,
                    "recursive": True,
                    "configUrl": f"{CONFIGURATOR_BASE}/console/game-boy-advance",
                    "description": f"Game Boy Advance custom a tema {theme} con schermo IPS laminato, scocca personalizzata e controlli revisionati.",
                    "descriptionEn": f"Custom {theme} Game Boy Advance build featuring a laminated IPS screen, custom shell and serviced controls.",
                }
            )

    # 4. GBC
    gbc_root = RETROAVIA_ARCHIVE / "Foto e Video" / "GBC"
    if gbc_root.exists():
        for sub in sorted(gbc_root.iterdir()):
            if not sub.is_dir() or sub.name.lower() == "scocche":
                continue
            theme = clean_title(sub.name, "GBC")
            slug = slugify(f"gbc-{theme}")
            specs.append(
                {
                    "slug": slug,
                    "title": f"Game Boy Color {theme}",
                    "titleEn": f"Game Boy Color {theme}",
                    "category": "gbc",
                    "folder": sub,
                    "recursive": True,
                    "configUrl": f"{CONFIGURATOR_BASE}/console/game-boy-color",
                    "description": f"Game Boy Color custom {theme}: display retroilluminato ad alta nitidezza, scocca curata e audio testato.",
                    "descriptionEn": f"Custom {theme} Game Boy Color with backlit display, custom shell and fully tested audio.",
                }
            )

    # 5. Nintendo DSi
    dsi_folder = RETROAVIA_ARCHIVE / "Foto e Video" / "Nintendo DSi" / "SpiderMan"
    if dsi_folder.exists():
        specs.append(
            {
                "slug": "dsi-spiderman",
                "title": "Nintendo DSi Spider-Man",
                "titleEn": "Nintendo DSi Spider-Man",
                "category": "dsi",
                "folder": dsi_folder,
                "recursive": True,
                "configUrl": INSTAGRAM_DM,
                "description": "Nintendo DSi personalizzato a tema Spider-Man con grafica dedicata, finitura lucida e doppio display revisionato.",
                "descriptionEn": "Custom Spider-Man Nintendo DSi featuring dedicated artwork, glossy finish and serviced dual screens.",
            }
        )

    # 6. Stampa 3D & Accessori
    s3d_fv = RETROAVIA_ARCHIVE / "Foto e Video" / "Stampe 3d"
    s3d_main = RETROAVIA_ARCHIVE / "Stampa 3d"
    threed_defs = [
        {
            "slug": "custodia-3d-gba-sp-umbreon-vmax",
            "title": "Custodia 3D GBA SP Umbreon VMAX",
            "titleEn": "Umbreon VMAX 3D GBA SP Case",
            "folder": s3d_fv / "GBA SP" / "Custodia GBA SP" / "Custodia 3D Umbreon VMAX",
            "recursive": False,
            "description": "Custodia protettiva stampata in 3D multicolore ispirata a Umbreon VMAX, modellata su misura per Game Boy Advance SP.",
            "descriptionEn": "Multi-color 3D-printed protective case inspired by Umbreon VMAX, custom-fitted for Game Boy Advance SP.",
        },
        {
            "slug": "custodia-3d-gba-sp-venusaur",
            "title": "Custodia 3D GBA SP Venusaur",
            "titleEn": "Venusaur 3D GBA SP Case",
            "folder": s3d_fv / "GBA SP" / "Custodia GBA SP" / "Custodia 3D Venusaur",
            "recursive": False,
            "description": "Custodia rigida in stampa 3D a tema Venusaur con rilievi multicolore e chiusura precisa per GBA SP.",
            "descriptionEn": "Venusaur-themed 3D-printed hard shell case with multi-color relief details for GBA SP.",
        },
        {
            "slug": "custodia-3d-gba-sp",
            "title": "Custodia 3D Protettiva GBA SP",
            "titleEn": "Protective 3D GBA SP Case",
            "folder": s3d_fv / "GBA SP" / "Custodia GBA SP",
            "recursive": False,
            "description": "Custodia rigida da viaggio in stampa 3D con inserto interno sagomato per proteggere il tuo GBA SP.",
            "descriptionEn": "Rigid 3D-printed travel case with precision-molded interior for Game Boy Advance SP.",
        },
        {
            "slug": "grip-ergonomico-gba-sp",
            "title": "Grip Ergonomico 3D GBA SP",
            "titleEn": "Ergonomic 3D Grip for GBA SP",
            "folder": s3d_fv / "GBA SP" / "Grip GBA SP",
            "recursive": False,
            "description": "Impugnatura ergonomica stampata in 3D per lunghe sessioni su Game Boy Advance SP senza affaticare le mani.",
            "descriptionEn": "3D-printed ergonomic grip designed for comfortable long play sessions on Game Boy Advance SP.",
        },
        {
            "slug": "portachiavi-gba-sp",
            "title": "Portachiavi Mini GBA SP 3D",
            "titleEn": "3D Mini GBA SP Keychains",
            "folder": s3d_fv / "GBA SP" / "Portachiavi GBA SP",
            "recursive": False,
            "description": "Mini repliche portachiavi stampate in 3D ispirate al Game Boy Advance SP, personalizzabili nei colori e nei temi.",
            "descriptionEn": "3D-printed miniature GBA SP keychains customizable in shell colors and themes.",
        },
        {
            "slug": "stand-espositivo-gba-sp",
            "title": "Stand Espositivo 3D GBA SP",
            "titleEn": "3D Display Stand for GBA SP",
            "folder": s3d_fv / "GBA SP" / "Stand GBA SP",
            "recursive": False,
            "description": "Supporto da scrivania/vetrina stampato in 3D con inclinazione ideale per esporre Game Boy Advance SP.",
            "descriptionEn": "3D-printed desk and shelf display stand angled to showcase your Game Boy Advance SP.",
        },
        {
            "slug": "custodia-3d-gba",
            "title": "Custodia 3D Game Boy Advance",
            "titleEn": "3D Game Boy Advance Case",
            "folder": s3d_fv / "GBA" / "Custodia",
            "recursive": False,
            "description": "Custodia rigida su misura in stampa 3D per Game Boy Advance originale, leggera e resistente agli urti.",
            "descriptionEn": "Custom-fitted 3D-printed protective case for the original Game Boy Advance.",
        },
        {
            "slug": "custodia-3d-gbc",
            "title": "Custodia 3D Game Boy Color",
            "titleEn": "3D Game Boy Color Case",
            "folder": s3d_fv / "GBC" / "Custodia",
            "recursive": False,
            "description": "Custodia protettiva in stampa 3D sagomata per Game Boy Color, rifinita per esporre e trasportare la console.",
            "descriptionEn": "3D-printed protective shell case tailored to carry and protect Game Boy Color.",
        },
        {
            "slug": "stand-porta-cartucce",
            "title": "Stand Porta Cartucce Game Boy",
            "titleEn": "Game Boy Cartridge Display Stand",
            "folder": s3d_fv / "Stand Cartucce",
            "recursive": False,
            "description": "Espositore a gradini stampato in 3D per organizzare e valorizzare le cartucce Game Boy, GBC e GBA.",
            "descriptionEn": "Stepped 3D-printed organizer rack to display Game Boy, GBC and GBA cartridges.",
        },
        {
            "slug": "stand-gengar-3d",
            "title": "Stand Gengar 3D",
            "titleEn": "3D Gengar Display Stand",
            "folder": s3d_main / "Stand Gengar",
            "recursive": False,
            "description": "Stand da collezione stampato in 3D raffigurante Gengar, perfetto per console portatili, smartphone e vetrina.",
            "descriptionEn": "Collectible 3D-printed Gengar display stand for handheld consoles, phones and shelves.",
        },
        {
            "slug": "retroclicker-antistress",
            "title": "RetroClicker Antistress 3D",
            "titleEn": "3D RetroClicker Fidget",
            "folder": s3d_main / "RetroClicker Antistress",
            "recursive": True,
            "prefer": ("MakerWorld_Enhanced",),
            "description": "Gadget antistress meccanico ispirato ai tasti delle console retro, stampato in 3D con click tattile appagante.",
            "descriptionEn": "Mechanical retro-console inspired 3D-printed fidget clicker with crisp tactile feel.",
        },
        {
            "slug": "web-shooters-tasm2",
            "title": "Web Shooters TASM2 3D",
            "titleEn": "TASM2 3D Web Shooters",
            "folder": s3d_main / "Web Shooters TASM2",
            "recursive": False,
            "description": "Replica cosplay ed esposizione dei Web Shooters TASM2 stampata in 3D e rifinita con dettagli meccanici.",
            "descriptionEn": "3D-printed TASM2 Web Shooters cosplay & display prop with crisp mechanical detailing.",
        },
        {
            "slug": "cabinato-arcade-spiderman",
            "title": "Mini Cabinato Arcade Spider-Man",
            "titleEn": "Spider-Man Mini Arcade Cabinet",
            "folder": s3d_main / "Cabinato Spiderman",
            "recursive": False,
            "description": "Mini cabinato arcade decorativo stampato in 3D a tema Spider-Man, progettato per scrivania o collezione retro.",
            "descriptionEn": "Decorative 3D-printed Spider-Man mini arcade cabinet built for retro desk setups.",
        },
        {
            "slug": "zaino-3d-gta-6",
            "title": "Zaino Minifigure 3D GTA 6",
            "titleEn": "3D GTA 6 Mini Backpack",
            "folder": s3d_main / "Zaino GTA 6",
            "recursive": False,
            "description": "Accessorio da scrivania stampato in 3D a tema GTA 6 Vice City, realizzato con finitura multicolore.",
            "descriptionEn": "Multi-color 3D-printed GTA 6 themed mini display backpack.",
        },
        {
            "slug": "zaino-3d-spiderman",
            "title": "Zaino Minifigure 3D Spider-Man",
            "titleEn": "3D Spider-Man Mini Backpack",
            "folder": s3d_main / "Zaino Spiderman",
            "recursive": False,
            "description": "Mini zaino da collezione stampato in 3D a tema Spider-Man con dettagli bicolore e rilievi precisi.",
            "descriptionEn": "Collectible 3D-printed Spider-Man mini backpack with sharp relief details.",
        },
        {
            "slug": "zaino-3d-batman",
            "title": "Zaino Minifigure 3D Batman",
            "titleEn": "3D Batman Mini Backpack",
            "folder": s3d_main / "Zaino Batman" / "V2",
            "recursive": False,
            "description": "Mini zaino da collezione stampato in 3D a tema Batman con finitura scura satinata e logo in rilievo.",
            "descriptionEn": "Collectible 3D-printed Batman mini backpack with satin dark finish and raised emblem.",
        },
    ]
    for item in threed_defs:
        if item["folder"].exists():
            specs.append(
                {
                    **item,
                    "category": "3d",
                    "configUrl": INSTAGRAM_DM,
                }
            )

    return specs


def save_webp(im: Image.Image, out_path: Path, max_dim: int, quality: int) -> tuple[int, int]:
    copy = im.copy()
    copy.thumbnail((max_dim, max_dim), Image.Resampling.LANCZOS)
    copy.save(out_path, "WEBP", quality=quality, method=5)
    return copy.size


def main() -> None:
    projects_dir = GALLERIA_ROOT / "assets" / "projects"
    thumbs_dir = GALLERIA_ROOT / "assets" / "thumbs"
    brand_dir = GALLERIA_ROOT / "assets" / "brand"
    data_dir = GALLERIA_ROOT / "data"

    for d in (projects_dir, thumbs_dir, brand_dir, data_dir):
        if d.exists() and d in (projects_dir, thumbs_dir):
            shutil.rmtree(d)
        d.mkdir(parents=True, exist_ok=True)

    # Copy shared brand assets from RetroAvia site
    retroavia_assets = Path(r"c:\Progetti\RetroAvia\assets")
    for fname in ("logo-128.webp", "favicon.svg", "og-image.jpg"):
        src = retroavia_assets / fname
        if src.exists():
            shutil.copy2(src, brand_dir / fname)

    specs = collect_project_specs()
    projects: list[dict[str, Any]] = []
    seen_slugs: set[str] = set()

    for spec in specs:
        slug = spec["slug"]
        if slug in seen_slugs:
            continue

        folder: Path = spec["folder"]
        recursive: bool = spec.get("recursive", False)
        prefer: tuple[str, ...] = spec.get("prefer", ())
        candidates = list(folder.rglob("*") if recursive else folder.iterdir())
        candidates = [p for p in candidates if p.is_file() and p.suffix.lower() in IMAGE_EXTS]
        for extra in spec.get("extra_files", []):
            candidates.append(extra)

        candidates.sort(key=lambda p: score_candidate(p, prefer))

        max_photos = 4 if slug in FEATURED_SLUGS else 2
        selected_images: list[tuple[Image.Image, str]] = []
        seen_names: set[str] = set()

        for cand in candidates:
            if cand.name.lower() in seen_names:
                continue
            im = load_clean_image(cand)
            if im is None:
                continue
            seen_names.add(cand.name.lower())
            selected_images.append((im, cand.name))
            if len(selected_images) >= max_photos:
                break

        if not selected_images:
            print(f"[SKIP] {slug}: no valid high-res photos found in {folder}")
            continue

        seen_slugs.add(slug)
        photos_meta = []
        for idx, (im, _) in enumerate(selected_images, start=1):
            fname = f"{slug}-{idx:02d}.webp"
            full_path = projects_dir / fname
            thumb_path = thumbs_dir / fname
            fw, fh = save_webp(im, full_path, MAX_FULL_DIM, FULL_QUALITY)
            save_webp(im, thumb_path, MAX_THUMB_DIM, THUMB_QUALITY)
            photos_meta.append(
                {
                    "full": f"./assets/projects/{fname}",
                    "thumb": f"./assets/thumbs/{fname}",
                    "w": fw,
                    "h": fh,
                }
            )

        projects.append(
            {
                "slug": slug,
                "title": spec["title"],
                "titleEn": spec["titleEn"],
                "category": spec["category"],
                "featured": slug in FEATURED_SLUGS,
                "configUrl": spec["configUrl"],
                "isCustomDm": spec["configUrl"] == INSTAGRAM_DM,
                "description": spec["description"],
                "descriptionEn": spec["descriptionEn"],
                "photos": photos_meta,
            }
        )

    # Sort: featured first, then category order, then alphabetical
    cat_order = {"casio": 0, "gba-sp": 1, "gba": 2, "gbc": 3, "dsi": 4, "3d": 5}
    projects.sort(key=lambda p: (0 if p["featured"] else 1, cat_order.get(p["category"], 9), p["title"].lower()))

    manifest = {
        "generatedAt": "2026-12-06",
        "categories": [
            {"id": "casio", "it": "Casio Custom", "en": "Custom Casio"},
            {"id": "gba-sp", "it": "GBA SP", "en": "GBA SP"},
            {"id": "gba", "it": "GBA", "en": "GBA"},
            {"id": "gbc", "it": "GBC", "en": "GBC"},
            {"id": "dsi", "it": "Nintendo DSi", "en": "Nintendo DSi"},
            {"id": "3d", "it": "Stampa 3D", "en": "3D Printing"},
        ],
        "projects": projects,
    }

    manifest_path = data_dir / "projects.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")

    total_photos = sum(len(p["photos"]) for p in projects)
    total_bytes = sum(f.stat().st_size for f in (GALLERIA_ROOT / "assets").rglob("*") if f.is_file())
    print(f"[OK] Built {len(projects)} projects, {total_photos} photos, {total_bytes / (1024 * 1024):.2f} MB total")


if __name__ == "__main__":
    main()
