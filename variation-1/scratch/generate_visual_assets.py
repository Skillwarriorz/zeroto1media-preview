import os
import math
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ASSETS_DIR = r"d:\Zero to One Media\Website\assets\images"
THEME_ASSETS_DIR = r"d:\Zero to One Media\Website\zeroto1media-theme\assets\images"
os.makedirs(ASSETS_DIR, exist_ok=True)
os.makedirs(THEME_ASSETS_DIR, exist_ok=True)

# Try loading system fonts
def get_fonts(size_scale=1.0):
    try:
        font_large = ImageFont.truetype("arialbd.ttf", int(36 * size_scale))
        font_med_b = ImageFont.truetype("arialbd.ttf", int(20 * size_scale))
        font_med = ImageFont.truetype("arial.ttf", int(18 * size_scale))
        font_small = ImageFont.truetype("consola.ttf", int(14 * size_scale))
        font_tiny = ImageFont.truetype("consola.ttf", int(12 * size_scale))
    except Exception:
        font_large = ImageFont.load_default()
        font_med_b = font_large
        font_med = font_large
        font_small = font_large
        font_tiny = font_large
    return font_large, font_med_b, font_med, font_small, font_tiny

def draw_window_header(draw, width, title="ZERO TO ONE MEDIA • REVENUE ENGINE v2.4", font=None):
    # Top bar
    draw.rectangle([0, 0, width, 44], fill=(15, 23, 42))
    draw.line([0, 44, width, 44], fill=(30, 41, 59), width=1)
    
    # Window dots
    draw.ellipse([20, 16, 32, 28], fill=(239, 68, 68)) # Red
    draw.ellipse([40, 16, 52, 28], fill=(245, 158, 11)) # Yellow
    draw.ellipse([60, 16, 72, 28], fill=(16, 185, 129)) # Green
    
    # Title
    if font:
        draw.text((90, 14), title, fill=(148, 163, 184), font=font)
        draw.text((width - 170, 14), "[STATUS: ONLINE 99.8%]", fill=(56, 189, 248), font=font)

