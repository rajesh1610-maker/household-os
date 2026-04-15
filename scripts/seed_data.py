#!/usr/bin/env python3
"""
Household OS — Comprehensive Seed Data Script
=============================================
Populates the database with realistic demo data for the Household Operating System app.

Usage:
    DATABASE_URL=postgresql://hhos:hhos_pass@localhost:5432/household_os python scripts/seed_data.py

The script is idempotent: it checks for existing data before inserting.
"""

import os
import sys
from datetime import datetime, timedelta

# ---------------------------------------------------------------------------
# Path setup — make the API app importable
# ---------------------------------------------------------------------------
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(SCRIPT_DIR)
API_DIR = os.path.join(PROJECT_ROOT, "apps", "api")
sys.path.insert(0, API_DIR)

# ---------------------------------------------------------------------------
# SQLAlchemy imports (standalone — no FastAPI needed)
# ---------------------------------------------------------------------------
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker

# ---------------------------------------------------------------------------
# Password hashing
# ---------------------------------------------------------------------------
try:
    import bcrypt

    def hash_password(plain: str) -> str:
        return bcrypt.hashpw(plain.encode(), bcrypt.gensalt()).decode()

except ImportError:
    # Fallback: passlib if bcrypt standalone not available
    from passlib.context import CryptContext
    _pwd_ctx = CryptContext(schemes=["bcrypt"], deprecated="auto")

    def hash_password(plain: str) -> str:
        return _pwd_ctx.hash(plain)

# ---------------------------------------------------------------------------
# Model imports
# ---------------------------------------------------------------------------
from app.models import (
    User, Household, Membership, Location, ItemCategory, InventoryItem,
    Warranty, MaintenancePlan, MaintenanceOccurrence, Task, Subscription,
    Document, Notification, AuditEvent,
)
from app.database import Base

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
TODAY = datetime.utcnow().replace(hour=12, minute=0, second=0, microsecond=0)


def days_from_now(n: int) -> datetime:
    return TODAY + timedelta(days=n)


def days_ago(n: int) -> datetime:
    return TODAY - timedelta(days=n)


def p(msg: str) -> None:
    print(f"  {msg}")


