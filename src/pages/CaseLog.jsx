import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FolderOpen, Search, Trash2, Eye, Calendar, MapPin,
  AlertCircle, FilePlus
} from 'lucide-react';
import { loadCases, deleteCase } from '../utils/localStorage';
import { useApp } from '../context/AppContext';

const CRIME_TYPES = [
  'All', 'Theft', 'Assault', 'Cybercrime', 'Fraud', 'Murder',
  'Kidnapping', 'Domestic Violence', 'Robbery', 'Other',
];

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

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
  } catch { return iso; }
}

export default function CaseLog() {
  const navigate = useNavigate();
  const { setCurrentReport, setFormData } = useApp();
  const [cases, setCases] = useState([]);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('All');
  const [confirmDelete, setConfirmDelete] = useState(null);

  const reload = useCallback(() => setCases(loadCases()), []);
  useEffect(() => { reload(); }, [reload]);

  const filtered = cases.filter((c) => {
    const matchSearch =
      !search ||
      c.crimeType?.toLowerCase().includes(search.toLowerCase()) ||
      c.district?.toLowerCase().includes(search.toLowerCase()) ||
      c.caseRef?.toLowerCase().includes(search.toLowerCase()) ||
      c.date?.includes(search);
    const matchType = filterType === 'All' || c.crimeType === filterType;
    return matchSearch && matchType;
  });

  const handleView = (c) => {
    setCurrentReport(c.report);
    setFormData({ crimeType: c.crimeType, date: c.date, district: c.district });
    navigate('/report');
  };

  const handleDelete = (id) => {
    deleteCase(id);
    reload();
    setConfirmDelete(null);
  };

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h1 style={{ fontSize: 32, marginBottom: 4 }}>Case Log</h1>
            <p style={{ color: '#94A3B8', fontSize: 14 }}>
              {cases.length} case{cases.length !== 1 ? 's' : ''} saved locally · All data stored on this device only
            </p>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => navigate('/form')}
          >
            <FilePlus size={16} /> New Report
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20, padding: '16px 20px' }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Search */}
          <div className="search-wrapper" style={{ flex: 1, minWidth: 200 }}>
            <Search size={15} className="search-icon" />
            <input
              type="text"
              className="form-input"
              placeholder="Search by case ref, crime type, district..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Crime Type Filter */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {CRIME_TYPES.map((t) => (
              <button
                key={t}
                onClick={() => setFilterType(t)}
                style={{
                  padding: '5px 12px',
                  borderRadius: 20,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  border: `1px solid ${filterType === t ? (crimeColors[t] || '#3B82F6') : '#1E3A5F'}`,
                  background: filterType === t ? `${crimeColors[t] || '#3B82F6'}20` : 'transparent',
                  color: filterType === t ? (crimeColors[t] || '#3B82F6') : '#64748B',
                  transition: 'all 0.15s',
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#4A5568' }}>
            <FolderOpen size={48} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
            <p style={{ fontSize: 16, fontFamily: "'Rajdhani', sans-serif", marginBottom: 6 }}>
              {cases.length === 0 ? 'No cases saved yet' : 'No cases match your search'}
            </p>
            <p style={{ fontSize: 13 }}>
              {cases.length === 0
                ? 'Generate your first incident report to populate the case log.'
                : 'Try adjusting your search or filter criteria.'}
            </p>
            {cases.length === 0 && (
              <button
                className="btn btn-primary"
                style={{ marginTop: 20 }}
                onClick={() => navigate('/form')}
              >
                <FilePlus size={16} /> Create First Report
              </button>
            )}
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Case Reference</th>
                <th>Crime Type</th>
                <th>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Calendar size={12} /> Date
                  </span>
                </th>
                <th>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <MapPin size={12} /> District
                  </span>
                </th>
                <th>Saved At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, idx) => (
                <tr key={c.id}>
                  <td style={{ color: '#4A5568', fontSize: 12 }}>{idx + 1}</td>
                  <td>
                    <span style={{
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 12, color: '#3B82F6',
                    }}>
                      {c.caseRef}
                    </span>
                  </td>
                  <td>
                    <span style={{
                      display: 'inline-block',
                      padding: '2px 10px', borderRadius: 12,
                      fontSize: 12, fontWeight: 600,
                      background: `${crimeColors[c.crimeType] || '#6B7280'}20`,
                      color: crimeColors[c.crimeType] || '#6B7280',
                      border: `1px solid ${crimeColors[c.crimeType] || '#6B7280'}40`,
                    }}>
                      {c.crimeType}
                    </span>
                  </td>
                  <td style={{ color: '#94A3B8', fontSize: 13 }}>{c.date}</td>
                  <td style={{ color: '#94A3B8', fontSize: 13 }}>{c.district || '—'}</td>
                  <td style={{ color: '#64748B', fontSize: 12 }}>{formatDate(c.savedAt)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        className="btn btn-outline"
                        style={{ fontSize: 12, padding: '5px 12px' }}
                        onClick={() => handleView(c)}
                      >
                        <Eye size={13} /> View
                      </button>
                      {confirmDelete === c.id ? (
                        <div style={{ display: 'flex', gap: 4 }}>
                          <button
                            className="btn btn-danger"
                            style={{ fontSize: 11, padding: '5px 10px' }}
                            onClick={() => handleDelete(c.id)}
                          >
                            Confirm
                          </button>
                          <button
                            className="btn btn-outline"
                            style={{ fontSize: 11, padding: '5px 10px' }}
                            onClick={() => setConfirmDelete(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          className="btn btn-danger"
                          style={{ fontSize: 12, padding: '5px 12px' }}
                          onClick={() => setConfirmDelete(c.id)}
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Warning */}
      <div style={{
        marginTop: 20,
        display: 'flex', alignItems: 'flex-start', gap: 10,
        padding: '12px 16px',
        background: 'rgba(245,158,11,0.06)',
        border: '1px solid rgba(245,158,11,0.25)',
        borderRadius: 8,
      }}>
        <AlertCircle size={14} color="#F59E0B" style={{ marginTop: 1, flexShrink: 0 }} />
        <span style={{ fontSize: 12, color: '#92400E' }}>
          Cases are stored in browser localStorage only. Clearing browser data will delete all saved cases. For persistent storage, export reports as PDF.
        </span>
      </div>
    </div>
  );
}
