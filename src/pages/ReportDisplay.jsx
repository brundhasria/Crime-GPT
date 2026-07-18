import { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText, Scale, BookOpen, CheckSquare, AlertTriangle,
  Download, RefreshCw, Save, Copy, Check, Shield,
  ChevronDown, ChevronUp, Printer
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { saveCase } from '../utils/localStorage';
import { exportPDF } from '../utils/pdfExport';

/* ─── Markdown-to-HTML (lightweight) ────────────────────────── */
function renderMarkdown(text) {
  if (!text) return '';
  return text
    // Headers
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$2</h2>')
    // Bold
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // Italic
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    // Tables
    .replace(/^\|(.+)\|$/gm, (line) => {
      const cells = line.split('|').filter((_, i, arr) => i > 0 && i < arr.length - 1);
      const isHeader = false;
      return `<tr>${cells.map((c) => `<td>${c.trim()}</td>`).join('')}</tr>`;
    })
    // Wrap consecutive <tr> lines in table
    .replace(/((<tr>.*<\/tr>\n?)+)/g, '<table>$1</table>')
    // Remove separator rows like |---|---|
    .replace(/<tr>(<td>[-: ]+<\/td>)+<\/tr>/g, '')
    // Fix table headers (first row)
    .replace(/<table>(<tr>(.+?)<\/tr>)/s, (_, firstRow) => {
      const headerRow = firstRow.replace(/<td>/g, '<th>').replace(/<\/td>/g, '</th>');
      return `<table>${headerRow}`;
    })
    // Checkboxes
    .replace(/^- \[ \] (.+)$/gm, '<div class="checklist-render-item unchecked">☐ $1</div>')
    .replace(/^- \[x\] (.+)$/gm, '<div class="checklist-render-item checked">☑ $1</div>')
    // Unordered lists
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/((<li>.*<\/li>\n?)+)/g, '<ul>$1</ul>')
    // HR
    .replace(/^---$/gm, '<hr>')
    // Paragraphs: wrap lines not already wrapped
    .replace(/^(?!<[a-z]|$)(.+)$/gm, '<p>$1</p>')
    // Fix double-wrapped <p>
    .replace(/<p>(<[a-z])/g, '$1')
    // Newlines
    .replace(/\n{2,}/g, '<br>');
}

