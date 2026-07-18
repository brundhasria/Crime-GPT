import { NavLink } from 'react-router-dom';
import {
  Shield, LayoutDashboard, FilePlus, FolderOpen, Zap
} from 'lucide-react';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/form', icon: FilePlus, label: 'New Report' },
  { to: '/case-log', icon: FolderOpen, label: 'Case Log' },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <div style={{
            width: 40, height: 40,
            background: 'linear-gradient(135deg, #1E40AF, #3B82F6)',
            borderRadius: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 0 20px rgba(59,130,246,0.4)',
          }}>
            <Shield size={22} color="#fff" />
          </div>
          <div>
            <div style={{
              fontFamily: "'Rajdhani', sans-serif",
              fontWeight: 700,
              fontSize: 22,
              letterSpacing: '0.1em',
              color: '#E2E8F0',
              lineHeight: 1,
            }}>
              Crime<span style={{ color: '#3B82F6' }}>GPT</span>
            </div>
            <div style={{ fontSize: 10, color: '#4A5568', letterSpacing: '0.15em', marginTop: 2 }}>
              KANAD S.H.I.E.L.D.
            </div>
          </div>
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          background: 'rgba(16,185,129,0.1)',
          border: '1px solid rgba(16,185,129,0.3)',
          borderRadius: 6,
          padding: '4px 10px',
          marginTop: 10,
        }}>
          <div style={{
            width: 6, height: 6, borderRadius: '50%',
            background: '#10B981',
            boxShadow: '0 0 6px #10B981',
            animation: 'pulse-glow 2s ease-in-out infinite',
          }} />
          <span style={{ fontSize: 11, color: '#34D399', fontWeight: 600, letterSpacing: '0.08em' }}>
            SYSTEM ONLINE
          </span>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1 }}>
        <div style={{ padding: '0 12px 8px', fontSize: 10, color: '#4A5568', fontWeight: 700, letterSpacing: '0.15em', textTransform: 'uppercase' }}>
          Navigation
        </div>
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div style={{
        margin: '0 12px',
        padding: '14px',
        background: 'rgba(30,64,175,0.1)',
        border: '1px solid rgba(30,64,175,0.25)',
        borderRadius: 8,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          <Zap size={14} color="#3B82F6" />
          <span style={{ fontSize: 12, fontWeight: 700, color: '#3B82F6', letterSpacing: '0.06em' }}>
            AI MODEL ACTIVE
          </span>
        </div>
        <div style={{ fontSize: 11, color: '#64748B', lineHeight: 1.5 }}>
          Gemini Flash (Latest)<br />
          BNS 2023 · BNSS 2023 · BSA 2023
        </div>
      </div>

      <div style={{ marginTop: 16, padding: '0 20px', fontSize: 10, color: '#334155', textAlign: 'center', lineHeight: 1.5 }}>
        Hackathon 2026 · Solo Developer
      </div>
    </aside>
  );
}
