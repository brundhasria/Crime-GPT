import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Shield, FilePlus, TrendingUp, BookOpen, Clock, ChevronRight, BarChart2, AlertTriangle
} from 'lucide-react';
import { loadCases } from '../utils/localStorage';

const crimeColors = {
  Theft: '#F59E0B',
  Assault: '#EF4444',
  Cybercrime: '#8B5CF6',
  Fraud: '#F97316',
  Murder: '#DC2626',
  Kidnapping: '#7C3AED',
  'Domestic Violence': '#DB2777',
  Robbery: '#D97706',
  Other: '#6B7280',
};

function getTopCrimeType(cases) {
  if (!cases.length) return 'N/A';
  const counts = {};
  cases.forEach((c) => { counts[c.crimeType] = (counts[c.crimeType] || 0) + 1; });
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
    });
  } catch { return iso; }
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [cases, setCases] = useState([]);

  useEffect(() => {
    setCases(loadCases());
  }, []);

  const recentCases = cases.slice(0, 5);
  const topCrime = getTopCrimeType(cases);

  const stats = [
    {
      icon: BarChart2,
      label: 'Total FIRs Generated',
      value: cases.length,
      color: '#3B82F6',
      bg: 'rgba(59,130,246,0.15)',
    },
    {
      icon: TrendingUp,
      label: 'Most Common Crime',
      value: topCrime,
      color: '#F59E0B',
      bg: 'rgba(245,158,11,0.15)',
    },
    {
      icon: BookOpen,
      label: 'Legal Framework',
      value: 'BNS 2023',
      color: '#10B981',
      bg: 'rgba(16,185,129,0.15)',
    },
    {
      icon: Shield,
      label: 'AI Model',
      value: 'Gemini Flash (Latest)',
      color: '#8B5CF6',
      bg: 'rgba(139,92,246,0.15)',
    },
  ];

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg, #0D1B3E 0%, #112240 50%, #0D1B3E 100%)',
        border: '1px solid #1E3A5F',
        borderRadius: 12,
        padding: '40px 40px 36px',
        marginBottom: 28,
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Background glow */}
        <div style={{
          position: 'absolute', top: -60, right: -60,
          width: 300, height: 300,
          background: 'radial-gradient(circle, rgba(59,130,246,0.12) 0%, transparent 70%)',
          borderRadius: '50%',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', bottom: -40, left: 100,
          width: 200, height: 200,
          background: 'radial-gradient(circle, rgba(30,64,175,0.1) 0%, transparent 70%)',
          borderRadius: '50%',
          pointerEvents: 'none',
        }} />

        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', position: 'relative' }}>
          <div>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              background: 'rgba(59,130,246,0.1)',
              border: '1px solid rgba(59,130,246,0.3)',
              borderRadius: 20,
              padding: '4px 14px',
              marginBottom: 16,
            }}>
              <Shield size={12} color="#3B82F6" />
              <span style={{ fontSize: 11, color: '#3B82F6', fontWeight: 700, letterSpacing: '0.1em' }}>
                KANAD S.H.I.E.L.D. CYBERSECURITY HACKATHON 2026
              </span>
            </div>

            <h1 style={{
              fontFamily: "'Rajdhani', sans-serif",
              fontSize: 42,
              fontWeight: 700,
              color: '#E2E8F0',
              lineHeight: 1.1,
              marginBottom: 10,
              letterSpacing: '0.04em',
            }}>
              Crime<span style={{ color: '#3B82F6' }}>GPT</span>
            </h1>

            <p style={{
              fontSize: 16,
              color: '#94A3B8',
              maxWidth: 480,
              lineHeight: 1.6,
              marginBottom: 28,
            }}>
              AI-Powered Legal Intelligence for Indian Police — automate FIR drafting,
              BNS/IPC section identification, and case intelligence reporting.
            </p>

            <button
              className="btn btn-primary"
              style={{ fontSize: 15, padding: '12px 28px' }}
              onClick={() => navigate('/form')}
            >
              <FilePlus size={18} />
              + New Incident Report
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
            {['BNS 2023', 'BNSS 2023', 'BSA 2023', 'IPC Fallback'].map((tag) => (
              <span key={tag} className="section-badge">{tag}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid-4" style={{ marginBottom: 28 }}>
        {stats.map(({ icon: Icon, label, value, color, bg }) => (
          <div key={label} className="stat-card">
            <div className="stat-icon" style={{ background: bg }}>
              <Icon size={22} color={color} />
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>
                {label}
              </div>
              <div style={{ fontSize: 20, fontFamily: "'Rajdhani', sans-serif", fontWeight: 700, color: '#E2E8F0' }}>
                {value}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Cases */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div className="section-header" style={{ marginBottom: 0, border: 'none', paddingBottom: 0 }}>
            <Clock size={18} color="#3B82F6" />
            <h3>Recent Cases</h3>
          </div>
          {cases.length > 0 && (
            <button
              className="btn btn-outline"
              style={{ fontSize: 13, padding: '7px 16px' }}
              onClick={() => navigate('/case-log')}
            >
              View All <ChevronRight size={14} />
            </button>
          )}
        </div>

        {recentCases.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '48px 20px',
            color: '#4A5568',
          }}>
            <AlertTriangle size={40} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
            <p style={{ fontSize: 16, fontFamily: "'Rajdhani', sans-serif", marginBottom: 6 }}>No cases generated yet</p>
            <p style={{ fontSize: 13 }}>Fill out an incident report to generate your first CrimeGPT analysis.</p>
            <button
              className="btn btn-primary"
              style={{ marginTop: 20 }}
              onClick={() => navigate('/form')}
            >
              <FilePlus size={16} /> Start First Report
            </button>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Case Reference</th>
                <th>Crime Type</th>
                <th>Date</th>
                <th>District</th>
                <th>Saved</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {recentCases.map((c) => (
                <tr key={c.id}>
                  <td>
                    <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: '#3B82F6' }}>
                      {c.caseRef}
                    </span>
                  </td>
                  <td>
                    <span style={{
                      display: 'inline-block',
                      padding: '2px 10px',
                      borderRadius: 12,
                      fontSize: 12,
                      fontWeight: 600,
                      background: `${crimeColors[c.crimeType] || '#6B7280'}20`,
                      color: crimeColors[c.crimeType] || '#6B7280',
                      border: `1px solid ${crimeColors[c.crimeType] || '#6B7280'}40`,
                    }}>
                      {c.crimeType}
                    </span>
                  </td>
                  <td style={{ color: '#94A3B8' }}>{c.date}</td>
                  <td style={{ color: '#94A3B8' }}>{c.district}</td>
                  <td style={{ color: '#64748B', fontSize: 12 }}>{formatDate(c.savedAt)}</td>
                  <td>
                    <button
                      className="btn btn-outline"
                      style={{ fontSize: 12, padding: '5px 12px' }}
                      onClick={() => navigate('/case-log')}
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Demo Tip */}
      <div style={{
        marginTop: 24,
        background: 'rgba(139,92,246,0.06)',
        border: '1px solid rgba(139,92,246,0.25)',
        borderRadius: 8,
        padding: '14px 20px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: 12,
      }}>
        <Shield size={16} color="#8B5CF6" style={{ marginTop: 1, flexShrink: 0 }} />
        <div style={{ fontSize: 13, color: '#A78BFA', lineHeight: 1.5 }}>
          <strong style={{ color: '#C4B5FD' }}>Demo Tip:</strong> Use the <em>Cybercrime / Fraud</em> preset
          to quickly showcase AI-generated FIR drafts, BNS 2023 legal sections, and the evidence checklist to hackathon judges.
        </div>
      </div>
    </div>
  );
}
