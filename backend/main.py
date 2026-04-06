"""
PolicyPal - FastAPI Backend
===========================
Run: uvicorn main:app --reload --port 8000
Docs: http://localhost:8000/docs
"""

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import anthropic
import pdfplumber
import io
import json
import sqlite3
import os
from datetime import datetime
import re

# ── Init ──────────────────────────────────────────────────────────────────────
app = FastAPI(title="PolicyPal API", version="1.0.0")

# Allow React frontend to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_methods=["*"],
    allow_headers=["*"],
)

# Anthropic client (set ANTHROPIC_API_KEY in your environment)
client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))
MODEL = "claude-sonnet-4-20250514"

# ── Database setup ─────────────────────────────────────────────────────────────
def init_db():
    conn = sqlite3.connect("policypal.db")
    conn.execute("""
        CREATE TABLE IF NOT EXISTS policies (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            filename TEXT,
            raw_text TEXT,
            analysis_json TEXT,
            uploaded_at TEXT
        )
    """)
    conn.commit()
    conn.close()

init_db()

# ── Models ────────────────────────────────────────────────────────────────────
class ChatRequest(BaseModel):
    policy_text: str
    question: str
    history: Optional[List[dict]] = []

class CompareRequest(BaseModel):
    policy1: str
    policy2: str

class InsightRequest(BaseModel):
    policy_text: str
    age: int
    health_condition: Optional[str] = ""

class QuizRequest(BaseModel):
    policy_text: str

# ── Helpers ───────────────────────────────────────────────────────────────────
def extract_pdf_text(file_bytes: bytes) -> str:
    """Extract text from PDF bytes using pdfplumber."""
    text_parts = []
    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        for page in pdf.pages:
            text = page.extract_text()
            if text:
                text_parts.append(text)
    return "\n".join(text_parts)

def extract_json_object(raw: str) -> dict:
    """
    Extract the first JSON object from a model response.
    Claude usually returns clean JSON, but we harden against stray text.
    """
    if not raw:
        raise ValueError("Empty response")
    s = raw.strip()
    try:
        return json.loads(s)
    except json.JSONDecodeError:
        match = re.search(r"\{[\s\S]*\}", s)
        if not match:
            raise ValueError("No JSON object found in response")
        return json.loads(match.group())

def call_claude(system: str, user: str, max_tokens: int = 1500) -> str:
    """Call Claude API and return response text."""
    if not os.getenv("ANTHROPIC_API_KEY"):
        raise RuntimeError("ANTHROPIC_API_KEY is not set on the backend.")
    try:
        msg = client.messages.create(
            model=MODEL,
            max_tokens=max_tokens,
            system=system,
            messages=[{"role": "user", "content": user}],
        )
        return msg.content[0].text
    except Exception as e:
        # Treat invalid/misconfigured keys as "AI not configured" so the app still works.
        # Anthropic SDK exception types vary by version, so we match on message too.
        msg = str(e).lower()
        if "authentication_error" in msg or "invalid x-api-key" in msg or "error code: 401" in msg:
            raise RuntimeError("ANTHROPIC_API_KEY is invalid on the backend.")
        raise


