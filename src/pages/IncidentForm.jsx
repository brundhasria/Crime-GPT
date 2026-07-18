import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText, User, UserX, AlignLeft, Eye, StickyNote,
  ChevronRight, Loader2, Shield, Zap
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { generateReport } from '../services/geminiApi';

const CRIME_TYPES = [
  'Theft', 'Assault', 'Cybercrime', 'Fraud', 'Murder',
  'Kidnapping', 'Domestic Violence', 'Robbery', 'Other',
];

const DEMO_DATA = {
  crimeType: 'Cybercrime',
  date: '2026-06-20',
  time: '14:30',
  location: '45, Rajiv Gandhi Nagar, Sector 12, Bengaluru - 560001',
  policeStation: 'Indiranagar Police Station',
  district: 'Bengaluru Urban',
  complainantName: 'Ramesh Kumar',
  complainantAge: '42',
  complainantGender: 'Male',
  complainantAddress: '45, Rajiv Gandhi Nagar, Bengaluru - 560001',
  complainantContact: '9876543210',
  suspectName: 'Unknown',
  suspectDescription: 'Unknown caller, likely operating through a VoIP number',
  suspectAddress: 'Unknown',
  accusedCount: '1',
  incidentDescription: 'The complainant states that on June 20, 2026, at approximately 2:30 PM, he received a phone call from an unknown number claiming to be from the SBI Bank fraud department. The caller convinced the complainant to install a remote access application named "AnyDesk" on his mobile phone. After installation, the accused remotely accessed the complainant\'s banking application and transferred Rs. 1,85,000 from his savings account (SBI A/C No: XXXX4521) to an unknown account. The complainant realised the fraud only after receiving SMS alerts and immediately called the bank\'s helpline. The bank confirmed the unauthorized transactions.',
  witnesses: 'None present at time of incident',
  additionalNotes: 'Complainant has provided bank transaction screenshots and call recording. Immediate action required to trace and freeze the destination account.',
};

const sections = [
  { id: 'A', icon: FileText, label: 'Incident Details', color: '#3B82F6' },
  { id: 'B', icon: User, label: 'Complainant Details', color: '#10B981' },
  { id: 'C', icon: UserX, label: 'Suspect / Accused', color: '#EF4444' },
  { id: 'D', icon: AlignLeft, label: 'Incident Description', color: '#F59E0B' },
  { id: 'E', icon: Eye, label: 'Witnesses', color: '#8B5CF6' },
  { id: 'F', icon: StickyNote, label: 'Additional Notes', color: '#6B7280' },
];