def create_hero_pipeline_dashboard():
    W, H = 1200, 675
    img = Image.new("RGBA", (W, H), (11, 15, 25, 255)) # Dark slate #0B0F19
    draw = ImageDraw.Draw(img)
    f_lg, f_mb, f_m, f_s, f_t = get_fonts(1.0)
    
    # Subtle background grid
    for x in range(0, W, 40):
        draw.line([x, 45, x, H], fill=(18, 26, 43), width=1)
    for y in range(45, H, 40):
        draw.line([0, y, W, y], fill=(18, 26, 43), width=1)
        
    draw_window_header(draw, W, "REVENUE INTELLIGENCE & PIPELINE ENGINE", f_s)
    
    # Top 3 KPI Cards
    kpis = [
        ("ACTIVE PIPELINE VALUE", "$842,500", "+34.2% MoM", (0, 84, 254)),
        ("ATTRIBUTED SQLs (30D)", "48 QUALIFIED", "18 Enterprise Demos", (16, 185, 129)),
        ("INBOX DELIVERABILITY", "99.85%", "15+ Secondary Domains", (56, 189, 248)),
    ]
    card_w = 360
    for i, (label, val, sub, col) in enumerate(kpis):
        cx = 40 + i * (card_w + 30)
        draw.rounded_rectangle([cx, 65, cx + card_w, 175], radius=10, fill=(15, 23, 42), outline=(30, 41, 59), width=1)
        draw.text((cx + 20, 80), label, fill=(148, 163, 184), font=f_s)
        draw.text((cx + 20, 105), val, fill=(255, 255, 255), font=f_lg)
        draw.text((cx + 20, 145), sub, fill=col, font=f_s)

    # Main Chart Box: Multi-Touch Revenue Flow
    draw.rounded_rectangle([40, 200, 760, 635], radius=10, fill=(15, 23, 42), outline=(30, 41, 59), width=1)
    draw.text((60, 220), "CONVERGED REVENUE ATTRIBUTION (AI SEARCH + OUTBOUND + FOUNDER MEDIA)", fill=(241, 245, 249), font=f_mb)
    draw.text((60, 250), "Real-time sync across Perplexity citations, Clay outbound & LinkedIn executive reach", fill=(100, 116, 139), font=f_s)
    
    # Chart Grid
    for gy in range(290, 590, 50):
        draw.line([60, gy, 740, gy], fill=(24, 34, 53), width=1)
        
    # Chart Lines (Multi-line growth)
    pts_blue = [(70, 550), (160, 510), (260, 480), (360, 420), (460, 370), (560, 310), (660, 260), (730, 220)]
    pts_cyan = [(70, 570), (160, 540), (260, 500), (360, 460), (460, 410), (560, 360), (660, 330), (730, 290)]
    
    for i in range(len(pts_blue) - 1):
        draw.line([pts_blue[i], pts_blue[i+1]], fill=(0, 84, 254), width=4)
        draw.ellipse([pts_blue[i][0]-4, pts_blue[i][1]-4, pts_blue[i][0]+4, pts_blue[i][1]+4], fill=(56, 189, 248))
    draw.ellipse([pts_blue[-1][0]-5, pts_blue[-1][1]-5, pts_blue[-1][0]+5, pts_blue[-1][1]+5], fill=(255, 255, 255))
    
    for i in range(len(pts_cyan) - 1):
        draw.line([pts_cyan[i], pts_cyan[i+1]], fill=(16, 185, 129), width=3)
        
    draw.text((80, 595), "WEEK 01 (DNS / Schemas)", fill=(100, 116, 139), font=f_t)
    draw.text((320, 595), "WEEK 04 (Multi-Channel Launch)", fill=(100, 116, 139), font=f_t)
    draw.text((580, 595), "WEEK 12 (Predictable Scale)", fill=(56, 189, 248), font=f_t)

    # Right Sidebar: Live Engine Stream Logs
    draw.rounded_rectangle([790, 200, 1160, 635], radius=10, fill=(15, 23, 42), outline=(30, 41, 59), width=1)
    draw.text((810, 220), "LIVE INGESTION STREAM", fill=(241, 245, 249), font=f_mb)
    
    stream_events = [
        ("[09:42] Perplexity AI cited Zero to One client in Top 1 answer", (56, 189, 248)),
        ("[09:38] Clay Waterfall: 142 B2B SaaS VP Leads enriched", (148, 163, 184)),
        ("[09:25] Executive demo booked via secondary domain #08", (16, 185, 129)),
        ("[09:12] LinkedIn thought leadership post reached 4.2k ICP views", (148, 163, 184)),
        ("[08:50] DNS SPF/DKIM/DMARC health check: 100% PASS", (16, 185, 129)),
        ("[08:30] LLMs.txt crawled by Claude & GPTbot successfully", (56, 189, 248)),
        ("[08:15] Demo qualified: $48k ACV FinTech prospect", (0, 84, 254)),
    ]
    for j, (event, col) in enumerate(stream_events):
        ey = 265 + j * 48
        draw.rounded_rectangle([805, ey, 1145, ey + 40], radius=6, fill=(24, 34, 53), outline=(30, 41, 59), width=1)
        draw.text((815, ey + 12), event, fill=col, font=f_t)

    return img

