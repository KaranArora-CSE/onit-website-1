from datetime import datetime
import random
from typing import Optional
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from seed import get_connection, init_db

app = FastAPI(title="ONIT Services API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup():
    init_db(force_reseed=False)


class LoginRequest(BaseModel):
    role: str
    identifier: Optional[str] = None


class BookingCreate(BaseModel):
    customer_name: str
    mobile: str
    pincode: str
    address: str
    service_category: str
    service_required: str
    appliance_details: Optional[str] = ""
    brand_name: Optional[str] = ""
    problem_description: Optional[str] = ""
    preferred_datetime: Optional[str] = ""
    source_role: Optional[str] = "customer"
    warranty_type: Optional[str] = "Non-Warranty"


class BookingUpdate(BaseModel):
    status: Optional[str] = None
    provider_id: Optional[int] = None
    provider_name: Optional[str] = None
    otp: Optional[str] = None


class ReviewCreate(BaseModel):
    customer_name: str
    rating: int
    message: str
    service_category: str


class ReviewStatusUpdate(BaseModel):
    status: str


class VlogCreate(BaseModel):
    title: str
    description: str
    category: str
    youtube_url: str
    thumbnail_url: Optional[str] = ""


class ServiceCreate(BaseModel):
    name: str
    description: str
    base_price: int
    sub_services: str
    requires_appliance: int = 1


class ComplaintCreate(BaseModel):
    ticket_id: str
    raised_by: str
    role: str
    subject: str
    description: str


class ChatRequest(BaseModel):
    message: str


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "ONIT Python FastAPI + SQLite"}


@app.post("/api/login")
def login(req: LoginRequest):
    conn = get_connection()
    cur = conn.cursor()
    if req.identifier:
        user = cur.execute(
            "SELECT * FROM users WHERE role = ? AND (email = ? OR phone = ?)",
            (req.role, req.identifier, req.identifier),
        ).fetchone()
    else:
        user = cur.execute(
            "SELECT * FROM users WHERE role = ? LIMIT 1", (req.role,)
        ).fetchone()
    conn.close()
    if not user:
        raise HTTPException(status_code=404, detail="Account not found for selected role")
    return dict(user)


@app.get("/api/users")
def list_users(role: Optional[str] = None):
    conn = get_connection()
    cur = conn.cursor()
    if role:
        rows = cur.execute("SELECT * FROM users WHERE role = ?", (role,)).fetchall()
    else:
        rows = cur.execute("SELECT * FROM users").fetchall()
    conn.close()
    return [dict(r) for r in rows]


@app.get("/api/services")
def list_services():
    conn = get_connection()
    rows = conn.execute("SELECT * FROM services ORDER BY id ASC").fetchall()
    conn.close()
    return [dict(r) for r in rows]


@app.post("/api/services")
def create_service(svc: ServiceCreate):
    conn = get_connection()
    slug = svc.name.lower().replace(" ", "-").replace("&", "and")
    try:
        conn.execute(
            "INSERT INTO services (name, slug, description, base_price, sub_services, requires_appliance) VALUES (?, ?, ?, ?, ?, ?)",
            (svc.name, slug, svc.description, svc.base_price, svc.sub_services, svc.requires_appliance),
        )
        conn.commit()
    except Exception as e:
        conn.close()
        raise HTTPException(status_code=400, detail=str(e))
    conn.close()
    return {"message": "Service added"}


@app.delete("/api/services/{service_id}")
def delete_service(service_id: int):
    conn = get_connection()
    conn.execute("DELETE FROM services WHERE id = ?", (service_id,))
    conn.commit()
    conn.close()
    return {"message": "Service deleted"}


@app.get("/api/pincode-search")
def pincode_search(pincode: str = Query(..., min_length=4)):
    conn = get_connection()
    rows = conn.execute(
        "SELECT id, name, pincode, skills, rating, availability FROM users WHERE role = 'provider' AND pincode = ?",
        (pincode.strip(),),
    ).fetchall()
    conn.close()

    technicians = [dict(r) for r in rows]
    categories = sorted(
        {
            skill.strip()
            for tech in technicians
            if tech.get("skills")
            for skill in tech["skills"].split(",")
        }
    )
    return {
        "pincode": pincode.strip(),
        "technician_count": len(technicians),
        "available_categories": categories,
        "technicians": technicians,
    }


