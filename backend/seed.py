import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).parent / "onit.db"


def get_connection():
    conn = sqlite3.connect(DB_PATH, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    return conn


def init_db(force_reseed: bool = False):
    if force_reseed and DB_PATH.exists():
        DB_PATH.unlink()

    conn = get_connection()
    cur = conn.cursor()

    cur.executescript(
        """
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            phone TEXT NOT NULL,
            role TEXT NOT NULL CHECK(role IN ('customer', 'client', 'oem', 'provider', 'admin')),
            company_name TEXT,
            address TEXT,
            pincode TEXT,
            skills TEXT,
            rating REAL DEFAULT 4.8,
            availability TEXT DEFAULT 'Available',
            kyc_status TEXT DEFAULT 'Verified'
        );

        CREATE TABLE IF NOT EXISTS services (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            slug TEXT UNIQUE NOT NULL,
            description TEXT NOT NULL,
            base_price INTEGER NOT NULL,
            sub_services TEXT NOT NULL,
            requires_appliance INTEGER DEFAULT 1
        );

        CREATE TABLE IF NOT EXISTS bookings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ticket_id TEXT UNIQUE NOT NULL,
            customer_name TEXT NOT NULL,
            mobile TEXT NOT NULL,
            pincode TEXT NOT NULL,
            address TEXT NOT NULL,
            service_category TEXT NOT NULL,
            service_required TEXT NOT NULL,
            appliance_details TEXT,
            brand_name TEXT,
            problem_description TEXT,
            preferred_datetime TEXT,
            status TEXT NOT NULL DEFAULT 'Pending',
            provider_id INTEGER,
            provider_name TEXT,
            source_role TEXT DEFAULT 'customer',
            warranty_type TEXT DEFAULT 'Non-Warranty',
            amount INTEGER DEFAULT 499,
            completion_otp TEXT DEFAULT '4589',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS reviews (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            customer_name TEXT NOT NULL,
            rating INTEGER NOT NULL,
            message TEXT NOT NULL,
            review_date TEXT NOT NULL,
            service_category TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'Pending'
        );

        CREATE TABLE IF NOT EXISTS vlogs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            category TEXT NOT NULL,
            youtube_url TEXT NOT NULL,
            thumbnail_url TEXT NOT NULL,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS complaints (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ticket_id TEXT NOT NULL,
            raised_by TEXT NOT NULL,
            role TEXT NOT NULL,
            subject TEXT NOT NULL,
            description TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'Open',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        );
        """
    )

    # Seed only if empty
    if cur.execute("SELECT COUNT(*) FROM users").fetchone()[0] == 0:
        users = [
            # Customer
            ("Aarav Sharma", "customer@onit.in", "9876543210", "customer", None, "Flat 402, Shipra Suncity, Indirapuram, Ghaziabad", "201014", None, 5.0, "Active", "Verified"),
            # Corporate Client
            ("Meera Nair", "client@onit.in", "9811223344", "client", "Apex Retail & Offices Pvt Ltd", "Plot 18, Sector 62, Noida", "201301", None, 4.9, "Active", "Verified"),
            # OEM / Manufacturer
            ("Vikram Malhotra", "oem@onit.in", "9910088776", "oem", "PureFlow Appliances India", "B-44, Okhla Industrial Area, New Delhi", "110020", None, 4.9, "Active", "Verified"),
            # Service Providers / Technicians
            ("Rajesh Kumar", "provider@onit.in", "9899001122", "provider", "ONIT Partner", "Indirapuram, Ghaziabad", "201014", "Electrician,AC Services,Digital Lock", 4.9, "Available", "Verified"),
            ("Suresh Verma", "suresh.tech@onit.in", "9899001133", "provider", "ONIT Partner", "Vaishali, Ghaziabad", "201014", "Plumber,RO Services,Kitchen Appliances", 4.7, "Available", "Verified"),
            ("Amit Singh", "amit.tech@onit.in", "9899001144", "provider", "ONIT Partner", "Sector 62, Noida", "201301", "CCTV,Electrician,Carpenter", 4.8, "Busy", "Verified"),
            ("Deepak Yadav", "deepak.tech@onit.in", "9899001155", "provider", "ONIT Partner", "Connaught Place, New Delhi", "110001", "AC Services,RO Services,Kitchen Appliances", 4.6, "Available", "Verified"),
            ("Manoj Tiwari", "manoj.tech@onit.in", "9899001166", "provider", "ONIT Partner", "Indirapuram, Ghaziabad", "201014", "Carpenter,Pick & Drop,CCTV", 4.8, "Available", "Verified"),
            # Super Admin
            ("ONIT Super Admin", "admin@onit.in", "9148236080", "admin", "OniT Services HQ", "GC52, Aditya Gold Crest, Indirapuram, Ghaziabad", "201014", None, 5.0, "Active", "Verified"),
        ]
        cur.executemany(
            """
            INSERT INTO users (name, email, phone, role, company_name, address, pincode, skills, rating, availability, kyc_status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            users,
        )

    if cur.execute("SELECT COUNT(*) FROM services").fetchone()[0] == 0:
        services = [
            ("Electrician", "electrician", "Wiring, MCB, switches, fans, inverter & fault repair.", 299, "Fan Installation,MCB & Fuse Repair,Switchboard Wiring,Inverter Setup,Full Home Checkup", 0),
            ("Plumber", "plumber", "Leakage fix, tap/mixer, pipe fitting & water tank.", 299, "Tap & Mixer Repair,Pipe Leakage Fix,Bathroom Fitting,Water Tank Cleaning,Drainage Unclog", 0),
            ("Carpenter", "carpenter", "Furniture repair, door locks, hinges & modular work.", 349, "Door & Hinge Repair,Furniture Assembly,Cupboard Repair,Curtain Rod Install,Custom Woodwork", 0),
            ("RO Services", "ro-services", "RO installation, filter/membrane change & TDS check.", 399, "RO Filter Replacement,RO Installation,Membrane Change,TDS & Water Check,Annual Maintenance", 1),
            ("Kitchen Appliances", "kitchen-appliances", "Chimney, hob, microwave, mixer & dishwasher repair.", 449, "Chimney Deep Cleaning,Gas Hob Repair,Microwave Repair,Dishwasher Service,Mixer Grinder Fix", 1),
            ("AC Services", "ac-services", "Split/Window AC service, gas refill & installation.", 499, "AC Jet Service,AC Gas Refill,AC Installation/Uninstallation,PCB Repair,Cooling Issue Fix", 1),
            ("CCTV", "cctv", "HD/IP camera installation, DVR/NVR & mobile view.", 599, "New CCTV Setup,Camera Repair,DVR/NVR Configuration,Mobile App Setup,Wire Maintenance", 1),
            ("Digital Lock", "digital-lock", "Smart biometric/PIN lock install & troubleshooting.", 699, "Smart Lock Installation,Fingerprint/PIN Reset,Battery & Sensor Fix,Door Alignment", 1),
            ("Pick & Drop", "pick-and-drop", "Safe appliance & parcel pickup & delivery.", 199, "Appliance Pickup to Service Center,Document/Parcel Express,Same-Day Local Delivery", 0),
        ]
        cur.executemany(
            """
            INSERT INTO services (name, slug, description, base_price, sub_services, requires_appliance)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            services,
        )

    if cur.execute("SELECT COUNT(*) FROM bookings").fetchone()[0] == 0:
        bookings = [
            ("ONIT-2026-1001", "Aarav Sharma", "9876543210", "201014", "Flat 402, Shipra Suncity, Indirapuram", "AC Services", "AC Jet Service", "Split AC 1.5 Ton", "LG", "Low cooling and water dripping from indoor unit", "2026-12-27 11:00", "Assigned", 4, "Rajesh Kumar", "customer", "Non-Warranty", 599, "4589"),
            ("ONIT-2026-1002", "Aarav Sharma", "9876543210", "201014", "Flat 402, Shipra Suncity, Indirapuram", "RO Services", "RO Filter Replacement", "UV+UF+RO Purifier", "Kent", "Annual sediment and carbon filter change", "2026-12-20 15:00", "Completed", 5, "Suresh Verma", "customer", "Non-Warranty", 1250, "7712"),
            ("ONIT-2026-1003", "Apex Retail & Offices Pvt Ltd", "9811223344", "201301", "Plot 18, Sector 62, Noida (Floor 3)", "CCTV", "New CCTV Setup", "8-Channel IP NVR Kit", "Hikvision", "Bulk installation for 8 office cameras", "2026-12-28 10:00", "In Progress", 6, "Amit Singh", "client", "Non-Warranty", 4800, "3301"),
            ("ONIT-2026-1004", "PureFlow Appliances India", "9910088776", "201014", "House 12, Niti Khand 1, Indirapuram", "RO Services", "RO Installation", "PureFlow Neo 12L", "PureFlow", "New OEM warranty installation call", "2026-12-27 14:30", "Assigned", 5, "Suresh Verma", "oem", "Warranty", 450, "9921"),
            ("ONIT-2026-1005", "Aarav Sharma", "9876543210", "201014", "Flat 402, Shipra Suncity, Indirapuram", "Electrician", "Fan Installation", "BLDC Ceiling Fan", "Atomberg", "Cancelled due to travel", "2026-12-18 12:00", "Cancelled", None, None, "customer", "Non-Warranty", 299, "1120"),
        ]
        cur.executemany(
            """
            INSERT INTO bookings (
                ticket_id, customer_name, mobile, pincode, address, service_category,
                service_required, appliance_details, brand_name, problem_description,
                preferred_datetime, status, provider_id, provider_name, source_role,
                warranty_type, amount, completion_otp
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            bookings,
        )

    if cur.execute("SELECT COUNT(*) FROM reviews").fetchone()[0] == 0:
        reviews = [
            ("Aarav Sharma", 5, "Technician arrived on time in Indirapuram and serviced our RO neatly. Transparent pricing!", "2026-12-21", "RO Services", "Approved"),
            ("Priya Kapoor", 5, "Booked AC Jet Service via QR code — super fast booking and great cooling now.", "2026-12-19", "AC Services", "Approved"),
            ("Rohan Gupta", 4, "Digital lock installation was smooth and clean. Technician explained the app setup well.", "2026-12-15", "Digital Lock", "Approved"),
            ("Neha Singh", 5, "Kitchen chimney deep cleaning made it look brand new. Highly recommend ONIT!", "2026-12-22", "Kitchen Appliances", "Pending"),
        ]
        cur.executemany(
            """
            INSERT INTO reviews (customer_name, rating, message, review_date, service_category, status)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            reviews,
        )

    if cur.execute("SELECT COUNT(*) FROM vlogs").fetchone()[0] == 0:
        vlogs = [
            ("How to Check Your RO Water TDS at Home", "Learn simple tips from ONIT experts on maintaining pure drinking water and knowing when to replace RO filters.", "Service Tips", "https://www.youtube.com/embed/dQw4w9WgXcQ", "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80"),
            ("Pre-Summer AC Servicing Checklist", "Save up to 25% on electricity bills with regular AC jet servicing and gas pressure checks.", "Customer Awareness", "https://www.youtube.com/embed/dQw4w9WgXcQ", "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80"),
            ("Meet Rajesh: 5-Star ONIT Technician Story", "Inside a day in the life of Rajesh Kumar, serving Indirapuram and Ghaziabad families with pride.", "Technician Stories", "https://www.youtube.com/embed/dQw4w9WgXcQ", "https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=600&q=80"),
        ]
        cur.executemany(
            """
            INSERT INTO vlogs (title, description, category, youtube_url, thumbnail_url)
            VALUES (?, ?, ?, ?, ?)
            """,
            vlogs,
        )

    if cur.execute("SELECT COUNT(*) FROM complaints").fetchone()[0] == 0:
        complaints = [
            ("ONIT-2026-1001", "Aarav Sharma", "customer", "Technician arrival time confirmation", "Requested exact arrival slot update for afternoon.", "Open"),
        ]
        cur.executemany(
            """
            INSERT INTO complaints (ticket_id, raised_by, role, subject, description, status)
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            complaints,
        )

    conn.commit()
    conn.close()


if __name__ == "__main__":
    init_db(force_reseed=True)
    print(f"Database initialized and seeded at {DB_PATH}")