/* ─── Extract sections from raw AI text ─────────────────────── */
function extractSections(raw) {
  const sections = {
    caseRef: '',
    fir: '',
    legal: '',
    summary: '',
    checklist: '',
    flags: '',
    fullRaw: raw,
  };

  const refMatch = raw.match(/CASE REFERENCE:\s*(.+)/);
  if (refMatch) sections.caseRef = refMatch[1].trim();

  const firMatch = raw.match(/SECTION 1: FIR DRAFT([\s\S]*?)(?=###\s*SECTION 2|$)/i);
  if (firMatch) sections.fir = firMatch[1].trim();

  const legalMatch = raw.match(/SECTION 2: APPLICABLE LEGAL SECTIONS([\s\S]*?)(?=###\s*SECTION 3|$)/i);
  if (legalMatch) sections.legal = legalMatch[1].trim();

  const summaryMatch = raw.match(/SECTION 3: CASE SUMMARY([\s\S]*?)(?=###\s*SECTION 4|$)/i);
  if (summaryMatch) sections.summary = summaryMatch[1].trim();

  const checklistMatch = raw.match(/SECTION 4: EVIDENCE & INVESTIGATION CHECKLIST([\s\S]*?)(?=###\s*SECTION 5|$)/i);
  if (checklistMatch) sections.checklist = checklistMatch[1].trim();

  const flagsMatch = raw.match(/SECTION 5: FLAGS & MISSING INFORMATION([\s\S]*?)$/i);
  if (flagsMatch) sections.flags = flagsMatch[1].trim();

  return sections;
}

/* ─── Parse checklist items ──────────────────────────────────── */
function parseChecklist(text) {
  const categories = [];
  const catRegex = /\*\*(.+?)\*\*[:\n]*([\s\S]*?)(?=\*\*|$)/g;
  let match;
  while ((match = catRegex.exec(text)) !== null) {
    const catName = match[1];
    const items = [];
    const itemRegex = /- \[[ x]\] (.+)/g;
    let itemMatch;
    while ((itemMatch = itemRegex.exec(match[2])) !== null) {
      items.push({ label: itemMatch[1], checked: false });
    }
    if (items.length > 0) categories.push({ name: catName, items });
  }
  return categories;
}

/* ─── Parse flags ────────────────────────────────────────────── */
function parseFlags(text) {
  const flags = [];
  const regex = /[-•]\s*⚠️?\s*(.+)/g;
  let m;
  while ((m = regex.exec(text)) !== null) {
    flags.push(m[1].trim());
  }
  if (!flags.length) {
    // fallback: any line starting with -
    text.split('\n').forEach((line) => {
      const l = line.replace(/^[-•]\s*/, '').trim();
      if (l) flags.push(l);
    });
  }
  return flags;
}

/* ─── Section Accordion Wrapper ──────────────────────────────── */
function ReportSection({ number, icon: Icon, title, color, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="card" style={{ marginBottom: 16, padding: 0, overflow: 'hidden' }}>
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          width: '100%', display: 'flex', alignItems: 'center', gap: 12,
          padding: '16px 24px',
          background: 'transparent',
          border: 'none', cursor: 'pointer',
          borderBottom: open ? '1px solid #1E3A5F' : 'none',
        }}
      >
        <div style={{
          width: 36, height: 36, borderRadius: 8,
          background: `${color}20`,
          border: `1px solid ${color}40`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <Icon size={18} color={color} />
        </div>
        <div style={{ flex: 1, textAlign: 'left' }}>
          <div style={{ fontSize: 11, color: '#4A5568', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            Section {number}
          </div>
          <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 17, fontWeight: 700, color: '#E2E8F0', letterSpacing: '0.05em' }}>
            {title}
          </div>
        </div>
        <div style={{ color: '#4A5568' }}>
          {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </button>
      {open && <div style={{ padding: '20px 24px' }}>{children}</div>}
    </div>
  );
}

/* ─── Interactive Checklist ──────────────────────────────────── */
function InteractiveChecklist({ raw }) {
  const [categories, setCategories] = useState(() => parseChecklist(raw));

  const toggle = (catIdx, itemIdx) => {
    setCategories((prev) => {
      const next = prev.map((c, ci) =>
        ci === catIdx
          ? { ...c, items: c.items.map((it, ii) => ii === itemIdx ? { ...it, checked: !it.checked } : it) }
          : c
      );
      return next;
    });
  };

  const totalItems = categories.reduce((s, c) => s + c.items.length, 0);
  const checkedItems = categories.reduce((s, c) => s + c.items.filter((i) => i.checked).length, 0);
  const pct = totalItems > 0 ? Math.round((checkedItems / totalItems) * 100) : 0;

  const catColors = { 'Physical Evidence': '#F59E0B', 'Digital Evidence': '#8B5CF6', 'Witness Actions': '#10B981', 'Immediate Steps': '#EF4444' };

  if (!categories.length) {
    return (
      <div className="report-content" dangerouslySetInnerHTML={{ __html: renderMarkdown(raw) }} />
    );
  }

  return (
    <div>
      {/* Progress */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
          <span style={{ fontSize: 13, color: '#94A3B8' }}>Investigation Progress</span>
          <span style={{ fontSize: 13, fontWeight: 700, color: checkedItems === totalItems ? '#10B981' : '#3B82F6' }}>
            {checkedItems} / {totalItems} ({pct}%)
          </span>
        </div>
        <div className="progress-bar-track">
          <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="grid-2" style={{ gap: 16 }}>
        {categories.map((cat, ci) => (
          <div key={cat.name} style={{
            background: '#0A1628',
            border: `1px solid ${catColors[cat.name] || '#1E3A5F'}40`,
            borderRadius: 8,
            padding: 16,
          }}>
            <div style={{
              fontSize: 12, fontWeight: 700,
              color: catColors[cat.name] || '#3B82F6',
              textTransform: 'uppercase', letterSpacing: '0.08em',
              marginBottom: 12,
              display: 'flex', alignItems: 'center', gap: 6,
            }}>
              <div style={{
                width: 8, height: 8, borderRadius: '50%',
                background: catColors[cat.name] || '#3B82F6',
              }} />
              {cat.name}
            </div>
            {cat.items.map((item, ii) => (
              <label key={ii} className={`checklist-item ${item.checked ? 'checked' : ''}`}>
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={() => toggle(ci, ii)}
                />
                <span style={{ fontSize: 13, lineHeight: 1.5 }}>{item.label}</span>
              </label>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Flags Section ──────────────────────────────────────────── */
function FlagsSection({ raw }) {
  const flags = parseFlags(raw);
  if (!flags.length) {
    return <p style={{ color: '#10B981', fontSize: 14 }}>✅ No critical flags — incident report appears complete.</p>;
  }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {flags.map((flag, i) => (
        <div key={i} className="flag-card">
          <AlertTriangle size={16} color="#F59E0B" style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{flag}</span>
        </div>
      ))}
    </div>
  );
}

/* ─── Main Component ─────────────────────────────────────────── */
export default function ReportDisplay() {
  const navigate = useNavigate();
  const { currentReport, formData } = useApp();
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [toast, setToast] = useState('');
  const [exporting, setExporting] = useState(false);
  const reportRef = useRef(null);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  // Redirect if no report
  useEffect(() => {
    if (!currentReport) navigate('/form');
  }, [currentReport, navigate]);

  const sections = currentReport ? extractSections(currentReport) : null;

  const handleCopySummary = useCallback(() => {
    if (!sections) return;
    navigator.clipboard.writeText(sections.summary.replace(/<[^>]+>/g, '')).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [sections]);

  const handleSave = useCallback(() => {
    if (!sections || !formData) return;
    saveCase({
      caseRef: sections.caseRef || `CASE-${Date.now()}`,
      crimeType: formData.crimeType,
      date: formData.date,
      district: formData.district,
      report: currentReport,
    });
    setSaved(true);
    showToast('✅ Case saved to Case Log successfully');
  }, [sections, formData, currentReport]);

  const handleExportPDF = useCallback(async () => {
    setExporting(true);
    try {
      await exportPDF('crime-report-output');
      showToast('📄 PDF exported successfully');
    } finally {
      setExporting(false);
    }
  }, []);

  if (!currentReport || !sections) return null;

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 8 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <Shield size={16} color="#3B82F6" />
              <span style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 13, color: '#3B82F6', fontWeight: 600,
              }}>
                {sections.caseRef || 'CrimeGPT Report'}
              </span>
            </div>
            <h1 style={{ fontSize: 28, marginBottom: 4 }}>AI Intelligence Report</h1>
            <p style={{ color: '#94A3B8', fontSize: 13 }}>
              Generated by Gemini AI · BNS 2023 · BNSS 2023 · BSA 2023
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className="btn btn-outline"
              onClick={() => navigate('/form')}
              style={{ fontSize: 13, padding: '8px 14px' }}
            >
              <RefreshCw size={14} /> New Report
            </button>
          </div>
        </div>
      </div>

      {/* Report Output — captured for PDF */}
      <div id="crime-report-output" ref={reportRef}>
        {/* ─── Section 1: FIR Draft ─── */}
        <ReportSection number="1" icon={FileText} title="FIR Draft" color="#3B82F6">
          <div className="fir-document">
            {/* Official Header */}
            <div style={{ textAlign: 'center', marginBottom: 24, borderBottom: '2px solid #1E40AF', paddingBottom: 16 }}>
              <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 13, color: '#94A3B8', letterSpacing: '0.2em', marginBottom: 4 }}>
                GOVERNMENT OF INDIA · BHARATIYA NYAYA SANHITA 2023
              </div>
              <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 22, fontWeight: 700, color: '#E2E8F0', letterSpacing: '0.1em' }}>
                FIRST INFORMATION REPORT
              </div>
              <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: 11, color: '#4A5568', letterSpacing: '0.15em', marginTop: 4 }}>
                (Under Section 173 BNSS 2023)
              </div>
            </div>
            <div
              className="report-content font-mono-legal"
              style={{ fontSize: 13, lineHeight: 1.8, color: '#CBD5E1' }}
              dangerouslySetInnerHTML={{ __html: renderMarkdown(sections.fir) }}
            />
          </div>
        </ReportSection>

        {/* ─── Section 2: Legal Sections ─── */}
        <ReportSection number="2" icon={Scale} title="Applicable Legal Sections" color="#8B5CF6">
          <div
            className="report-content"
            dangerouslySetInnerHTML={{ __html: renderMarkdown(sections.legal) }}
          />
          <div style={{ marginTop: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="badge-bns">BNS 2023</span>
            <span className="badge-bnss">BNSS 2023</span>
            <span className="badge-ipc">IPC (Legacy)</span>
            <span style={{ fontSize: 12, color: '#4A5568', marginLeft: 8, lineHeight: '24px' }}>
              — Legal framework reference
            </span>
          </div>
        </ReportSection>

        {/* ─── Section 3: Case Summary ─── */}
        <ReportSection number="3" icon={BookOpen} title="Case Summary" color="#10B981">
          <div style={{
            background: '#0A1628',
            border: '1px solid #1E3A5F',
            borderRadius: 8,
            padding: 20,
            position: 'relative',
          }}>
            <div
              className="report-content"
              style={{ fontSize: 15, lineHeight: 1.8, color: '#CBD5E1' }}
              dangerouslySetInnerHTML={{ __html: renderMarkdown(sections.summary) }}
            />
            <button
              onClick={handleCopySummary}
              className="btn btn-outline"
              style={{ marginTop: 14, fontSize: 13, padding: '7px 14px' }}
            >
              {copied ? <><Check size={14} /> Copied!</> : <><Copy size={14} /> Copy Summary</>}
            </button>
          </div>
        </ReportSection>

        {/* ─── Section 4: Checklist ─── */}
        <ReportSection number="4" icon={CheckSquare} title="Evidence & Investigation Checklist" color="#F59E0B">
          <InteractiveChecklist raw={sections.checklist} />
        </ReportSection>

        {/* ─── Section 5: Flags ─── */}
        <ReportSection number="5" icon={AlertTriangle} title="Flags & Missing Information" color="#EF4444">
          <FlagsSection raw={sections.flags} />
        </ReportSection>
      </div>

      {/* Action Buttons */}
      <div style={{
        display: 'flex', gap: 12, marginTop: 28, flexWrap: 'wrap',
        padding: '20px 24px',
        background: '#0D1B3E',
        border: '1px solid #1E3A5F',
        borderRadius: 8,
      }}>
        <button
          className="btn btn-primary"
          style={{ flex: 1, minWidth: 160, justifyContent: 'center' }}
          onClick={handleExportPDF}
          disabled={exporting}
        >
          {exporting ? <><Printer size={16} /> Generating PDF...</> : <><Download size={16} /> Export as PDF</>}
        </button>
        <button
          className="btn btn-success"
          style={{ flex: 1, minWidth: 160, justifyContent: 'center' }}
          onClick={handleSave}
          disabled={saved}
        >
          <Save size={16} />
          {saved ? 'Saved to Case Log ✓' : 'Save to Case Log'}
        </button>
        <button
          className="btn btn-outline"
          style={{ flex: 1, minWidth: 160, justifyContent: 'center' }}
          onClick={() => navigate('/form')}
        >
          <RefreshCw size={16} /> Generate New Report
        </button>
      </div>

      {/* Toast */}
      {toast && (
        <div className="toast">
          <Check size={16} color="#10B981" />
          {toast}
        </div>
      )}
    </div>
  );
}