def create_aeo_knowledge_graph():
    W, H = 1200, 675
    img = Image.new("RGBA", (W, H), (11, 15, 25, 255))
    draw = ImageDraw.Draw(img)
    f_lg, f_mb, f_m, f_s, f_t = get_fonts(1.0)
    
    # Background Grid
    for x in range(0, W, 40):
        draw.line([x, 45, x, H], fill=(18, 26, 43), width=1)
    for y in range(45, H, 40):
        draw.line([0, y, W, y], fill=(18, 26, 43), width=1)
        
    draw_window_header(draw, W, "AEO / GEO ENTITY KNOWLEDGE GRAPH & LLM CITATION ENGINE", f_s)
    
    # Central Node: Brand Entity Hub
    cx, cy = 600, 360
    draw.ellipse([cx-110, cy-110, cx+110, cy+110], fill=(15, 23, 42), outline=(0, 84, 254), width=3)
    draw.ellipse([cx-90, cy-90, cx+90, cy+90], fill=(24, 34, 53), outline=(56, 189, 248), width=2)
    draw.text((cx-65, cy-25), "YOUR BRAND", fill=(255, 255, 255), font=f_mb)
    draw.text((cx-75, cy+5), "CANONICAL ENTITY", fill=(56, 189, 248), font=f_s)
    draw.text((cx-55, cy+25), "JSON-LD SCHEMA", fill=(148, 163, 184), font=f_t)

    # Surrounding LLM Citation Engines
    nodes = [
        (220, 160, "PERPLEXITY AI", "Direct Recommendation #1", (56, 189, 248)),
        (980, 160, "CHATGPT (GPT-4o)", "Entity Extraction & Citation", (16, 185, 129)),
        (220, 560, "GOOGLE GEMINI", "AI Overview Ingestion", (245, 158, 11)),
        (980, 560, "CLAUDE 3.7", "LLMs.txt & Docs Indexing", (168, 85, 247)),
        (600, 130, "OPEN KNOWLEDGE GRAPH", "Schema.org / Wikidata Nodes", (0, 84, 254)),
        (600, 590, "HIGH-INTENT BUYERS", "Zero-Click Category Capture", (239, 68, 68)),
    ]
    
    for nx, ny, name, role, col in nodes:
        # Connecting lines with glow
        draw.line([cx, cy, nx, ny], fill=(30, 41, 59), width=3)
        draw.line([cx, cy, nx, ny], fill=col, width=1)
        
        # Node Box
        draw.rounded_rectangle([nx-140, ny-45, nx+140, ny+45], radius=8, fill=(15, 23, 42), outline=col, width=2)
        draw.text((nx-120, ny-28), name, fill=(255, 255, 255), font=f_mb)
        draw.text((nx-120, ny+5), role, fill=col, font=f_s)

    return img

def create_outbound_waterfall_infra():
    W, H = 1200, 675
    img = Image.new("RGBA", (W, H), (11, 15, 25, 255))
    draw = ImageDraw.Draw(img)
    f_lg, f_mb, f_m, f_s, f_t = get_fonts(1.0)
    
    # Background Grid
    for x in range(0, W, 40):
        draw.line([x, 45, x, H], fill=(18, 26, 43), width=1)
    for y in range(45, H, 40):
        draw.line([0, y, W, y], fill=(18, 26, 43), width=1)
        
    draw_window_header(draw, W, "WATERFALL DATA ENRICHMENT & 15+ DOMAIN DNS SECURITY SHIELD", f_s)
    
    # 4 Columns of Pipeline Flow
    stages = [
        ("01. RAW ICP DATA", ["• Apollo 275M+ B2B Contacts", "• Sales Navigator Custom Lists", "• Intent & Technographic Signals", "• Executive Title Filtering"], (148, 163, 184)),
        ("02. CLAY WATERFALL", ["• Step 1: Work Email Find", "• Step 2: Dropcontact Cascade", "• Step 3: Debounce & ZeroBounce", "• 98.4% Deliverability Filter"], (0, 84, 254)),
        ("03. DNS SHIELD (15+)", ["• 15+ Secondary Google Domains", "• SPF / DKIM / DMARC Configured", "• Custom MX & Return-Path", "• 0% Primary Domain Risk"], (16, 185, 129)),
        ("04. QUALIFIED DEMOS", ["• Conversational Angle Delivery", "• 45–60 Warm Emails / Inbox / Day", "• Positive Reply Extraction", "• Instant CRM & Calendar Sync"], (56, 189, 248)),
    ]
    
    cw = 255
    for i, (title, items, col) in enumerate(stages):
        x1 = 40 + i * (cw + 30)
        draw.rounded_rectangle([x1, 100, x1 + cw, 580], radius=10, fill=(15, 23, 42), outline=col, width=2)
        draw.text((x1 + 16, 125), title, fill=(255, 255, 255), font=f_mb)
        draw.line([x1 + 16, 160, x1 + cw - 16, 160], fill=(30, 41, 59), width=1)
        
        for k, item in enumerate(items):
            iy = 185 + k * 85
            draw.rounded_rectangle([x1 + 12, iy, x1 + cw - 12, iy + 65], radius=6, fill=(24, 34, 53), outline=(30, 41, 59), width=1)
            draw.text((x1 + 20, iy + 22), item, fill=(203, 213, 225), font=f_s)
            
        if i < 3:
            ax = x1 + cw + 15
            draw.polygon([(ax-5, 335), (ax+8, 345), (ax-5, 355)], fill=(56, 189, 248))

    return img