def fallback_analysis(text: str) -> dict:
    t = (text or "").strip()
    lower = t.lower()

    exclusions = []
    for kw in ["cosmetic", "dental", "self-inflicted", "self inflicted", "pre-existing", "pre existing", "maternity", "outpatient", "opd"]:
        if kw in lower:
            exclusions.append(kw.replace("-", " "))
    exclusions = list(dict.fromkeys(exclusions))[:8]

    coverage = []
    import re
    money = re.findall(r"(₹\s?\d[\d,]*\s*(?:lakhs?|lakh|crores?|crore)?(?:\/\s*(?:year|annum))?)", t, flags=re.I)
    if money:
        coverage.append(f"Maximum cover mentioned: {money[0].replace('  ', ' ').strip()}.")
    if "hospital" in lower or "hospitalization" in lower:
        coverage.append("Hospitalization expenses are mentioned as covered (confirm limits and sub-limits in the policy).")
    if "cashless" in lower:
        coverage.append("Cashless claims may be available at network hospitals (confirm network list and process).")
    if not coverage:
        coverage = ["Coverage details appear in the text, but full limits and conditions may require the complete policy wording."]

    conditions = []
    if "waiting" in lower:
        conditions.append("Waiting periods apply for some benefits (check duration and what they apply to).")
    if "co-pay" in lower or "copay" in lower or "co pay" in lower:
        conditions.append("A co-pay may apply, meaning you pay a percentage of each claim.")
    if "pre-existing" in lower or "pre existing" in lower:
        conditions.append("Pre-existing diseases often have a waiting period before they are covered.")
    if "maternity" in lower:
        conditions.append("Maternity benefits commonly have a waiting period and specific limits.")
    conditions = (conditions or ["Look for sub-limits, room rent caps, and claim documentation requirements."])[:8]

    flags = []
    if any(k in lower for k in ["co-pay", "copay", "co pay"]):
        flags.append({"clause": "Co-pay applies", "explanation": "You may pay part of every claim out-of-pocket, increasing your total cost.", "level": "yellow"})
    if "pre-existing" in lower or "pre existing" in lower:
        flags.append({"clause": "Pre-existing disease waiting period", "explanation": "Existing conditions may not be covered immediately; claims can be rejected during the waiting period.", "level": "red"})
    if "maternity" in lower:
        flags.append({"clause": "Maternity waiting period/limits", "explanation": "Maternity is usually restricted early on and may have caps; plan accordingly.", "level": "yellow"})
    if any(k in lower for k in ["cosmetic", "dental", "self-inflicted", "self inflicted"]):
        flags.append({"clause": "Common exclusions present", "explanation": "Certain treatments may be explicitly excluded; confirm what’s not covered before relying on the policy.", "level": "yellow"})
    while len(flags) < 4:
        flags.append({"clause": "Verify sub-limits and definitions", "explanation": "Policies often include caps, definitions, and conditions that change what you actually get paid.", "level": "green"})
    flags = flags[:6]

    summary = "This policy text describes insurance coverage along with key exclusions and conditions. Review the exact limits, waiting periods, and co-pay/exclusions to understand your out-of-pocket costs and when coverage applies."

    return {
        "summary": summary,
        "coverage": coverage[:8],
        "exclusions": (["Exclusions mentioned: " + ", ".join(exclusions) + "."] if exclusions else ["Exclusions are mentioned; confirm the full exclusion list in the complete document."]),
        "conditions": conditions,
        "flags": flags,
        "ai": False,
        "note": "Fallback analysis (no ANTHROPIC_API_KEY configured).",
    }

# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/")
def root():
    return {"message": "PolicyPal API is running 🛡️", "docs": "/docs"}


@app.post("/upload")
async def upload_policy(file: UploadFile = File(...)):
    """
    Upload a PDF or TXT insurance policy.
    Returns extracted text and saves to DB.
    """
    contents = await file.read()

    if file.filename.endswith(".pdf"):
        try:
            text = extract_pdf_text(contents)
        except Exception as e:
            raise HTTPException(400, f"PDF extraction failed: {str(e)}")
    elif file.filename.endswith(".txt"):
        text = contents.decode("utf-8", errors="ignore")
    else:
        raise HTTPException(400, "Only PDF and TXT files are supported.")

    if len(text.strip()) < 50:
        raise HTTPException(400, "Could not extract enough text from the file.")

    # Save to DB
    conn = sqlite3.connect("policypal.db")
    cursor = conn.execute(
        "INSERT INTO policies (filename, raw_text, uploaded_at) VALUES (?, ?, ?)",
        (file.filename, text, datetime.utcnow().isoformat())
    )
    policy_id = cursor.lastrowid
    conn.commit()
    conn.close()

    # Return text so frontend can analyze immediately without fragile client-side PDF parsing.
    return {
        "policy_id": policy_id,
        "filename": file.filename,
        "text": text,
        "text_length": len(text),
        "text_preview": text[:500],
    }


