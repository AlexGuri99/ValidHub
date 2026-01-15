# ValidHub 🛡️

**The World's First Immutable, Sybil-Resistant Review Platform.**

ValidHub is a next-generation reputation platform designed to solve the crisis of trust in online reviews. Unlike legacy platforms that allow pay-to-remove schemes or suffer from bot manipulation, ValidHub uses **Zero-Knowledge (ZK) Proofs** and **AI Verification** to mathematically guarantee that every review comes from a real, verified customer without compromising their privacy.

![ValidHub Screenshot](public/validhub2.svg)

## 🚀 Key Features

### For Consumers
* **Zero-Knowledge Verification (Gold Tier):** Upload a digital receipt (`.eml` file). Our client-side engine cryptographically proves you bought the item *without* ever revealing your identity or email to the public or the business.
* **AI Verification (Silver Tier):** Upload a photo or PDF of a physical invoice. Our AI validates the merchant, date, and order details.
* **Anonymous Posting:** Share your honest experience without fear of retaliation.
* **Trust Indicators:** Clear badges showing which reviews are mathematically proven vs. unverified.

### For Businesses
* **Claim & Manage:** Verify ownership of your business domain via DNS/Email checks.
* **Analytics Dashboard:** Track your reputation score, review volume, and verification breakdown (Gold/Silver/Total) over time.
* **Fair Play:** Competitors cannot spam fake negative reviews due to our unique "Nullifier" system.

---

## ⚙️ How It Works: The "Nullifier" System

ValidHub prevents "Review Bombing" (one person creating 100 accounts to post 100 reviews) using a privacy-preserving hashing mechanism.

1.  **Client-Side Processing:** When a user uploads a receipt (`.eml`), the file is parsed locally in the browser using `postal-mime`. **The file is never uploaded to our servers.**
2.  **Identity Hashing:** We extract the recipient email (e.g., `john@gmail.com`) from the DKIM signature.
3.  **Nullifier Generation:** We generate a unique hash:
    ```
    Nullifier = Hash(User_Email + Platform_Salt + Business_ID)
    ```
4.  **The Lock:** This `Nullifier` is sent to the server.
    * If the Nullifier exists in the database: **Block.** (This specific purchase has already been used).
    * If the Nullifier is new: **Allow.** The review is posted, and the Nullifier is stored.
5.  **Result:** A user can create 100 anonymous accounts, but if they try to use the *same receipt* (or any receipt sent to the same email address), the math will produce the same Nullifier, and they will be blocked.

---

## 🛠️ Tech Stack

* **Framework:** [Next.js 16](https://nextjs.org/) (App Router)
* **Language:** TypeScript
* **Styling:** Tailwind CSS (v4) + Framer Motion
* **Database & Auth:** [Supabase](https://supabase.com/) (PostgreSQL + RLS)
* **Cryptography:** `crypto-js` (SHA-256), `postal-mime`
* **Visualization:** Recharts
* **Icons:** Lucide React

---

## 📂 Project Structure

```bash
src/
├── app/
│   ├── actions/          # Server Actions (Backend Logic)
│   │   ├── checkReceipt.ts   # Checks if a receipt hash is used
│   │   └── createReview.ts   # Handles DB insertion with RLS
│   ├── business/         # Business Portal (Dashboard, Claiming)
│   ├── company/[slug]/   # Public Company Profile Pages
│   └── reviews/          # User's "My Reviews" Dashboard
├── components/           # UI Components
│   ├── WriteReviewModal.tsx  # Core ZK Verification Logic
│   └── BusinessDashboard.tsx # Analytics & Charts
├── utils/
│   └── zkIdentity.ts     # Client-side hashing & logic