def create_founder_media_flywheel():
    W, H = 1200, 675
    img = Image.new("RGBA", (W, H), (11, 15, 25, 255))
    draw = ImageDraw.Draw(img)
    f_lg, f_mb, f_m, f_s, f_t = get_fonts(1.0)
    
    # Background Grid
    for x in range(0, W, 40):
        draw.line([x, 45, x, H], fill=(18, 26, 43), width=1)
    for y in range(45, H, 40):
        draw.line([0, y, W, y], fill=(18, 26, 43), width=1)
        
    draw_window_header(draw, W, "OMNICHANNEL FOUNDER MEDIA REPURPOSING MATRIX", f_s)
    
    # Left Box: 1 Recorded Session
    draw.rounded_rectangle([50, 160, 360, 520], radius=12, fill=(15, 23, 42), outline=(0, 84, 254), width=3)
    draw.text((75, 190), "INPUT: 45-MIN RECORDING", fill=(56, 189, 248), font=f_s)
    draw.text((75, 220), "FOUNDER STUDIO\nSESSION", fill=(255, 255, 255), font=f_lg)
    draw.line([75, 310, 335, 310], fill=(30, 41, 59), width=1)
    draw.text((75, 335), "• Deep Category Insights\n• Customer Problem Teardowns\n• Product Vision & Case Studies\n• Recorded in 4K with Pro Audio", fill=(203, 213, 225), font=f_s)
    
    # Center Arrows
    draw.line([370, 340, 480, 340], fill=(0, 84, 254), width=3)
    draw.polygon([(475, 330), (495, 340), (475, 350)], fill=(56, 189, 248))
    draw.text((385, 310), "ZERO TO ONE CASCADE", fill=(148, 163, 184), font=f_t)

    # Right Outputs: 4 Multi-Channel Assets
    outputs = [
        ("01. LINKEDIN CAROUSELS (x5)", "Visual slide teardowns capturing executive engagement & DM inquiries.", (0, 84, 254)),
        ("02. SHORT-FORM VIDEO (x10)", "Punchy 60s clips formatted for YouTube Shorts, Reels, and X video.", (16, 185, 129)),
        ("03. EXECUTIVE NEWSLETTER (x1)", "Long-form editorial growth playbook delivered to your subscriber list.", (245, 158, 11)),
        ("04. SOCIAL PROOF SNIPPETS", "High-trust soundbites repurposed for sales decks and website social proof.", (168, 85, 247)),
    ]
    
    for k, (title, desc, col) in enumerate(outputs):
        oy = 100 + k * 135
        draw.rounded_rectangle([510, oy, 1140, oy + 115], radius=10, fill=(15, 23, 42), outline=col, width=2)
        draw.text((535, oy + 22), title, fill=(255, 255, 255), font=f_mb)
        draw.text((535, oy + 60), desc, fill=(148, 163, 184), font=f_s)

    return img