@app.post("/analyze/{policy_id}")
async def analyze_policy(policy_id: int):
    """
    Analyze a policy by ID.
    Returns structured JSON: summary, coverage, exclusions, conditions, risk flags.
    """
    conn = sqlite3.connect("policypal.db")
    row = conn.execute("SELECT raw_text, analysis_json FROM policies WHERE id=?", (policy_id,)).fetchone()
    conn.close()

    if not row:
        raise HTTPException(404, "Policy not found.")

    raw_text, cached = row

    # Return cached result if available
    if cached:
        return json.loads(cached)

    system = """You are PolicyPal, an expert insurance analyst.
Return ONLY valid JSON (no markdown, no extra text) using this exact shape:
{
  "summary": "2-sentence plain English summary",
  "coverage": ["what is covered bullet 1", "bullet 2"],
  "exclusions": ["what is NOT covered bullet 1", "bullet 2"],
  "conditions": ["important rule/clause bullet 1", "bullet 2"],
  "flags": [
    {"clause": "short clause text", "explanation": "why this matters to the reader", "level": "green|yellow|red"}
  ]
}
Rules: max 8 bullets each, 4-6 flags. Use plain English. No jargon."""

    try:
        raw = call_claude(system, f"Analyze this insurance policy:\n\n{raw_text[:8000]}")
        result = extract_json_object(raw)
    except RuntimeError:
        result = fallback_analysis(raw_text)
    except Exception as e:
        raise HTTPException(500, f"Analysis failed: {str(e)}")

    # Cache result
    conn = sqlite3.connect("policypal.db")
    conn.execute("UPDATE policies SET analysis_json=? WHERE id=?", (json.dumps(result), policy_id))
    conn.commit()
    conn.close()

    return result


@app.post("/analyze-text")
async def analyze_text(body: dict):
    """
    Analyze policy from raw text (no file upload needed).
    Body: { "text": "policy text here" }
    """
    text = body.get("text", "").strip()
    if len(text) < 50:
        raise HTTPException(400, "Text too short. Please provide the full policy text.")

    system = """You are PolicyPal, an expert insurance analyst.
Return ONLY valid JSON (no markdown, no extra text) using this exact shape:
{
  "summary": "2-sentence plain English summary",
  "coverage": ["bullet 1", "bullet 2"],
  "exclusions": ["bullet 1", "bullet 2"],
  "conditions": ["bullet 1", "bullet 2"],
  "flags": [{"clause": "text", "explanation": "explanation", "level": "green|yellow|red"}]
}"""

    try:
        raw = call_claude(system, f"Analyze this insurance policy:\n\n{text[:8000]}")
        return extract_json_object(raw)
    except RuntimeError:
        return fallback_analysis(text)
    except Exception as e:
        raise HTTPException(500, f"Analysis failed: {str(e)}")


@app.post("/chat")
async def chat_with_policy(body: ChatRequest):
    """
    Q&A chatbot — answers questions based ONLY on the provided policy text.
    Uses conversation history for multi-turn support.
    """
    system = f"""You are PolicyPal's Q&A assistant. Answer questions ONLY based on the provided insurance policy document.
If the answer is not found in the document, say: "I couldn't find this in the uploaded policy."
Be concise, friendly, and use simple language. Never make up coverage details.

Insurance Policy Document:
{body.policy_text[:6000]}"""

    # Build message history
    messages = []
    for h in body.history[-10:]:  # Keep last 10 turns
        messages.append({"role": h["role"], "content": h["content"]})
    messages.append({"role": "user", "content": body.question})

    try:
        if not os.getenv("ANTHROPIC_API_KEY"):
            raise RuntimeError("ANTHROPIC_API_KEY is not set on the backend.")
        msg = client.messages.create(
            model=MODEL, max_tokens=600, system=system, messages=messages
        )
        return {"answer": msg.content[0].text}
    except RuntimeError:
        if not body.policy_text.strip():
            return {"answer": "Please upload or paste a policy first, then ask your question again."}
        return {"answer": "AI is not configured on the backend (missing ANTHROPIC_API_KEY). I can’t answer reliably without it."}
    except Exception as e:
        raise HTTPException(500, f"Chat failed: {str(e)}")