# ---------------------------------------------------------------------------
# Main seeding function
# ---------------------------------------------------------------------------
def seed(db):

    # -----------------------------------------------------------------------
    # 1. USERS
    # -----------------------------------------------------------------------
    print("\n[1/14] Users")

    def get_or_create_user(email, first, last, password=None):
        u = db.query(User).filter(User.email == email).first()
        if u:
            p(f"  skip {email} (exists)")
            return u
        u = User(
            email=email,
            password_hash=hash_password(password or "demo1234"),
            first_name=first,
            last_name=last,
            is_active=True,
            created_at=days_ago(60),
            updated_at=days_ago(60),
        )
        db.add(u)
        db.flush()
        p(f"  created {email}")
        return u

    admin_user  = get_or_create_user("admin@household.demo", "Admin",   "Demo",     "demo1234")
    aoife       = get_or_create_user("aoife@murphy.home",   "Aoife",   "Murphy",  "demo1234")
    cormac     = get_or_create_user("cormac@murphy.home", "Cormac",  "Murphy",  "demo1234")
    saoirse        = get_or_create_user("saoirse@murphy.home",    "Saoirse", "Murphy",  "demo1234")
    niamh       = get_or_create_user("niamh@oleary.home",      "Niamh",   "OLeary",     "demo1234")

    db.commit()

    # -----------------------------------------------------------------------
    # 2. HOUSEHOLDS
    # -----------------------------------------------------------------------
    print("\n[2/14] Households")

    def get_or_create_household(name, address, city, state, zip_code, creator_id, tz="America/New_York"):
        h = db.query(Household).filter(Household.name == name).first()
        if h:
            p(f"  skip '{name}' (exists)")
            return h
        h = Household(
            name=name,
            address=address,
            city=city,
            state=state,
            zip_code=zip_code,
            timezone=tz,
            created_by=creator_id,
            created_at=days_ago(55),
            updated_at=days_ago(55),
        )
        db.add(h)
        db.flush()
        p(f"  created '{name}'")
        return h

    murphy_hh = get_or_create_household(
        "The Murphy Household", "14 Hawthorn Lane", "Wicklow", "IE", "A67 F8P2",
        admin_user.id, "America/New_York",
    )
    oleary_hh = get_or_create_household(
        "Chen Family Home", "456 Oak Ave", "Austin", "TX", "78701",
        niamh.id, "America/Chicago",
    )

    db.commit()

    # -----------------------------------------------------------------------
    # 3. MEMBERSHIPS
    # -----------------------------------------------------------------------
    print("\n[3/14] Memberships")

    def get_or_create_membership(household_id, user_id, role, invited_by_id=None):
        m = db.query(Membership).filter(
            Membership.household_id == household_id,
            Membership.user_id == user_id,
        ).first()
        if m:
            p(f"  skip membership uid={user_id} (exists)")
            return m
        m = Membership(
            household_id=household_id,
            user_id=user_id,
            role=role,
            invited_by=invited_by_id,
            joined_at=days_ago(54),
            is_active=True,
        )
        db.add(m)
        db.flush()
        p(f"  created membership uid={user_id} role={role}")
        return m

    # Murphy Household members
    get_or_create_membership(murphy_hh.id, admin_user.id, "owner")
    get_or_create_membership(murphy_hh.id, aoife.id,      "admin",  admin_user.id)
    get_or_create_membership(murphy_hh.id, cormac.id,   "member", admin_user.id)
    get_or_create_membership(murphy_hh.id, saoirse.id,      "viewer", aoife.id)

    # Chen Household
    get_or_create_membership(oleary_hh.id, niamh.id, "owner")

    db.commit()

    # -----------------------------------------------------------------------
    # 4. ITEM CATEGORIES
    # -----------------------------------------------------------------------
    print("\n[4/14] Item Categories")

    category_defs = [
        ("Appliances",           "🏠", "#3B82F6", "Large and small household appliances"),
        ("Electronics",          "📱", "#8B5CF6", "TVs, computers, audio and electronic devices"),
        ("Furniture",            "🛋️", "#F59E0B", "Sofas, beds, tables, chairs and furniture"),
        ("Tools",                "🔧", "#6B7280", "Hand tools, power tools and workshop equipment"),
        ("Kitchen",              "🍳", "#EF4444", "Kitchen gadgets, cookware and appliances"),
        ("Bedroom",              "🛏️", "#EC4899", "Bedroom furniture, linens and accessories"),
        ("Bathroom",             "🚿", "#06B6D4", "Bathroom fixtures, accessories and supplies"),
        ("Outdoor & Garden",     "🌿", "#10B981", "Outdoor furniture, garden tools and equipment"),
        ("Vehicles",             "🚗", "#F97316", "Cars, motorcycles, bicycles and accessories"),
        ("Office Equipment",     "💻", "#64748B", "Printers, monitors, office furniture and supplies"),
        ("Sports & Recreation",  "⚽", "#84CC16", "Exercise equipment, sports gear and recreation"),
        ("Emergency & Safety",   "🚨", "#DC2626", "Smoke detectors, fire extinguishers and safety gear"),
    ]

    cat_map = {}
    for name, icon, color, desc in category_defs:
        c = db.query(ItemCategory).filter(ItemCategory.name == name).first()
        if not c:
            c = ItemCategory(name=name, icon=icon, color=color, description=desc)
            db.add(c)
            db.flush()
            p(f"  created category '{name}'")
        else:
            p(f"  skip '{name}' (exists)")
        cat_map[name] = c

    db.commit()

    # -----------------------------------------------------------------------
    # 5. LOCATIONS (Murphy Household)
    # -----------------------------------------------------------------------
    print("\n[5/14] Locations")

    location_defs = [
        ("Living Room",        "room",    "#8B5CF6"),
        ("Kitchen",            "room",    "#EF4444"),
        ("Master Bedroom",     "room",    "#EC4899"),
        ("Bedroom 2",          "room",    "#F472B6"),
        ("Bedroom 3",          "room",    "#FB7185"),
        ("Master Bathroom",    "room",    "#06B6D4"),
        ("Hallway Bathroom",   "room",    "#0EA5E9"),
        ("Garage",             "garage",  "#6B7280"),
        ("Basement",           "zone",    "#78716C"),
        ("Attic",              "zone",    "#A8A29E"),
        ("Home Office",        "room",    "#3B82F6"),
        ("Laundry Room",       "room",    "#F59E0B"),
        ("Dining Room",        "room",    "#F97316"),
        ("Backyard",           "outdoor", "#10B981"),
        ("Kitchen Pantry",     "closet",  "#84CC16"),
    ]

    loc_map = {}
    for name, loc_type, color in location_defs:
        loc = db.query(Location).filter(
            Location.household_id == murphy_hh.id,
            Location.name == name,
        ).first()
        if not loc:
            loc = Location(
                household_id=murphy_hh.id,
                name=name,
                type=loc_type,
                color=color,
                created_at=days_ago(54),
            )
            db.add(loc)
            db.flush()
            p(f"  created location '{name}'")
        else:
            p(f"  skip '{name}' (exists)")
        loc_map[name] = loc

    db.commit()

    # -----------------------------------------------------------------------
    # 6. INVENTORY ITEMS
    # -----------------------------------------------------------------------
    print("\n[6/14] Inventory Items")

    # Helper: (name, category, location, brand, model, condition, price, replacement, qty, purchase_date, notes)
    item_defs = [
        # Electronics
        ("Samsung 65\" QLED TV",           "Electronics",        "Living Room",    "Samsung",   "QN65Q80C",    "excellent", 1299.00, 1499.00, 1, days_ago(365*2+30), "4K QLED, smart TV"),
        ("Nest Learning Thermostat",        "Electronics",        "Living Room",    "Google",    "T3007ES",     "excellent",  249.00,  279.00, 1, days_ago(365*2),    "3rd gen, WiFi enabled"),
        ("Ring Video Doorbell",             "Electronics",        "Living Room",    "Ring",      "8VRASZ-0EN0", "excellent",  199.00,  199.00, 1, days_ago(365*3-30), "Pro 2, hardwired"),
        ("Sonos Sound System",              "Electronics",        "Living Room",    "Sonos",     "Era 300",     "excellent",  699.00,  749.00, 1, days_ago(365*2),    "Multi-room audio, 2 speakers"),
        ("MacBook Pro 14\"",               "Electronics",        "Home Office",    "Apple",     "MNW83LL/A",   "excellent", 1999.00, 2199.00, 1, days_ago(365*1-30), "M2 Pro, 16GB RAM, 512GB SSD"),
        ("iPad Pro 12.9\"",               "Electronics",        "Living Room",    "Apple",     "MNXR3LL/A",   "excellent",  999.00, 1099.00, 1, days_ago(365+60),   "M2, WiFi + Cellular"),
        ("Amazon Echo Show 10",            "Electronics",        "Kitchen",        "Amazon",    "B07VHZ41L8",  "good",       249.00,  269.00, 1, days_ago(365*2+90),"Alexa smart display"),
        ("Blink Outdoor Security Camera",  "Electronics",        "Backyard",       "Blink",     "BCB1C2E",     "excellent",   99.00,  109.00, 4, days_ago(365+45),   "4-camera system, wireless"),

        # Appliances
        ("LG French Door Refrigerator",    "Appliances",         "Kitchen",        "LG",        "LRMVS3006S",  "excellent", 1899.00, 2199.00, 1, days_ago(365*3+60), "26 cu ft, stainless steel"),
        ("Whirlpool Washer",               "Appliances",         "Laundry Room",   "Whirlpool", "WFW5000FW",   "good",       799.00,  949.00, 1, days_ago(365*4),    "Front load, 4.5 cu ft"),
        ("Whirlpool Dryer",                "Appliances",         "Laundry Room",   "Whirlpool", "WED5000DW",   "good",       749.00,  899.00, 1, days_ago(365*4),    "Electric, 7.4 cu ft"),
        ("Dyson V15 Vacuum",               "Appliances",         "Living Room",    "Dyson",     "V15 Detect",  "excellent",  699.00,  749.00, 1, days_ago(365*2),    "Cordless, HEPA filter"),
        ("HVAC System",                    "Appliances",         "Basement",       "Carrier",   "24ACC636A003","good",      4500.00, 5200.00, 1, days_ago(365*5+30), "3-ton central AC, installed 2019"),
        ("Water Heater",                   "Appliances",         "Basement",       "Bradford White","RE240S6",  "good",       800.00, 1200.00, 1, days_ago(365*6),    "40-gallon electric, 2018"),
        ("Dishwasher",                     "Appliances",         "Kitchen",        "Bosch",     "SHPM88Z75N",  "excellent",  999.00, 1099.00, 1, days_ago(365*2+45), "500 series, stainless"),
        ("Microwave Oven",                 "Appliances",         "Kitchen",        "Panasonic", "NN-SN966S",   "good",       179.00,  199.00, 1, days_ago(365*3),    "2.2 cu ft, inverter tech"),

        # Kitchen
        ("KitchenAid Stand Mixer",         "Kitchen",            "Kitchen",        "KitchenAid","KSM150PS",    "excellent",  449.00,  499.00, 1, days_ago(365*3+60), "5-quart, artisan series"),
        ("Cuisinart Coffee Maker",         "Kitchen",            "Kitchen",        "Cuisinart", "SS-15P1",     "excellent",  149.00,  169.00, 1, days_ago(365*1-60), "12-cup, programmable"),
        ("Instant Pot 8qt",               "Kitchen",            "Kitchen Pantry", "Instant Pot","Duo Plus",   "excellent",   99.00,  109.00, 1, days_ago(365*3-30), "7-in-1 multi-cooker"),
        ("Vitamix Blender",               "Kitchen",            "Kitchen",        "Vitamix",   "5200",        "excellent",  449.00,  499.00, 1, days_ago(365*2+15), "64-oz container, professional"),
        ("Air Fryer",                      "Kitchen",            "Kitchen Pantry", "Ninja",     "AF101",       "excellent",  109.00,  119.00, 1, days_ago(365+180),  "4-quart, 4-in-1"),

        # Furniture
        ("Sectional Sofa",                 "Furniture",          "Living Room",    "West Elm",  "Urban Sectional","excellent",2499.00,2799.00,1, days_ago(365*3-60), "6-piece, charcoal fabric"),
        ("Dining Table + Chairs",          "Furniture",          "Dining Room",    "Restoration Hardware","Dining Set","good",1299.00,1499.00,1,days_ago(365*4),"Solid oak, 6 chairs"),
        ("Bed Frame - King",               "Furniture",          "Master Bedroom", "Pottery Barn","Benchwright","excellent",899.00, 999.00, 1, days_ago(365*4),    "Platform frame, espresso finish"),
        ("Sleep Number Mattress",          "Furniture",          "Master Bedroom", "Sleep Number","360 i8",   "excellent", 2199.00, 2499.00,1, days_ago(365*4),    "King size, smart bed"),
        ("Office Desk",                    "Furniture",          "Home Office",    "IKEA",      "ALEX",        "good",       599.00,  649.00, 1, days_ago(365*3),    "L-shaped, white"),
        ("Ergonomic Office Chair",         "Furniture",          "Home Office",    "Herman Miller","Aeron",   "excellent", 1395.00, 1495.00, 1, days_ago(365*2+30),"Size B, graphite"),

        # Outdoor & Garden
        ("Honda Lawn Mower",               "Outdoor & Garden",   "Garage",         "Honda",     "HRX217VKA",   "good",       399.00,  499.00, 1, days_ago(365*3-30), "21-inch, 4-in-1, walk-behind"),
        ("Weber Genesis Gas Grill",        "Outdoor & Garden",   "Backyard",       "Weber",     "66015001",    "excellent",  799.00,  899.00, 1, days_ago(365*2),    "3-burner, natural gas"),
        ("Patio Furniture Set",            "Outdoor & Garden",   "Backyard",       "Hampton Bay","Wicker Set", "good",       799.00,  899.00, 1, days_ago(365*2+90), "7-piece, all-weather wicker"),
        ("Garden Hose & Reel",             "Outdoor & Garden",   "Backyard",       "Eley",      "1041",        "good",       149.00,  169.00, 1, days_ago(365+60),   "100-ft hose with reel cart"),

        # Tools
        ("DeWalt Drill Set",               "Tools",              "Garage",         "DeWalt",    "DCK240C2",    "excellent",  189.00,  219.00, 1, days_ago(365*3-30), "2-tool combo kit, 20V MAX"),
        ("Craftsman Tool Chest",           "Tools",              "Garage",         "Craftsman", "CMST82772",   "good",       349.00,  399.00, 1, days_ago(365*4),    "10-drawer, 52-inch"),
        ("Circular Saw",                   "Tools",              "Garage",         "Makita",    "5007MG",      "good",       199.00,  219.00, 1, days_ago(365*3),    "7-1/4 inch magnesium"),
        ("Air Compressor",                 "Tools",              "Garage",         "Porter-Cable","C2002",     "good",       149.00,  169.00, 1, days_ago(365*4),    "6-gallon, pancake"),

        # Office Equipment
        ("HP LaserJet Printer",            "Office Equipment",   "Home Office",    "HP",        "M255dw",      "good",       299.00,  329.00, 1, days_ago(365*2),    "Color laser, wireless duplex"),
        ("LG UltraWide Monitor",           "Office Equipment",   "Home Office",    "LG",        "34WN80C-B",   "excellent",  499.00,  549.00, 1, days_ago(365*2-30), "34-inch, USB-C, IPS"),

        # Sports & Recreation
        ("Peloton Bike",                   "Sports & Recreation","Basement",       "Peloton",   "OG Bike+",    "excellent", 1745.00, 1995.00, 1, days_ago(365*3+30), "With 22\" HD touchscreen"),
        ("Treadmill",                       "Sports & Recreation","Basement",       "NordicTrack","Commercial 1750","good", 1799.00, 1999.00, 1, days_ago(365*2),    "iFIT enabled, incline/decline"),

        # Emergency & Safety
        ("Smoke Detector Set",             "Emergency & Safety", "Hallway Bathroom","Kidde",    "10SCO",       "excellent",   89.00,   99.00, 6, days_ago(365*2),    "6-pack, CO/smoke combo"),
        ("Carbon Monoxide Detectors",      "Emergency & Safety", "Living Room",    "Nest",      "S3000BWES",   "excellent",   69.00,   79.00, 2, days_ago(365*2),    "Protect 2nd gen, 2-pack"),
        ("Fire Extinguisher",              "Emergency & Safety", "Kitchen",        "Kidde",     "21005779K",   "excellent",   45.00,   55.00, 3, days_ago(365*2),    "2.5 lb ABC, 3-pack"),
        ("First Aid Kit",                  "Emergency & Safety", "Kitchen",        "J&J","All-Purpose","good", 29.00,   39.00, 1, days_ago(365),      "250-piece family kit"),
    ]

    item_map = {}
    for row in item_defs:
        name, cat_name, loc_name, brand, model, cond, price, replacement, qty, pdate, notes = row
        existing = db.query(InventoryItem).filter(
            InventoryItem.household_id == murphy_hh.id,
            InventoryItem.name == name,
        ).first()
        if existing:
            p(f"  skip item '{name}' (exists)")
            item_map[name] = existing
            continue

        cat = cat_map.get(cat_name)
        loc = loc_map.get(loc_name)

        item = InventoryItem(
            household_id=murphy_hh.id,
            name=name,
            description=notes,
            category_id=cat.id if cat else None,
            location_id=loc.id if loc else None,
            brand=brand,
            model_number=model,
            condition=cond,
            purchase_price=price,
            replacement_value=replacement,
            quantity=qty,
            purchase_date=pdate,
            notes=notes,
            is_active=True,
            created_by=admin_user.id,
            updated_by=admin_user.id,
            created_at=days_ago(50),
            updated_at=days_ago(10),
        )
        db.add(item)
        db.flush()
        item_map[name] = item
        p(f"  created item '{name}'")

    db.commit()

    # -----------------------------------------------------------------------
    # 7. WARRANTIES
    # -----------------------------------------------------------------------
    print("\n[7/14] Warranties")

    warranty_defs = [
        # (item_name, warranty_name, provider, warranty_type, start_offset_days, end_offset_days, coverage, claim_phone, claim_web)
        (
            "Samsung 65\" QLED TV",
            "Samsung TV Limited Warranty",
            "Samsung Electronics",
            "manufacturer",
            -365*2-30, +14*30,          # starts 2y+30d ago, ends ~14 months out
            "Covers defects in materials and workmanship. Excludes physical damage.",
            "1-800-726-7864",
            "https://www.samsung.com/us/support/",
        ),
        (
            "LG French Door Refrigerator",
            "LG Refrigerator Warranty",
            "LG Electronics",
            "manufacturer",
            -365*3-60, +8*30,            # ends ~8 months out
            "1-year parts & labor; 5-year compressor warranty.",
            "1-800-243-0000",
            "https://www.lg.com/us/support",
        ),
        (
            "Whirlpool Washer",
            "Whirlpool Washer Warranty",
            "Whirlpool Corporation",
            "manufacturer",
            -365*4, +60,                 # ends ~2 months out — EXPIRING SOON
            "1-year limited parts & labor warranty.",
            "1-866-698-2538",
            "https://www.whirlpool.com/support/",
        ),
        (
            "Whirlpool Dryer",
            "Whirlpool Dryer Warranty",
            "Whirlpool Corporation",
            "manufacturer",
            -365*4, +90,
            "1-year limited parts & labor warranty.",
            "1-866-698-2538",
            "https://www.whirlpool.com/support/",
        ),
        (
            "Nest Learning Thermostat",
            "Google Nest Thermostat Warranty",
            "Google LLC",
            "manufacturer",
            -365*2, +18*30,              # ends ~18 months out
            "2-year limited warranty covering manufacturing defects.",
            "1-855-469-6378",
            "https://store.google.com/us/category/nest",
        ),
        (
            "Ring Video Doorbell",
            "Ring Doorbell Limited Warranty",
            "Amazon/Ring",
            "manufacturer",
            -365*3+30, +3*30,            # ends ~3 months out
            "1-year warranty against defects.",
            "1-800-656-1918",
            "https://support.ring.com/",
        ),
        (
            "HVAC System",
            "Carrier HVAC System Warranty",
            "Carrier HVAC Contractors NJ",
            "extended",
            -365*5-30, +5*30,            # ends ~5 months out
            "10-year parts warranty; 1-year labor from installation contractor.",
            "1-800-227-7437",
            "https://www.carrier.com/residential/en/us/support/",
        ),
        (
            "Peloton Bike",
            "Peloton Bike Warranty",
            "Peloton Interactive",
            "manufacturer",
            -365*3-30, +30,              # ends ~1 month out — CRITICAL
            "Frame: 5 years. Parts: 18 months. Labor: 12 months.",
            "1-866-679-9129",
            "https://support.onepeloton.com/",
        ),
        (
            "MacBook Pro 14\"",
            "AppleCare+ for MacBook Pro",
            "Apple Inc.",
            "extended",
            -365+30, +11*30,             # ends ~11 months out
            "3-year hardware coverage + 2 incidents of accidental damage.",
            "1-800-275-2273",
            "https://support.apple.com/",
        ),
        (
            "Sleep Number Mattress",
            "Sleep Number 25-Year Limited Warranty",
            "Sleep Number Corporation",
            "manufacturer",
            -365*4, +365*21,             # 25-year warranty, 21 years remaining
            "25-year warranty against manufacturing defects. Non-prorated for 2 years.",
            "1-888-411-2188",
            "https://www.sleepnumber.com/support",
        ),
        (
            "Weber Genesis Gas Grill",
            "Weber Genesis Grill Warranty",
            "Weber-Stephen Products",
            "manufacturer",
            -365*2, +365*8,              # 10-year warranty, 8 years remaining
            "10-year warranty on burners, 5 years on cooking grates.",
            "1-800-446-1071",
            "https://www.weber.com/US/en/support/",
        ),
        (
            "Dyson V15 Vacuum",
            "Dyson V15 Warranty",
            "Dyson Inc.",
            "manufacturer",
            -365*2, +365,                # ends 1 year out (2-year total)
            "2-year warranty on parts, labor and batteries.",
            "1-866-693-9766",
            "https://www.dyson.com/support",
        ),
        (
            "Dishwasher",
            "Bosch Dishwasher Warranty",
            "BSH Home Appliances",
            "manufacturer",
            -365*2-45, +12*30,           # ends ~12 months out
            "1-year full, 2-year motor & pump parts.",
            "1-800-944-2904",
            "https://www.bosch-home.com/us/support/",
        ),
        (
            "HP LaserJet Printer",
            "HP Printer Warranty",
            "HP Inc.",
            "manufacturer",
            -365*2, +6*30,               # ends ~6 months out
            "1-year next-business-day on-site warranty.",
            "1-800-474-6836",
            "https://support.hp.com/",
        ),
        (
            "LG UltraWide Monitor",
            "LG Monitor Warranty",
            "LG Electronics",
            "manufacturer",
            -365*2+30, +13*30,
            "3-year limited warranty for manufacturer defects.",
            "1-800-243-0000",
            "https://www.lg.com/us/support",
        ),
    ]

    warranty_map = {}
    for row in warranty_defs:
        item_name, w_name, provider, w_type, start_off, end_off, coverage, phone, web = row
        existing = db.query(Warranty).filter(
            Warranty.household_id == murphy_hh.id,
            Warranty.name == w_name,
        ).first()
        if existing:
            p(f"  skip warranty '{w_name}' (exists)")
            warranty_map[w_name] = existing
            continue

        item = item_map.get(item_name)
        w = Warranty(
            household_id=murphy_hh.id,
            item_id=item.id if item else None,
            name=w_name,
            provider=provider,
            warranty_type=w_type,
            start_date=days_from_now(start_off),
            end_date=days_from_now(end_off),
            coverage_details=coverage,
            claim_phone=phone,
            claim_website=web,
            is_active=True,
            created_by=admin_user.id,
            created_at=days_ago(50),
            updated_at=days_ago(5),
        )
        db.add(w)
        db.flush()
        warranty_map[w_name] = w
        p(f"  created warranty '{w_name}'")

    db.commit()

    # -----------------------------------------------------------------------
    # 8. MAINTENANCE PLANS
    # -----------------------------------------------------------------------
    print("\n[8/14] Maintenance Plans")

    maintenance_defs = [
        # (name, desc, category, interval_days, linked_item_name, location_name,
        #  next_due_offset, last_completed_offset, estimated_duration_mins, estimated_cost, notes)
        (
            "HVAC Filter Replacement",
            "Replace HVAC air filter to maintain air quality and system efficiency.",
            "HVAC",
            90,
            "HVAC System", "Basement",
            -5,    # OVERDUE by 5 days
            -95,
            30, 25.00,
            "Use MERV 11 filters. Check filter monthly, replace every 90 days.",
        ),
        (
            "Smoke Detector Battery Check",
            "Test and replace batteries in all smoke detectors.",
            "Safety",
            365,
            "Smoke Detector Set", "Hallway Bathroom",
            +30,
            -335,
            45, 15.00,
            "Test by pressing test button. Replace 9V batteries annually.",
        ),
        (
            "Car Oil Change",
            "Engine oil and filter change for family vehicle.",
            "Vehicle",
            90,
            None, None,
            +45,
            -45,
            60, 65.00,
            "Use 5W-30 synthetic. Check tire pressure and fluid levels.",
        ),
        (
            "Gutter Cleaning",
            "Clear leaves and debris from roof gutters and downspouts.",
            "Exterior",
            180,
            None, None,
            +14,
            -166,
            120, 150.00,
            "Spring and fall cleanings. Check for damage while cleaning.",
        ),
        (
            "Water Heater Flush",
            "Flush sediment from water heater to extend lifespan.",
            "Plumbing",
            365,
            "Water Heater", "Basement",
            +60,
            -305,
            60, 0.00,
            "Attach hose to drain valve, flush until water runs clear.",
        ),
        (
            "Pest Control Service",
            "Quarterly professional pest control treatment.",
            "Pest Control",
            90,
            None, None,
            +7,
            -83,
            60, 120.00,
            "Orkin quarterly service. Keep pets and children away for 2 hours.",
        ),
        (
            "Deep Clean Refrigerator",
            "Deep clean refrigerator coils, shelves and seal.",
            "Appliances",
            90,
            "LG French Door Refrigerator", "Kitchen",
            +20,
            -70,
            90, 0.00,
            "Vacuum condenser coils. Clean gasket with warm soapy water.",
        ),
        (
            "Dryer Vent Cleaning",
            "Clean dryer exhaust vent to prevent fire hazard.",
            "Appliances",
            180,
            "Whirlpool Dryer", "Laundry Room",
            +90,
            -90,
            60, 100.00,
            "Critical fire prevention. Use professional vent cleaning kit.",
        ),
        (
            "Lawn Fertilization",
            "Apply seasonal fertilizer and weed control to lawn.",
            "Garden",
            60,
            None, "Backyard",
            +30,
            -30,
            60, 85.00,
            "Use slow-release fertilizer. Water in after application.",
        ),
        (
            "Fire Extinguisher Inspection",
            "Inspect and verify fire extinguisher pressure and condition.",
            "Safety",
            365,
            "Fire Extinguisher", "Kitchen",
            +200,
            -165,
            15, 0.00,
            "Check pressure gauge is in green zone. Inspect for damage.",
        ),
        (
            "Water Filter Replacement",
            "Replace whole-house and under-sink water filters.",
            "Plumbing",
            180,
            None, "Kitchen",
            +3,             # URGENT — 3 days out
            -177,
            30, 45.00,
            "Replace refrigerator filter and under-sink filter simultaneously.",
        ),
        (
            "AC Tune-Up",
            "Annual professional air conditioning system tune-up.",
            "HVAC",
            365,
            "HVAC System", "Basement",
            +120,
            -245,
            120, 150.00,
            "Schedule before summer. Check refrigerant, clean coils, test thermostat.",
        ),
    ]

    plan_map = {}
    for row in maintenance_defs:
        (name, desc, cat, interval, linked_name, loc_name,
         next_due_off, last_comp_off, duration, cost, notes) = row

        existing = db.query(MaintenancePlan).filter(
            MaintenancePlan.household_id == murphy_hh.id,
            MaintenancePlan.name == name,
        ).first()
        if existing:
            p(f"  skip plan '{name}' (exists)")
            plan_map[name] = existing
            continue

        linked_item = item_map.get(linked_name) if linked_name else None
        loc = loc_map.get(loc_name) if loc_name else None

        plan = MaintenancePlan(
            household_id=murphy_hh.id,
            name=name,
            description=desc,
            category=cat,
            interval_days=interval,
            linked_item_id=linked_item.id if linked_item else None,
            location_id=loc.id if loc else None,
            assigned_to=cormac.id,
            next_due_date=days_from_now(next_due_off),
            last_completed_date=days_from_now(last_comp_off),
            estimated_duration_mins=duration,
            estimated_cost=cost,
            notes=notes,
            is_active=True,
            created_by=admin_user.id,
            created_at=days_ago(50),
            updated_at=days_ago(10),
        )
        db.add(plan)
        db.flush()
        plan_map[name] = plan
        p(f"  created plan '{name}'")

    db.commit()

    # -----------------------------------------------------------------------
    # 9. MAINTENANCE OCCURRENCES (recent history)
    # -----------------------------------------------------------------------
    print("\n[9/14] Maintenance Occurrences")

    occurrence_defs = [
        # (plan_name, due_offset, status, completed_offset, cost, notes)
        ("HVAC Filter Replacement",         -95,  "completed", -92,  25.00, "Replaced with MERV 11 filter. Good airflow."),
        ("HVAC Filter Replacement",         -185, "completed", -183, 25.00, "Replaced filter. Found some dust buildup."),
        ("Smoke Detector Battery Check",    -335, "completed", -334, 15.00, "All 6 detectors tested and batteries replaced."),
        ("Car Oil Change",                  -45,  "completed", -43,  65.00, "Oil + filter changed. Topped off fluids."),
        ("Car Oil Change",                  -135, "completed", -133, 65.00, "Synthetic 5W-30. Rotated tires."),
        ("Gutter Cleaning",                 -166, "completed", -160, 150.00,"Spring gutter cleaning. Found minor crack in one section."),
        ("Water Heater Flush",              -305, "completed", -300, 0.00,  "Flushed tank. Sediment was moderate."),
        ("Pest Control Service",            -83,  "completed", -83,  120.00,"Orkin service completed. No active infestations."),
        ("Deep Clean Refrigerator",         -70,  "completed", -68,  0.00,  "Vacuumed coils, cleaned all shelves."),
        ("Dryer Vent Cleaning",             -90,  "completed", -88,  100.00,"Professional cleaning. Removed significant lint buildup."),
        ("Lawn Fertilization",              -30,  "completed", -29,  85.00, "Spring fertilizer applied. Weed control treatment."),
        ("Fire Extinguisher Inspection",    -165, "completed", -165, 0.00,  "All 3 extinguishers in green. No issues."),
        ("AC Tune-Up",                      -245, "completed", -243, 150.00,"Annual tune-up. Refrigerant levels good."),
        # HVAC filter is now overdue — current occurrence is overdue
        ("HVAC Filter Replacement",         -5,   "overdue",   None, None,  None),
        # Water filter is almost due
        ("Water Filter Replacement",        -177, "completed", -175, 45.00, "Replaced refrigerator and under-sink filters."),
    ]

    for plan_name, due_off, status, comp_off, cost, notes in occurrence_defs:
        plan = plan_map.get(plan_name)
        if not plan:
            p(f"  skip occurrence for '{plan_name}' (plan not found)")
            continue
        due_dt = days_from_now(due_off)
        existing = db.query(MaintenanceOccurrence).filter(
            MaintenanceOccurrence.plan_id == plan.id,
            MaintenanceOccurrence.due_date == due_dt,
        ).first()
        if existing:
            p(f"  skip occurrence for '{plan_name}' on {due_dt.date()} (exists)")
            continue
        occ = MaintenanceOccurrence(
            plan_id=plan.id,
            due_date=due_dt,
            status=status,
            completed_by=cormac.id if comp_off is not None else None,
            completed_at=days_from_now(comp_off) if comp_off is not None else None,
            notes=notes,
            cost=cost,
            created_at=days_ago(50),
        )
        db.add(occ)
        p(f"  created occurrence for '{plan_name}' status={status}")

    db.commit()

    # -----------------------------------------------------------------------
    # 10. TASKS
    # -----------------------------------------------------------------------
    print("\n[10/14] Tasks")

    task_defs = [
        # (title, desc, assignee, due_offset, priority, status, linked_item_name, completed_offset)
        (
            "Schedule HVAC annual service",
            "Call Carrier dealer to schedule pre-season tune-up. Ask about filter subscription.",
            cormac.id, +7, "high", "pending", "HVAC System", None,
        ),
        (
            "Replace kitchen faucet",
            "Faucet has slow drip. Replace with Moen Arbor or similar. Estimated 2 hours.",
            cormac.id, +14, "medium", "pending", None, None,
        ),
        (
            "Organize garage",
            "Declutter and reorganize garage shelving. Donate unused tools and sports equipment.",
            cormac.id, +30, "low", "pending", None, None,
        ),
        (
            "Order replacement water filter",
            "Order Whirlpool EDR3RXD1 refrigerator filter and Culligan under-sink filter. Amazon or Home Depot.",
            admin_user.id, +2, "urgent", "in_progress", "LG French Door Refrigerator", None,
        ),
        (
            "Call insurance about roof",
            "Contact State Farm to review roof coverage after recent hail storm. Get inspection scheduled.",
            admin_user.id, +5, "high", "pending", None, None,
        ),
        (
            "Clean gutters",
            "Spring gutter cleaning before rainy season. Check downspouts and flashing.",
            cormac.id, +10, "medium", "pending", None, None,
        ),
        (
            "Replace porch light bulbs",
            "Front porch: 3 bulbs burned out. Use LED A19 60W equivalent daylight bulbs.",
            cormac.id, -5, "low", "completed", None, -4,
        ),
        (
            "Test smoke detectors",
            "Press test button on each unit. Replace any that don't sound. Check CO detectors too.",
            aoife.id, +3, "high", "pending", "Smoke Detector Set", None,
        ),
        (
            "Winterize sprinkler system",
            "Call irrigation company to blow out sprinkler lines before first freeze.",
            cormac.id, +20, "medium", "pending", None, None,
        ),
        (
            "Touch up paint in hallway",
            "Scuffs near kids' bedrooms. Use Sherman Williams Accessible Beige SW 7036.",
            aoife.id, +45, "low", "pending", None, None,
        ),
        (
            "Patch crack in basement wall",
            "Hairline crack in northwest corner. Use hydraulic cement. Monitor for water intrusion.",
            cormac.id, +21, "high", "in_progress", None, None,
        ),
        (
            "Service lawnmower before spring",
            "Change oil, replace spark plug, sharpen blade, replace air filter.",
            cormac.id, +12, "medium", "pending", "Honda Lawn Mower", None,
        ),
        (
            "Deep clean oven",
            "Run self-clean cycle or use Easy-Off cleaner. Clean racks separately.",
            aoife.id, +8, "low", "pending", None, None,
        ),
        (
            "Renew homeowners insurance",
            "Policy renews next month. Compare quotes from State Farm, Allstate, and USAA.",
            admin_user.id, +25, "high", "pending", None, None,
        ),
        (
            "Install new bathroom cabinet",
            "Replace vanity cabinet in hallway bathroom. Already have cabinet from IKEA.",
            cormac.id, +35, "medium", "pending", None, None,
        ),
        (
            "Clean dryer lint trap and vent",
            "Deep clean lint trap housing with vacuum. Schedule professional vent cleaning.",
            aoife.id, +4, "high", "pending", "Whirlpool Dryer", None,
        ),
        (
            "Buy new patio umbrella",
            "Old umbrella fabric torn. Get 9-ft cantilever umbrella with base.",
            admin_user.id, +15, "low", "pending", None, None,
        ),
        (
            "Re-caulk master shower",
            "Mold visible on caulk line in master shower. Remove old caulk and replace.",
            cormac.id, +18, "medium", "pending", None, None,
        ),
        (
            "Check sump pump",
            "Test sump pump operation before spring rains. Pour water in pit to trigger float.",
            cormac.id, +6, "high", "pending", None, None,
        ),
        (
            "Update home inventory photos",
            "Take photos of all major items for insurance purposes. Store in cloud backup.",
            admin_user.id, +40, "medium", "pending", None, None,
        ),
    ]

    for row in task_defs:
        title, desc, assignee_id, due_off, priority, status, linked_name, comp_off = row
        existing = db.query(Task).filter(
            Task.household_id == murphy_hh.id,
            Task.title == title,
        ).first()
        if existing:
            p(f"  skip task '{title}' (exists)")
            continue

        linked_item = item_map.get(linked_name) if linked_name else None
        task = Task(
            household_id=murphy_hh.id,
            title=title,
            description=desc,
            assigned_to=assignee_id,
            due_date=days_from_now(due_off),
            priority=priority,
            status=status,
            linked_item_id=linked_item.id if linked_item else None,
            completed_at=days_from_now(comp_off) if comp_off is not None else None,
            completed_by=cormac.id if comp_off is not None else None,
            created_by=admin_user.id,
            created_at=days_ago(30),
            updated_at=days_ago(2),
        )
        db.add(task)
        p(f"  created task '{title}'")

    db.commit()

    # -----------------------------------------------------------------------
    # 11. SUBSCRIPTIONS
    # -----------------------------------------------------------------------
    print("\n[11/14] Subscriptions")

    sub_defs = [
        # (name, vendor, plan, category, billing_freq, amount, renewal_offset, website, notes)
        ("Netflix",              "Netflix Inc.",           "Standard with Ads", "Streaming",   "monthly",  22.99, +15, "https://netflix.com",    "4K, 2 screens"),
        ("Hulu",                 "Hulu LLC",               "No Ads",            "Streaming",   "monthly",  17.99, +22, "https://hulu.com",       "Live TV add-on available"),
        ("Spotify Family",       "Spotify AB",             "Family Premium",    "Music",       "monthly",  16.99, +8,  "https://spotify.com",    "6 accounts"),
        ("Amazon Prime",         "Amazon.com Inc.",        "Prime",             "Retail",      "monthly",  14.99, +3,  "https://amazon.com",     "Includes video, music, and delivery"),
        ("Disney+",              "The Walt Disney Co.",    "Standard",          "Streaming",   "monthly",  13.99, +18, "https://disneyplus.com", "4K + Dolby Vision"),
        ("HBO Max",              "Warner Bros. Discovery", "Ad-Free",           "Streaming",   "monthly",  15.99, +26, "https://max.com",        "Includes HBO, Max Originals"),
        ("Xfinity Internet",     "Comcast Corporation",    "Gigabit",           "Internet",    "monthly",  79.99, +1,  "https://xfinity.com",    "1 Gbps download, modem included"),
        ("Xfinity Cable",        "Comcast Corporation",    "Popular TV",        "Cable",       "monthly",  89.99, +1,  "https://xfinity.com",    "200+ channels"),
        ("ADT Security",         "ADT Inc.",               "ADT+ Smart Security","Security",  "monthly",  44.99, +5,  "https://adt.com",        "24/7 monitoring, 3 cameras"),
        ("Ring Protect Plan",    "Amazon/Ring",            "Plus",              "Security",    "monthly",  10.00, +12, "https://ring.com",       "All cameras + doorbell, video history"),
        ("Microsoft 365",        "Microsoft Corporation",  "Family",            "Software",    "monthly",   9.99, +20, "https://microsoft.com",  "6 users, 1TB OneDrive each"),
        ("iCloud 200GB",         "Apple Inc.",             "200GB",             "Storage",     "monthly",   2.99, +7,  "https://icloud.com",     "Shared family storage"),
        ("NY Times Digital",     "The New York Times Co.", "All Access",        "News",        "monthly",  17.00, +14, "https://nytimes.com",    "Includes Games and Cooking"),
        ("Peloton Membership",   "Peloton Interactive",    "All-Access",        "Fitness",     "monthly",  44.00, +9,  "https://onepeloton.com", "Unlimited users, all content"),
        ("Lawn Care Service",    "TruGreen",               "Annual Plan",       "Maintenance", "monthly", 149.00, +30, "https://trugreen.com",   "Fertilization, weed control, aeration"),
    ]

    for row in sub_defs:
        name, vendor, plan, cat, freq, amount, renewal_off, website, notes = row
        existing = db.query(Subscription).filter(
            Subscription.household_id == murphy_hh.id,
            Subscription.name == name,
        ).first()
        if existing:
            p(f"  skip subscription '{name}' (exists)")
            continue
        sub = Subscription(
            household_id=murphy_hh.id,
            name=name,
            vendor_name=vendor,
            plan_name=plan,
            category=cat,
            billing_frequency=freq,
            amount=amount,
            currency="USD",
            renewal_date=days_from_now(renewal_off),
            status="active",
            owner_id=admin_user.id,
            website=website,
            notes=notes,
            created_by=admin_user.id,
            created_at=days_ago(45),
            updated_at=days_ago(5),
        )
        db.add(sub)
        p(f"  created subscription '{name}'")

    db.commit()

    # -----------------------------------------------------------------------
    # 12. DOCUMENTS
    # -----------------------------------------------------------------------
    print("\n[12/14] Documents")

    doc_defs = [
        # (name, desc, category, tags, linked_item_name, notes)
        ("Home Purchase Agreement",         "Original purchase agreement for 14 Hawthorn Lane.",           "legal",     ["home", "purchase", "legal"],         None,                           None),
        ("Homeowners Insurance Policy",     "State Farm homeowners insurance policy 2024-2025.",           "insurance", ["insurance", "home", "2024"],          None,                           "Policy #: SF-2024-NJ-887234"),
        ("HVAC User Manual",               "Carrier central AC/heating system installation and user guide.","manual",   ["hvac", "carrier", "manual"],          "HVAC System",                  None),
        ("LG Refrigerator Manual",         "LG LRMVS3006S French Door refrigerator user manual.",         "manual",    ["lg", "refrigerator", "manual"],       "LG French Door Refrigerator",  None),
        ("Property Tax Statement 2023",    "Westfield, NJ property tax statement for tax year 2023.",     "financial", ["taxes", "property", "2023"],          None,                           "Annual property tax: $14,250"),
        ("Samsung TV Warranty Card",       "Samsung QN65Q80C warranty registration and terms.",           "warranty",  ["samsung", "tv", "warranty"],          "Samsung 65\" QLED TV",         None),
        ("Washer/Dryer Purchase Receipt",  "Original receipt from Home Depot for Whirlpool washer & dryer.","receipt", ["whirlpool", "receipt", "2020"],       "Whirlpool Washer",             "Home Depot order #HD-2020-44872"),
        ("Emergency Contacts List",        "Family emergency contacts, doctors, neighbors, utility numbers.","emergency",["emergency", "contacts", "family"],  None,                           None),
        ("HOA Agreement",                  "Westfield HOA bylaws, rules and regulations.",                "legal",     ["hoa", "legal", "rules"],              None,                           "Dues: $150/quarter"),
        ("Peloton Purchase Receipt",       "Original Peloton Bike+ purchase receipt.",                    "receipt",   ["peloton", "receipt", "fitness"],      "Peloton Bike",                 None),
        ("Ring Setup Guide",               "Ring Video Doorbell Pro 2 installation and setup guide.",     "manual",    ["ring", "doorbell", "manual"],         "Ring Video Doorbell",          None),
        ("Fire Escape Plan",               "Family fire escape plan with meeting point at mailbox.",      "emergency", ["fire", "escape", "safety"],           None,                           "Review annually with family"),
        ("Pest Control Contract",          "Orkin quarterly pest control service agreement.",             "service",   ["pest", "orkin", "contract"],          None,                           "Quarterly service, auto-renewing"),
        ("Water Heater Installation Record","Bradford White water heater installation record and spec sheet.","service",["water-heater", "installation"],      "Water Heater",                 None),
        ("MacBook AppleCare+ Certificate", "AppleCare+ certificate for MacBook Pro 14\" M2 Pro.",         "warranty",  ["apple", "macbook", "warranty"],       "MacBook Pro 14\"",             "AppleCare+ #AP-2023-NW-887432"),
        ("Mortgage Statement Q1 2024",     "Quarterly mortgage statement from Wells Fargo.",              "financial", ["mortgage", "financial", "2024"],      None,                           "Account #: WF-9087234"),
        ("Pool Inspection Report",         "Annual pool inspection report and chemical recommendations.", "service",   ["pool", "inspection"],                 None,                           None),
        ("Dishwasher Manual",              "Bosch 500 Series dishwasher installation and user guide.",    "manual",    ["bosch", "dishwasher", "manual"],      "Dishwasher",                   None),
        ("KitchenAid Warranty",            "KitchenAid stand mixer 1-year warranty certificate.",        "warranty",  ["kitchenaid", "mixer", "warranty"],    "KitchenAid Stand Mixer",       None),
        ("Home Inspection Report",         "Pre-purchase home inspection report from licensed inspector.","legal",    ["inspection", "purchase", "report"],   None,                           "Inspector: Tom Bradley, NJ Lic #HIL-44827"),
    ]

    for row in doc_defs:
        name, desc, cat, tags, linked_name, notes = row
        existing = db.query(Document).filter(
            Document.household_id == murphy_hh.id,
            Document.name == name,
        ).first()
        if existing:
            p(f"  skip document '{name}' (exists)")
            continue

        linked_item = item_map.get(linked_name) if linked_name else None
        doc = Document(
            household_id=murphy_hh.id,
            name=name,
            description=desc,
            category=cat,
            tags=tags,
            linked_item_id=linked_item.id if linked_item else None,
            file_url=None,
            file_name=None,
            file_type="pdf",
            file_size_bytes=None,
            is_active=True,
            created_by=admin_user.id,
            created_at=days_ago(45),
            updated_at=days_ago(5),
        )
        db.add(doc)
        p(f"  created document '{name}'")

    db.commit()

    # -----------------------------------------------------------------------
    # 13. NOTIFICATIONS
    # -----------------------------------------------------------------------
    print("\n[13/14] Notifications")

    notif_defs = [
        # (title, body, notif_type, severity, entity_type, is_read, created_offset, user_id)
        (
            "HVAC Filter Overdue!",
            "Your HVAC Filter Replacement is 5 days overdue. Replace immediately to protect air quality and system efficiency.",
            "maintenance_overdue", "critical", "maintenance_plan", False, -3, admin_user.id,
        ),
        (
            "Peloton Warranty Expiring Soon",
            "Your Peloton Bike warranty expires in approximately 30 days (around {exp}). Consider purchasing an extended warranty.".format(
                exp=days_from_now(30).strftime("%B %d, %Y")),
            "warranty_expiring", "critical", "warranty", False, -2, admin_user.id,
        ),
        (
            "Water Filter Replacement Due in 3 Days",
            "Your water filter replacement is due on {d}. Order filters now to avoid tap water quality issues.".format(
                d=days_from_now(3).strftime("%B %d")),
            "maintenance_due", "warning", "maintenance_plan", False, -1, admin_user.id,
        ),
        (
            "Whirlpool Washer Warranty Expiring",
            "Your Whirlpool Washer warranty expires in approximately 60 days. Review coverage and consider an extended plan.",
            "warranty_expiring", "warning", "warranty", False, -2, aoife.id,
        ),
        (
            "Ring Doorbell Warranty Expires in 90 Days",
            "Your Ring Video Doorbell warranty expires in approximately 3 months. Download a copy of your purchase receipt.",
            "warranty_expiring", "warning", "warranty", False, -1, admin_user.id,
        ),
        (
            "Netflix Subscription Renews in 15 Days",
            "Your Netflix subscription ($22.99/mo) will automatically renew on {d}.".format(
                d=days_from_now(15).strftime("%B %d")),
            "subscription_renewal", "warning", "subscription", True, -5, admin_user.id,
        ),
        (
            "Amazon Prime Renews in 3 Days",
            "Amazon Prime ($14.99/mo) renews on {d}. Review your subscription if needed.".format(
                d=days_from_now(3).strftime("%B %d")),
            "subscription_renewal", "warning", "subscription", False, -1, admin_user.id,
        ),
        (
            "Pest Control Service Due in 7 Days",
            "Your quarterly Orkin pest control service is scheduled in 7 days. Ensure pets are secured indoors.",
            "maintenance_due", "warning", "maintenance_plan", False, -2, aoife.id,
        ),
        (
            "Gutter Cleaning Due in 14 Days",
            "Your semi-annual gutter cleaning is due in 14 days. Schedule a service or plan for DIY.",
            "maintenance_due", "info", "maintenance_plan", True, -3, cormac.id,
        ),
        (
            "Task Completed: Replace Porch Light Bulbs",
            "Cormac Murphy marked 'Replace porch light bulbs' as completed.",
            "task_completed", "info", "task", True, -4, aoife.id,
        ),
        (
            "Task Completed: AC Tune-Up",
            "The annual AC Tune-Up maintenance was completed successfully. Next due in approximately 12 months.",
            "maintenance_completed", "info", "maintenance_plan", True, -7, admin_user.id,
        ),
        (
            "New Member Joined: Cormac Murphy",
            "Cormac Murphy has joined The Murphy Household as a member.",
            "member_joined", "info", "membership", True, -54, admin_user.id,
        ),
        (
            "High Priority Task Due Tomorrow",
            "'Order replacement water filter' is due tomorrow (urgent priority). Please action this today.",
            "task_due_soon", "critical", "task", False, -1, admin_user.id,
        ),
        (
            "HVAC Warranty Expires in 5 Months",
            "Your Carrier HVAC System warranty expires in approximately 5 months. Schedule any covered repairs soon.",
            "warranty_expiring", "warning", "warranty", False, -1, admin_user.id,
        ),
        (
            "Smoke Detector Battery Check Due in 30 Days",
            "Annual smoke detector battery check is due in 30 days. Purchase 9V batteries in advance.",
            "maintenance_due", "info", "maintenance_plan", True, -5, aoife.id,
        ),
        (
            "Deep Clean Refrigerator Due in 20 Days",
            "Your quarterly refrigerator deep clean is coming up in 20 days.",
            "maintenance_due", "info", "maintenance_plan", True, -3, aoife.id,
        ),
        (
            "LG Refrigerator Warranty Expires in 8 Months",
            "Your LG French Door Refrigerator warranty expires in approximately 8 months. Check for any issues now.",
            "warranty_expiring", "info", "warranty", True, -10, admin_user.id,
        ),
        (
            "Document Added: Home Inspection Report",
            "Admin Demo added a new document: 'Home Inspection Report' to the Legal category.",
            "document_added", "info", "document", True, -45, aoife.id,
        ),
        (
            "Subscription Added: Peloton Membership",
            "Peloton Membership ($44.00/mo) has been added to your household subscriptions.",
            "subscription_added", "info", "subscription", True, -14, aoife.id,
        ),
        (
            "Inventory Item Added: MacBook Pro 14\"",
            "Admin Demo added 'MacBook Pro 14\"' to the Home Office inventory.",
            "item_added", "info", "inventory_item", True, -3, aoife.id,
        ),
        (
            "Car Oil Change Due in 45 Days",
            "Your quarterly car oil change is due in approximately 45 days. Plan to schedule soon.",
            "maintenance_due", "info", "maintenance_plan", True, -7, cormac.id,
        ),
        (
            "Lawn Fertilization Due in 30 Days",
            "Spring lawn fertilization is due in 30 days. Contact TruGreen to confirm schedule.",
            "maintenance_due", "info", "maintenance_plan", True, -4, cormac.id,
        ),
        (
            "Task Assigned: Check Sump Pump",
            "Aoife Murphy assigned you the task 'Check sump pump' — due in 6 days.",
            "task_assigned", "info", "task", False, -1, cormac.id,
        ),
        (
            "Weekly Summary: 3 Tasks Overdue",
            "Weekly household summary: 3 items require attention — 1 overdue maintenance, 1 urgent task due tomorrow, 1 warranty expiring within 30 days.",
            "weekly_summary", "warning", "household", False, -2, admin_user.id,
        ),
        (
            "Xfinity Internet Renews Tomorrow",
            "Your Xfinity Internet subscription ($79.99/mo) renews tomorrow.",
            "subscription_renewal", "info", "subscription", True, -29, admin_user.id,
        ),
    ]

    for row in notif_defs:
        title, body, notif_type, severity, entity_type, is_read, created_off, user_id = row
        existing = db.query(Notification).filter(
            Notification.household_id == murphy_hh.id,
            Notification.title == title,
            Notification.user_id == user_id,
        ).first()
        if existing:
            p(f"  skip notification '{title[:50]}' (exists)")
            continue
        notif = Notification(
            household_id=murphy_hh.id,
            user_id=user_id,
            title=title,
            body=body,
            notification_type=notif_type,
            severity=severity,
            related_entity_type=entity_type,
            is_read=is_read,
            created_at=days_ago(-created_off),  # created_off is negative (days ago), flip sign
        )
        db.add(notif)
        p(f"  created notification '{title[:60]}'")

    db.commit()

    # -----------------------------------------------------------------------
    # 14. AUDIT EVENTS
    # -----------------------------------------------------------------------
    print("\n[14/14] Audit Events")

    audit_defs = [
        # (entity_type, action, description, user_id, created_offset_days)
        ("inventory_item",   "created",   "Added inventory item: MacBook Pro 14\"",          admin_user.id, -3),
        ("inventory_item",   "created",   "Added inventory item: LG UltraWide Monitor",       admin_user.id, -5),
        ("warranty",         "updated",   "Updated warranty: Samsung TV — extended end date", admin_user.id, -5),
        ("warranty",         "created",   "Added warranty: AppleCare+ for MacBook Pro",       admin_user.id, -3),
        ("maintenance_plan", "completed", "Completed maintenance: AC Tune-Up",                cormac.id,    -7),
        ("maintenance_plan", "completed", "Completed maintenance: Pest Control Service",       cormac.id,    -83),
        ("maintenance_plan", "completed", "Completed maintenance: Dryer Vent Cleaning",        cormac.id,    -90),
        ("maintenance_plan", "completed", "Completed maintenance: Deep Clean Refrigerator",    aoife.id,      -70),
        ("subscription",     "created",   "Added subscription: Peloton Membership ($44/mo)",  admin_user.id, -14),
        ("subscription",     "created",   "Added subscription: Lawn Care Service ($149/mo)",  admin_user.id, -20),
        ("task",             "completed", "Completed task: Replace porch light bulbs",         cormac.id,    -4),
        ("task",             "created",   "Created task: Order replacement water filter",      admin_user.id, -3),
        ("task",             "created",   "Created task: Check sump pump",                     aoife.id,      -2),
        ("task",             "updated",   "Updated task status to in_progress: Order replacement water filter", admin_user.id, -1),
        ("membership",       "created",   "Invited member: Cormac Murphy (member role)",     admin_user.id, -54),
        ("membership",       "created",   "Invited member: Aoife Murphy (admin role)",        admin_user.id, -54),
        ("membership",       "created",   "Invited member: Saoirse Murphy (viewer role)",        aoife.id,      -50),
        ("household",        "updated",   "Updated household timezone to America/New_York",    admin_user.id, -50),
        ("document",         "created",   "Added document: Home Inspection Report",            admin_user.id, -45),
        ("document",         "created",   "Added document: Homeowners Insurance Policy",       admin_user.id, -44),
        ("document",         "created",   "Added document: Fire Escape Plan",                  aoife.id,      -40),
        ("inventory_item",   "created",   "Added inventory item: Peloton Bike",               admin_user.id, -30),
        ("inventory_item",   "created",   "Added inventory item: Weber Genesis Gas Grill",    cormac.id,    -28),
        ("inventory_item",   "updated",   "Updated condition for HVAC System to 'good'",       admin_user.id, -20),
        ("maintenance_plan", "created",   "Created maintenance plan: HVAC Filter Replacement", admin_user.id, -50),
        ("maintenance_plan", "created",   "Created maintenance plan: Water Filter Replacement",admin_user.id, -50),
        ("warranty",         "created",   "Added warranty: Peloton Bike Warranty",             admin_user.id, -30),
        ("warranty",         "created",   "Added warranty: Carrier HVAC System Warranty",      admin_user.id, -48),
        ("task",             "created",   "Created task: Schedule HVAC annual service",         admin_user.id, -10),
        ("task",             "created",   "Created task: Call insurance about roof",            admin_user.id, -8),
    ]

    for entity_type, action, description, user_id, created_off in audit_defs:
        existing = db.query(AuditEvent).filter(
            AuditEvent.household_id == murphy_hh.id,
            AuditEvent.description == description,
        ).first()
        if existing:
            p(f"  skip audit event '{description[:50]}' (exists)")
            continue
        evt = AuditEvent(
            household_id=murphy_hh.id,
            user_id=user_id,
            entity_type=entity_type,
            action=action,
            description=description,
            created_at=days_ago(-created_off),  # created_off is negative
        )
        db.add(evt)
        p(f"  created audit event '{description[:60]}'")

    db.commit()

    print("\n" + "="*60)
    print("Seed complete!")
    print(f"  Household:    {murphy_hh.name} (id={murphy_hh.id})")
    print(f"  Demo login:   admin@household.demo / demo1234")
    print(f"  Also try:     aoife@murphy.home / demo1234")
    print(f"  Also try:     cormac@murphy.home / demo1234")
    print("="*60 + "\n")


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------
def main():
    database_url = os.environ.get(
        "DATABASE_URL",
        "postgresql://hhos:hhos_pass@localhost:5432/household_os",
    )
    print(f"Connecting to: {database_url}")

    engine = create_engine(database_url, pool_pre_ping=True)

    # Create tables if they don't exist (imports all models via app.models)
    print("Ensuring tables exist...")
    from app.models import (  # noqa — side-effect: register all models with Base
        User, Household, Membership, Location, ItemCategory, InventoryItem,
        Receipt, ReceiptItem, Document, Warranty, MaintenancePlan,
        MaintenanceOccurrence, Task, Subscription, Notification, AuditEvent,
    )
    Base.metadata.create_all(bind=engine)
    print("Tables ready.")

    Session = sessionmaker(bind=engine, autocommit=False, autoflush=False)
    db = Session()
    try:
        seed(db)
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()