def create_anti_agency_blueprint():
    W, H = 1200, 675
    img = Image.new("RGBA", (W, H), (11, 15, 25, 255))
    draw = ImageDraw.Draw(img)
    f_lg, f_mb, f_m, f_s, f_t = get_fonts(1.0)
    
    # Background Grid
    for x in range(0, W, 40):
        draw.line([x, 45, x, H], fill=(18, 26, 43), width=1)
    for y in range(45, H, 40):
        draw.line([0, y, W, y], fill=(18, 26, 43), width=1)
        
    draw_window_header(draw, W, "ANTI-AGENCY REVENUE ARCHITECTURE BLUEPRINT", f_s)
    
    # Left: The Broken Old Model
    draw.rounded_rectangle([50, 90, 560, 590], radius=10, fill=(20, 15, 20), outline=(239, 68, 68), width=2)
    draw.text((80, 120), "TRADITIONAL FRAGMENTED AGENCY", fill=(239, 68, 68), font=f_mb)
    draw.text((80, 150), "Disconnected Silos • Vanity Metrics • 6-Month Lock-ins", fill=(148, 163, 184), font=f_s)
    
    old_flaws = [
        ("❌ SEO Agency:", "Optimizes random keywords; zero conversion tracking."),
        ("❌ Video Production:", "Produces pretty renders that never generate pipeline."),
        ("❌ Outbound Agency:", "Blasts primary domain with spam; burns your reputation."),
        ("❌ Fragmented Handoffs:", "No one takes responsibility for actual booked revenue."),
    ]
    for i, (head, body) in enumerate(old_flaws):
        fy = 195 + i * 90
        draw.rounded_rectangle([75, fy, 535, fy + 75], radius=6, fill=(30, 20, 25), outline=(50, 30, 35), width=1)
        draw.text((90, fy + 15), head, fill=(248, 113, 113), font=f_mb)
        draw.text((90, fy + 42), body, fill=(203, 213, 225), font=f_s)

    # Right: Zero to One Media Model
    draw.rounded_rectangle([640, 90, 1150, 590], radius=10, fill=(15, 23, 42), outline=(0, 84, 254), width=2)
    draw.text((670, 120), "ZERO TO ONE MEDIA REVENUE ENGINE", fill=(56, 189, 248), font=f_mb)
    draw.text((670, 150), "Synchronized Funnel • 30-Day Sprints • Direct Pipeline Attribution", fill=(148, 163, 184), font=f_s)
    
    new_strengths = [
        ("✓ AI Search (AEO):", "Top-3 citation rank in Perplexity, ChatGPT & Gemini."),
        ("✓ Founder Media:", "Builds executive authority that accelerates deal closing."),
        ("✓ Secondary Outbound:", "15+ domains with waterfall Clay verification & 0% risk."),
        ("✓ Unified Attribution:", "Single engine dashboard measuring pipeline velocity & closed-won ROI."),
    ]
    for i, (head, body) in enumerate(new_strengths):
        fy = 195 + i * 90
        draw.rounded_rectangle([665, fy, 1125, fy + 75], radius=6, fill=(24, 34, 53), outline=(30, 41, 59), width=1)
        draw.text((680, fy + 15), head, fill=(16, 185, 129), font=f_mb)
        draw.text((680, fy + 42), body, fill=(203, 213, 225), font=f_s)

    return img