function SectionHeader({ id, icon: Icon, label, color }) {
  return (
    <div className="section-header">
      <div style={{
        width: 32, height: 32,
        background: `${color}20`,
        border: `1px solid ${color}50`,
        borderRadius: 8,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon size={16} color={color} />
      </div>
      <h3>Section {id} — {label}</h3>
    </div>
  );
}

export default function IncidentForm() {
  const navigate = useNavigate();
  const { setCurrentReport, setFormData: setGlobalFormData, setIsGenerating } = useApp();

  const [formData, setFormData] = useState({
    crimeType: '', date: '', time: '', location: '',
    policeStation: '', district: '',
    complainantName: '', complainantAge: '', complainantGender: '',
    complainantAddress: '', complainantContact: '',
    suspectName: '', suspectDescription: '', suspectAddress: '', accusedCount: '',
    incidentDescription: '',
    witnesses: '',
    additionalNotes: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const update = (field) => (e) => setFormData((prev) => ({ ...prev, [field]: e.target.value }));

  const loadDemo = () => setFormData(DEMO_DATA);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.crimeType || !formData.incidentDescription || !formData.date) {
      setError('Please fill in at minimum: Crime Type, Date, and Incident Description.');
      return;
    }
    setError('');
    setLoading(true);
    setIsGenerating(true);
    try {
      const report = await generateReport(formData);
      setGlobalFormData(formData);
      setCurrentReport(report);
      navigate('/report');
    } catch (err) {
      setError(err.message || 'Failed to generate report. Please check your API key and try again.');
    } finally {
      setLoading(false);
      setIsGenerating(false);
    }
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      {/* Page Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h1 style={{ fontSize: 32, marginBottom: 6 }}>New Incident Report</h1>
            <p style={{ color: '#94A3B8', fontSize: 14 }}>
              Complete all sections below and click Generate to produce a full CrimeGPT analysis.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-outline"
            onClick={loadDemo}
            style={{ flexShrink: 0 }}
          >
            <Zap size={15} />
            Load Demo Data
          </button>
        </div>

        {/* Section Overview Pills */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 16 }}>
          {sections.map(({ id, label, color }) => (
            <a key={id} href={`#section-${id}`} style={{ textDecoration: 'none' }}>
              <span style={{
                display: 'inline-block',
                padding: '3px 12px',
                borderRadius: 20,
                fontSize: 12,
                fontWeight: 600,
                background: `${color}15`,
                color: color,
                border: `1px solid ${color}40`,
                cursor: 'pointer',
              }}>
                {id}. {label}
              </span>
            </a>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* ─── Section A: Incident Details ─── */}
        <div className="card" id="section-A">
          <SectionHeader id="A" icon={FileText} label="Incident Details" color="#3B82F6" />
          <div className="grid-2" style={{ gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Crime Type *</label>
              <select className="form-select" value={formData.crimeType} onChange={update('crimeType')} required>
                <option value="">Select crime type...</option>
                {CRIME_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Date of Incident *</label>
              <input type="date" className="form-input" value={formData.date} onChange={update('date')} required />
            </div>
            <div className="form-group">
              <label className="form-label">Time of Incident</label>
              <input type="time" className="form-input" value={formData.time} onChange={update('time')} />
            </div>
            <div className="form-group">
              <label className="form-label">Location / Address</label>
              <input type="text" className="form-input" placeholder="Full address of incident..." value={formData.location} onChange={update('location')} />
            </div>
            <div className="form-group">
              <label className="form-label">Police Station Jurisdiction</label>
              <input type="text" className="form-input" placeholder="e.g. Indiranagar Police Station" value={formData.policeStation} onChange={update('policeStation')} />
            </div>
            <div className="form-group">
              <label className="form-label">District</label>
              <input type="text" className="form-input" placeholder="e.g. Bengaluru Urban" value={formData.district} onChange={update('district')} />
            </div>
          </div>
        </div>

        {/* ─── Section B: Complainant ─── */}
        <div className="card" id="section-B">
          <SectionHeader id="B" icon={User} label="Complainant Details" color="#10B981" />
          <div className="grid-2" style={{ gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input type="text" className="form-input" placeholder="Complainant's full name" value={formData.complainantName} onChange={update('complainantName')} />
            </div>
            <div className="form-group">
              <label className="form-label">Age</label>
              <input type="number" className="form-input" placeholder="Age" min={1} max={120} value={formData.complainantAge} onChange={update('complainantAge')} />
            </div>
            <div className="form-group">
              <label className="form-label">Gender</label>
              <select className="form-select" value={formData.complainantGender} onChange={update('complainantGender')}>
                <option value="">Select...</option>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Contact Number</label>
              <input type="tel" className="form-input" placeholder="10-digit mobile number" value={formData.complainantContact} onChange={update('complainantContact')} />
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label className="form-label">Address</label>
              <input type="text" className="form-input" placeholder="Complainant's full address" value={formData.complainantAddress} onChange={update('complainantAddress')} />
            </div>
          </div>
        </div>

        {/* ─── Section C: Suspect ─── */}
        <div className="card" id="section-C">
          <SectionHeader id="C" icon={UserX} label="Suspect / Accused Details" color="#EF4444" />
          <div className="grid-2" style={{ gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Name (if known)</label>
              <input type="text" className="form-input" placeholder="Accused name or UNKNOWN" value={formData.suspectName} onChange={update('suspectName')} />
            </div>
            <div className="form-group">
              <label className="form-label">Number of Accused</label>
              <input type="number" className="form-input" placeholder="1" min={1} value={formData.accusedCount} onChange={update('accusedCount')} />
            </div>
            <div className="form-group">
              <label className="form-label">Physical Description</label>
              <input type="text" className="form-input" placeholder="Height, build, distinguishing features..." value={formData.suspectDescription} onChange={update('suspectDescription')} />
            </div>
            <div className="form-group">
              <label className="form-label">Known Address</label>
              <input type="text" className="form-input" placeholder="Suspect's address if known" value={formData.suspectAddress} onChange={update('suspectAddress')} />
            </div>
          </div>
        </div>

        {/* ─── Section D: Incident Description ─── */}
        <div className="card" id="section-D">
          <SectionHeader id="D" icon={AlignLeft} label="Incident Description" color="#F59E0B" />
          <div className="form-group">
            <label className="form-label">Describe the incident in detail *</label>
            <textarea
              className="form-textarea"
              style={{ minHeight: 160, fontFamily: "'Inter', sans-serif" }}
              placeholder="Provide a complete, chronological account of the incident. Include: what happened, when exactly, how it happened, sequence of events, any threats made, valuables taken, injuries sustained, etc."
              value={formData.incidentDescription}
              onChange={update('incidentDescription')}
              required
            />
            <div style={{ fontSize: 11, color: '#4A5568', marginTop: 4 }}>
              {formData.incidentDescription.length} characters — recommended: 200+ for best AI output
            </div>
          </div>
        </div>

        {/* ─── Section E: Witnesses ─── */}
        <div className="card" id="section-E">
          <SectionHeader id="E" icon={Eye} label="Witnesses" color="#8B5CF6" />
          <div className="form-group">
            <label className="form-label">Witness names and contact details</label>
            <textarea
              className="form-textarea"
              style={{ minHeight: 80 }}
              placeholder="List any witnesses with their names, contact numbers, and relationship to the incident..."
              value={formData.witnesses}
              onChange={update('witnesses')}
            />
          </div>
        </div>

        {/* ─── Section F: Additional Notes ─── */}
        <div className="card" id="section-F">
          <SectionHeader id="F" icon={StickyNote} label="Additional Notes" color="#6B7280" />
          <div className="form-group">
            <label className="form-label">Investigating Officer Remarks</label>
            <textarea
              className="form-textarea"
              style={{ minHeight: 80 }}
              placeholder="Any additional observations, evidence found at scene, officer's initial assessment..."
              value={formData.additionalNotes}
              onChange={update('additionalNotes')}
            />
          </div>
        </div>

        {/* Error */}
        {error && (
          <div style={{
            background: 'rgba(239,68,68,0.08)',
            border: '1px solid rgba(239,68,68,0.35)',
            borderRadius: 8,
            padding: '14px 18px',
            color: '#FCA5A5',
            fontSize: 14,
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
          }}>
            <Shield size={16} style={{ marginTop: 1, flexShrink: 0 }} />
            {error}
          </div>
        )}

        {/* Submit */}
        <div style={{ paddingBottom: 40 }}>
          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 size={20} className="spin" />
                Generating CrimeGPT Report — Please Wait...
              </>
            ) : (
              <>
                Generate CrimeGPT Report
                <ChevronRight size={18} />
              </>
            )}
          </button>
          {loading && (
            <p style={{ textAlign: 'center', fontSize: 12, color: '#4A5568', marginTop: 10 }}>
              Gemini AI is analysing the incident and drafting legal sections. This may take 15–30 seconds.
            </p>
          )}
        </div>
      </form>
    </div>
  );
}