@app.post("/quiz")
async def generate_quiz(body: QuizRequest):
    """
    Generate a 5-question MCQ quiz from the uploaded policy.
    """
    system = """Generate a 5-question multiple-choice quiz about an insurance policy.
Return ONLY valid JSON:
{
  "questions": [
    {
      "question": "Question text?",
      "options": ["A. option text", "B. option text", "C. option text", "D. option text"],
      "answer": "A",
      "explanation": "Brief explanation of why this is correct"
    }
  ]
}"""

    try:
        raw = call_claude(system, f"Create a quiz from this policy:\n{body.policy_text[:5000]}")
        return extract_json_object(raw)
    except RuntimeError:
        return {
            "questions": [
                {
                    "question": "What is one key thing you should check before relying on a policy benefit?",
                    "options": ["A. Waiting periods and exclusions", "B. The insurer’s logo", "C. The color of the brochure", "D. The hospital’s interior"],
                    "answer": "A",
                    "explanation": "Waiting periods and exclusions can prevent coverage when you need it.",
                }
            ]
        }
    except Exception as e:
        raise HTTPException(500, f"Quiz failed: {str(e)}")


@app.post("/compare")
async def compare_policies(body: CompareRequest):
    """
    Compare two insurance policies side-by-side.
    """
    try:
        result = call_claude(
            """You are an expert insurance advisor. Compare two policies clearly. Format your response as:

**Coverage Differences:**
- Policy 1: ...
- Policy 2: ...

**Exclusion Differences:**
...

**Conditions & Waiting Periods:**
...

**Verdict:** Which is better and why (2-3 sentences).""",
            f"Policy 1:\n{body.policy1[:3500]}\n\nPolicy 2:\n{body.policy2[:3500]}"
        )
        return {"comparison": result}
    except RuntimeError:
        return {"comparison": "AI is not configured on the backend (missing ANTHROPIC_API_KEY). Please set it to enable comparisons."}
    except Exception as e:
        raise HTTPException(500, f"Compare failed: {str(e)}")


@app.post("/insight")
async def personalized_insight(body: InsightRequest):
    """
    Give personalized advice on whether this policy suits the user.
    """
    try:
        result = call_claude(
            "You are a friendly insurance advisor. Give personalized, practical advice about whether this policy suits the user profile. Be warm, honest, and concise. Max 200 words.",
            f"Policy:\n{body.policy_text[:3000]}\n\nUser Profile:\nAge: {body.age}\nHealth Condition: {body.health_condition or 'not specified'}"
        )
        return {"insight": result}
    except RuntimeError:
        return {"insight": "AI is not configured on the backend (missing ANTHROPIC_API_KEY). Set it to enable personalized insights."}
    except Exception as e:
        raise HTTPException(500, f"Insight failed: {str(e)}")


@app.get("/policies")
def list_policies():
    """List all uploaded policies."""
    conn = sqlite3.connect("policypal.db")
    rows = conn.execute("SELECT id, filename, uploaded_at, length(raw_text) as chars FROM policies ORDER BY id DESC").fetchall()
    conn.close()
    return [{"id": r[0], "filename": r[1], "uploaded_at": r[2], "characters": r[3]} for r in rows]


@app.get("/dictionary")
def insurance_dictionary():
    """Return the insurance terms dictionary."""
    terms = [
        {"term": "Premium", "definition": "The amount you pay regularly to keep your insurance active."},
        {"term": "Deductible", "definition": "The amount you pay out-of-pocket before insurance kicks in."},
        {"term": "Co-pay", "definition": "A fixed amount you pay for a service; insurance covers the rest."},
        {"term": "Sum Insured", "definition": "The maximum amount the insurer will pay in a policy year."},
        {"term": "Waiting Period", "definition": "Time you must wait after buying the policy before benefits activate."},
        {"term": "Exclusion", "definition": "Specific events or conditions your policy will NOT cover."},
        {"term": "Cashless Claim", "definition": "Insurer pays the hospital directly — no upfront payment from you."},
        {"term": "Network Hospital", "definition": "Hospitals tied up with your insurer for cashless treatment."},
        {"term": "No Claim Bonus", "definition": "A reward for not making claims — sum insured increases."},
        {"term": "Pre-existing Disease", "definition": "A health condition you had before buying the policy."},
    ]
    return {"terms": terms}