def create_strategy_audit_preview():
    W, H = 1200, 675
    img = Image.new("RGBA", (W, H), (11, 15, 25, 255))
    draw = ImageDraw.Draw(img)
    f_lg, f_mb, f_m, f_s, f_t = get_fonts(1.0)
    
    # Background Grid
    for x in range(0, W, 40):
        draw.line([x, 45, x, H], fill=(18, 26, 43), width=1)
    for y in range(45, H, 40):
        draw.line([0, y, W, y], fill=(18, 26, 43), width=1)
        
    draw_window_header(draw, W, "24-HOUR B2B GROWTH AUDIT DIAGNOSTIC REPORT", f_s)
    
    # Main Card
    draw.rounded_rectangle([60, 80, 1140, 600], radius=12, fill=(15, 23, 42), outline=(0, 84, 254), width=2)
    
    # Header inside report
    draw.text((90, 110), "ZERO TO ONE MEDIA • CLIENT GROWTH DIAGNOSTIC SCORECARD", fill=(56, 189, 248), font=f_s)
    draw.text((90, 140), "COMPREHENSIVE MULTI-CHANNEL PIPELINE AUDIT", fill=(255, 255, 255), font=f_lg)
    
    # 3 Score Boxes
    scores = [
        ("AI SEARCH VISIBILITY", "SCORE: 34/100 (HIGH LEAKAGE)", "Perplexity Citation Gap: Missing JSON-LD Entity Graph", (239, 68, 68)),
        ("OUTBOUND INFRASTRUCTURE", "SCORE: 52/100 (AT RISK)", "SPF/DMARC Warning: Primary domain burning reputation", (245, 158, 11)),
        ("FOUNDER AUTHORITY", "SCORE: 41/100 (UNDERUTILIZED)", "0 Video-to-Social repurposing cascade deployed", (245, 158, 11)),
    ]
    for i, (title, score, note, col) in enumerate(scores):
        sy = 210 + i * 110
        draw.rounded_rectangle([90, sy, 1110, sy + 85], radius=8, fill=(24, 34, 53), outline=col, width=2)
        draw.text((115, sy + 16), title, fill=(255, 255, 255), font=f_mb)
        draw.text((115, sy + 48), note, fill=(203, 213, 225), font=f_s)
        draw.text((820, sy + 25), score, fill=col, font=f_mb)

    # Footer note in audit
    draw.text((90, 555), "DELIVERED IN UNDER 24 HOURS BY SENIOR GROWTH STRATEGISTS • 100% CONFIDENTIAL", fill=(148, 163, 184), font=f_s)

    return img

def create_z1_icon_badge():
    W, H = 512, 512
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    f_lg, f_mb, f_m, f_s, f_t = get_fonts(1.6)
    
    # Rounded dark slate background
    draw.rounded_rectangle([20, 20, 492, 492], radius=110, fill=(11, 15, 25, 255), outline=(0, 84, 254), width=10)
    
    # Inner subtle glow circle
    draw.ellipse([80, 80, 432, 432], fill=(18, 26, 43, 255), outline=(56, 189, 248), width=3)
    
    # Stylized "Z1" Text
    try:
        font_big = ImageFont.truetype("arialbd.ttf", 200)
    except Exception:
        font_big = f_lg
        
    draw.text((110, 130), "Z", fill=(0, 84, 254), font=font_big)
    draw.text((270, 130), "1", fill=(56, 189, 248), font=font_big)
    
    return img

# Execute and Save all images
images_to_generate = [
    ("hero-pipeline-dashboard.png", create_hero_pipeline_dashboard),
    ("aeo-knowledge-graph.png", create_aeo_knowledge_graph),
    ("outbound-waterfall-infra.png", create_outbound_waterfall_infra),
    ("founder-media-flywheel.png", create_founder_media_flywheel),
    ("anti-agency-blueprint.png", create_anti_agency_blueprint),
    ("strategy-audit-preview.png", create_strategy_audit_preview),
    ("z1-icon-badge.png", create_z1_icon_badge),
    ("favicon.png", create_z1_icon_badge),
]

for filename, generator in images_to_generate:
    im = generator()
    p1 = os.path.join(ASSETS_DIR, filename)
    p2 = os.path.join(THEME_ASSETS_DIR, filename)
    im.save(p1, "PNG", quality=95)
    im.save(p2, "PNG", quality=95)
    print(f"Generated: {filename} -> ({im.size[0]}x{im.size[1]})")

print("\n>>> ALL 7 BESPOKE VISUAL ASSETS GENERATED SUCCESSFULLY! <<<")