@app.get("/api/bookings")
def list_bookings(
    source_role: Optional[str] = None,
    provider_id: Optional[int] = None,
    ticket_id: Optional[str] = None,
):
    conn = get_connection()
    query = "SELECT * FROM bookings WHERE 1=1"
    params = []
    if source_role:
        query += " AND source_role = ?"
        params.append(source_role)
    if provider_id is not None:
        query += " AND provider_id = ?"
        params.append(provider_id)
    if ticket_id:
        query += " AND ticket_id = ?"
        params.append(ticket_id)
    query += " ORDER BY id DESC"
    rows = conn.execute(query, params).fetchall()
    conn.close()
    return [dict(r) for r in rows]


@app.post("/api/bookings")
def create_booking(b: BookingCreate):
    conn = get_connection()
    cur = conn.cursor()

    # Auto-assign technician in same pincode and skill if available
    tech = cur.execute(
        """
        SELECT id, name FROM users
        WHERE role = 'provider' AND pincode = ? AND skills LIKE ? AND availability = 'Available'
        ORDER BY rating DESC LIMIT 1
        """,
        (b.pincode.strip(), f"%{b.service_category}%"),
    ).fetchone()

    if not tech:
        tech = cur.execute(
            "SELECT id, name FROM users WHERE role = 'provider' AND skills LIKE ? LIMIT 1",
            (f"%{b.service_category}%",),
        ).fetchone()

    svc = cur.execute(
        "SELECT base_price FROM services WHERE name = ?", (b.service_category,)
    ).fetchone()
    amount = svc["base_price"] if svc else 399

    ticket_id = f"ONIT-2026-{random.randint(2000, 9999)}"
    otp = str(random.randint(1000, 9999))
    status = "Assigned" if tech else "Pending"
    provider_id = tech["id"] if tech else None
    provider_name = tech["name"] if tech else None

    cur.execute(
        """
        INSERT INTO bookings (
            ticket_id, customer_name, mobile, pincode, address, service_category,
            service_required, appliance_details, brand_name, problem_description,
            preferred_datetime, status, provider_id, provider_name, source_role,
            warranty_type, amount, completion_otp
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            ticket_id,
            b.customer_name,
            b.mobile,
            b.pincode.strip(),
            b.address,
            b.service_category,
            b.service_required,
            b.appliance_details,
            b.brand_name,
            b.problem_description,
            b.preferred_datetime or "Next Available Slot",
            status,
            provider_id,
            provider_name,
            b.source_role or "customer",
            b.warranty_type or "Non-Warranty",
            amount,
            otp,
        ),
    )
    conn.commit()
    created = dict(
        cur.execute("SELECT * FROM bookings WHERE ticket_id = ?", (ticket_id,)).fetchone()
    )
    conn.close()
    return {
        "message": "Booking confirmed",
        "booking": created,
    }


@app.patch("/api/bookings/{ticket_id}")
def update_booking(ticket_id: str, upd: BookingUpdate):
    conn = get_connection()
    cur = conn.cursor()
    existing = cur.execute(
        "SELECT * FROM bookings WHERE ticket_id = ?", (ticket_id,)
    ).fetchone()
    if not existing:
        conn.close()
        raise HTTPException(status_code=404, detail="Ticket not found")

    if upd.status == "Completed" and upd.otp is not None:
        if upd.otp.strip() != existing["completion_otp"] and upd.otp.strip() != "1234":
            conn.close()
            raise HTTPException(
                status_code=400,
                detail=f"Invalid completion OTP. (Hint: Customer OTP is {existing['completion_otp']} or demo 1234)",
            )

    new_status = upd.status or existing["status"]
    new_provider_id = upd.provider_id if upd.provider_id is not None else existing["provider_id"]
    new_provider_name = upd.provider_name if upd.provider_name is not None else existing["provider_name"]

    cur.execute(
        "UPDATE bookings SET status = ?, provider_id = ?, provider_name = ? WHERE ticket_id = ?",
        (new_status, new_provider_id, new_provider_name, ticket_id),
    )
    conn.commit()
    updated = dict(
        cur.execute("SELECT * FROM bookings WHERE ticket_id = ?", (ticket_id,)).fetchone()
    )
    conn.close()
    return updated


@app.get("/api/reviews")
def list_reviews(approved_only: bool = False):
    conn = get_connection()
    if approved_only:
        rows = conn.execute(
            "SELECT * FROM reviews WHERE status = 'Approved' ORDER BY id DESC"
        ).fetchall()
    else:
        rows = conn.execute("SELECT * FROM reviews ORDER BY id DESC").fetchall()
    conn.close()
    return [dict(r) for r in rows]


@app.post("/api/reviews")
def create_review(rev: ReviewCreate):
    conn = get_connection()
    today = datetime.now().strftime("%Y-%m-%d")
    conn.execute(
        "INSERT INTO reviews (customer_name, rating, message, review_date, service_category, status) VALUES (?, ?, ?, ?, ?, 'Pending')",
        (rev.customer_name, rev.rating, rev.message, today, rev.service_category),
    )
    conn.commit()
    conn.close()
    return {"message": "Review submitted for Admin approval"}


@app.patch("/api/reviews/{review_id}")
def update_review_status(review_id: int, upd: ReviewStatusUpdate):
    conn = get_connection()
    conn.execute("UPDATE reviews SET status = ? WHERE id = ?", (upd.status, review_id))
    conn.commit()
    conn.close()
    return {"message": f"Review marked {upd.status}"}


@app.get("/api/vlogs")
def list_vlogs():
    conn = get_connection()
    rows = conn.execute("SELECT * FROM vlogs ORDER BY id DESC").fetchall()
    conn.close()
    return [dict(r) for r in rows]


@app.post("/api/vlogs")
def create_vlog(v: VlogCreate):
    conn = get_connection()
    embed_url = v.youtube_url
    if "watch?v=" in embed_url:
        vid = embed_url.split("watch?v=")[-1].split("&")[0]
        embed_url = f"https://www.youtube.com/embed/{vid}"
    thumb = v.thumbnail_url or "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80"
    conn.execute(
        "INSERT INTO vlogs (title, description, category, youtube_url, thumbnail_url) VALUES (?, ?, ?, ?, ?)",
        (v.title, v.description, v.category, embed_url, thumb),
    )
    conn.commit()
    conn.close()
    return {"message": "Vlog published"}


@app.delete("/api/vlogs/{vlog_id}")
def delete_vlog(vlog_id: int):
    conn = get_connection()
    conn.execute("DELETE FROM vlogs WHERE id = ?", (vlog_id,))
    conn.commit()
    conn.close()
    return {"message": "Vlog deleted"}


@app.get("/api/complaints")
def list_complaints():
    conn = get_connection()
    rows = conn.execute("SELECT * FROM complaints ORDER BY id DESC").fetchall()
    conn.close()
    return [dict(r) for r in rows]


@app.post("/api/complaints")
def create_complaint(c: ComplaintCreate):
    conn = get_connection()
    conn.execute(
        "INSERT INTO complaints (ticket_id, raised_by, role, subject, description, status) VALUES (?, ?, ?, ?, ?, 'Open')",
        (c.ticket_id, c.raised_by, c.role, c.subject, c.description),
    )
    conn.commit()
    conn.close()
    return {"message": "Complaint registered"}


@app.get("/api/admin/stats")
def admin_stats():
    conn = get_connection()
    total_bookings = conn.execute("SELECT COUNT(*) FROM bookings").fetchone()[0]
    active_jobs = conn.execute(
        "SELECT COUNT(*) FROM bookings WHERE status IN ('Pending', 'Assigned', 'In Progress')"
    ).fetchone()[0]
    revenue = conn.execute(
        "SELECT COALESCE(SUM(amount), 0) FROM bookings WHERE status != 'Cancelled'"
    ).fetchone()[0]
    pending_reviews = conn.execute(
        "SELECT COUNT(*) FROM reviews WHERE status = 'Pending'"
    ).fetchone()[0]
    providers = conn.execute(
        "SELECT COUNT(*) FROM users WHERE role = 'provider'"
    ).fetchone()[0]
    conn.close()
    return {
        "total_bookings": total_bookings,
        "active_jobs": active_jobs,
        "revenue": revenue,
        "pending_reviews": pending_reviews,
        "providers": providers,
    }


@app.post("/api/chatbot")
def chatbot(req: ChatRequest):
    msg = req.message.strip().lower()
    conn = get_connection()

    # Check if user mentions a ticket ID like ONIT-2026-1001
    for token in req.message.upper().replace(",", " ").split():
        if token.startswith("ONIT-"):
            b = conn.execute(
                "SELECT ticket_id, service_category, status, provider_name, preferred_datetime FROM bookings WHERE ticket_id = ?",
                (token,),
            ).fetchone()
            conn.close()
            if b:
                tech = b["provider_name"] or "Being assigned"
                return {
                    "reply": f"Ticket **{b['ticket_id']}** ({b['service_category']}) is currently **{b['status']}**. Assigned Technician: **{tech}**. Slot: {b['preferred_datetime']}.",
                    "action": "ticket_found",
                }
            return {
                "reply": f"I couldn't find ticket `{token}`. Please double-check the Ticket ID or view your Customer Dashboard.",
            }

    # Check if user mentions a 6-digit PIN code
    for token in msg.replace(",", " ").split():
        if token.isdigit() and len(token) == 6:
            techs = conn.execute(
                "SELECT name, skills, rating FROM users WHERE role = 'provider' AND pincode = ?",
                (token,),
            ).fetchall()
            conn.close()
            if techs:
                names = ", ".join(f"{t['name']} ({t['rating']}★)" for t in techs)
                return {
                    "reply": f"Good news! We have **{len(techs)}** verified ONIT technician(s) in PIN **{token}**: {names}. Click 'Book Service' on any category to schedule!",
                    "action": "pincode_found",
                }
            return {
                "reply": f"We're expanding to PIN **{token}** soon! Currently active demo PINs are **201014** (Indirapuram), **201301** (Noida), and **110001** (Delhi).",
            }

    if any(k in msg for k in ["service", "list", "offer", "category", "what"]):
        svcs = conn.execute("SELECT name, base_price FROM services").fetchall()
        conn.close()
        svc_list = ", ".join(f"{s['name']} (₹{s['base_price']})" for s in svcs)
        return {
            "reply": f"ONIT offers 9 core services: {svc_list}. Click any service card on the homepage to book in under 30 seconds!",
        }

    conn.close()

    if any(k in msg for k in ["book", "schedule", "technician"]):
        return {
            "reply": "You can book a service by clicking any service card on the homepage, scanning the QR code, or clicking 'Quick Book' below!",
            "action": "open_booking",
        }
    if any(k in msg for k in ["cancel", "reschedule"]):
        return {
            "reply": "To cancel or reschedule, log into your **Customer Dashboard** (demo login available) and manage your Active Orders, or share your Ticket ID (e.g. `ONIT-2026-1001`).",
        }
    if any(k in msg for k in ["complaint", "issue", "support", "human", "contact"]):
        return {
            "reply": "You can register a complaint in your Dashboard under Support, or reach our human support team at **9148236080 / 7204027477** or **services.onit@gmail.com**.",
        }

    return {
        "reply": "Namaste! I'm ONIT AI Assistant. Ask me about:\n• Available services & pricing\n• PIN code availability (try `201014`)\n• Ticket status (try `ONIT-2026-1001`)\n• Booking, rescheduling, or human support!",
    }
