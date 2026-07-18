# CrimeGPT ⚖️🤖

> **AI-Powered Legal Intelligence for Indian Police**  
> Built for the **Kanad S.H.I.E.L.D. Cybersecurity Hackathon 2026** — Category 2 | Solo Developer

---

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite)
![Tailwind](https://img.shields.io/badge/TailwindCSS-3-38BDF8?style=flat-square&logo=tailwindcss)
![Gemini](https://img.shields.io/badge/Google%20Gemini-AI-4285F4?style=flat-square&logo=google)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

---

## 🧠 What is CrimeGPT?

CrimeGPT is a web application that automates crime documentation for Indian police officers using **Google Gemini AI**. It converts raw incident details into a complete, legally accurate intelligence package — in under 15 seconds.

In India, police officers spend a significant portion of their shift on manual FIR drafting and paperwork. The recent transition from IPC (1860) to the **Bharatiya Nyaya Sanhita (BNS) 2023** adds another layer of complexity — officers must now correctly apply an entirely new set of legal sections.

CrimeGPT solves both problems.

---

## ✨ Features

| Feature | Description |
|---|---|
| 📝 **Automated FIR Drafting** | Generates formal, legally precise FIR documents in official third-person tone |
| ⚖️ **BNS 2023 Legal Mapping** | Automatically identifies and cites applicable sections from BNS, BNSS, BSA 2023 |
| 📋 **Evidence Checklist** | Generates a crime-specific, interactive checklist (physical + digital evidence) |
| 🚩 **AI Flags System** | Proactively warns if critical information is missing before filing |
| 📊 **Case Summary** | Produces an 80-100 word summary suitable for senior officers and courts |
| 📄 **PDF Export** | One-click export of the full report as a professionally formatted PDF |
| 💾 **Case Log** | Searchable database of all previously generated reports, stored locally |

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS + Custom Design System |
| AI Engine | Google Gemini (gemini-flash-latest) |
| PDF Export | jsPDF + html2canvas |
| Icons | Lucide React |
| State | React Context API + useState |
| Storage | Browser localStorage |

---

## 🎨 UI Theme

Dark navy official police theme:
- **Primary Background:** `#0A0F1E` (deep navy black)
- **Accent:** `#3B82F6` (police blue)
- **Typography:** Rajdhani (headings) · Inter (body) · JetBrains Mono (FIR documents)
- Dot-grid background, glassmorphic cards, animated pulse indicators

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A free [Google Gemini API Key](https://aistudio.google.com/app/apikey)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/YourUsername/crimegpt.git
cd crimegpt

# 2. Install dependencies
npm install

# 3. Set up your environment
# Create a .env file in the root and add your key:
# VITE_GEMINI_API_KEY=your_gemini_api_key_here

# 4. Start the dev server
npm run dev
```

Open **http://localhost:5173** in your browser.

### Environment Variables

Create a `.env` file in the project root:

```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

> ⚠️ Never commit your `.env` file. It is already excluded via `.gitignore`.

---

## 📸 App Pages

| Page | Route | Description |
|---|---|---|
| Dashboard | `/` | Stats overview and recent cases |
| New Report | `/form` | 6-section incident input form |
| AI Report | `/report` | 5-section AI-generated intelligence report |
| Case Log | `/case-log` | Searchable table of all saved cases |

---

## 🤖 AI Report Structure

The AI generates a complete report in 5 structured sections:

```
SECTION 1 — FIR Draft (official format, formal legal language)
SECTION 2 — Applicable Legal Sections (BNS 2023 table with punishment)
SECTION 3 — Case Summary (for senior officers / courts)
SECTION 4 — Evidence & Investigation Checklist (interactive)
SECTION 5 — Flags & Missing Information (AI warnings)
```

---

## 📁 Project Structure

```
src/
├── components/
│   └── Sidebar.jsx          # Fixed left navigation
├── context/
│   └── AppContext.jsx        # Global state management
├── pages/
│   ├── Dashboard.jsx         # Home page with stats
│   ├── IncidentForm.jsx      # 6-section input form
│   ├── ReportDisplay.jsx     # AI report viewer
│   └── CaseLog.jsx           # Case history
├── services/
│   └── geminiApi.js          # Gemini AI integration
└── utils/
    ├── localStorage.js       # Case persistence
    └── pdfExport.js          # PDF generation
```

---

## 📜 Legal Framework Covered

- **BNS 2023** — Bharatiya Nyaya Sanhita (primary)
- **BNSS 2023** — Bharatiya Nagarik Suraksha Sanhita
- **BSA 2023** — Bharatiya Sakshya Adhiniyam
- **IPC** — Indian Penal Code (legacy fallback)

---

## 🏆 Hackathon

Built solo for the **Kanad S.H.I.E.L.D. Cybersecurity Hackathon 2026**, Category 2.

---

## 📄 License

MIT License

---

*CrimeGPT — Because every second saved on paperwork is a second gained for justice.*
