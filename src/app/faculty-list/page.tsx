'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

interface FacultyRecord {
  id: number;
  emp_id: string;
  full_name: string;
  designation: string;
  department: string;
  specialization: string;
  experience_aum: string;
  email: string;
  contact_no: string;
  class_teacher_of: string;
  photo_data?: string;
  status: string;
  created_at: string;
}

export default function FacultyListPage() {
  const [faculty, setFaculty] = useState<FacultyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');

  useEffect(() => {
    fetchFaculty();
  }, []);

  async function fetchFaculty() {
    setLoading(true);
    try {
      const res = await fetch('/api/faculty-registration');
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setFaculty(data.data);
      }
    } catch (err) {
      console.error('Error fetching faculty:', err);
    } finally {
      setLoading(false);
    }
  }

  const filteredFaculty = faculty.filter((f) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      f.full_name?.toLowerCase().includes(q) ||
      f.emp_id?.toLowerCase().includes(q) ||
      f.email?.toLowerCase().includes(q) ||
      f.designation?.toLowerCase().includes(q) ||
      f.specialization?.toLowerCase().includes(q) ||
      f.contact_no?.toLowerCase().includes(q);

    const matchesDept = selectedDept === 'ALL' || f.department === selectedDept;

    return matchesSearch && matchesDept;
  });

  const departments = Array.from(new Set(faculty.map((f) => f.department).filter(Boolean)));

  function downloadCSV() {
    if (!faculty.length) return;
    const headers = [
      'ID',
      'Emp ID',
      'Full Name',
      'Designation',
      'Department',
      'Specialization',
      'Experience in AUM',
      'Email ID',
      'Contact No',
      'Class Teacher Of',
      'Registration Date',
    ];
    const rows = faculty.map((f) => [
      f.id,
      `"${f.emp_id || ''}"`,
      `"${f.full_name || ''}"`,
      `"${f.designation || ''}"`,
      `"${f.department || ''}"`,
      `"${f.specialization || ''}"`,
      `"${f.experience_aum || ''}"`,
      `"${f.email || ''}"`,
      `"${f.contact_no || ''}"`,
      `"${f.class_teacher_of || ''}"`,
      `"${new Date(f.created_at).toLocaleString('en-IN')}"`,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Atharva_Faculty_List_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#F8FAFC',
        fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        color: '#0F172A',
        padding: '24px 20px 60px 20px',
      }}
    >
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* Header */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '16px',
            padding: '20px 24px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
            boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <img
              src="/assets/images/atharva_university_logo.jpg"
              alt="Atharva University"
              style={{ width: '48px', height: '48px', objectFit: 'contain' }}
            />
            <div>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#D97706', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Atharva University Mumbai &bull; Administration
              </div>
              <h1 style={{ fontSize: '20px', fontWeight: 800, color: '#7B1113', margin: '2px 0 0 0' }}>
                Registered Faculty Directory ({faculty.length})
              </h1>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <button
              onClick={downloadCSV}
              disabled={faculty.length === 0}
              style={{
                background: '#FFFFFF',
                color: '#166534',
                border: '1.5px solid #BBF7D0',
                padding: '8px 16px',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: 700,
                cursor: faculty.length ? 'pointer' : 'not-allowed',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>Export CSV</span>
            </button>

            <Link
              href="/faculty-registration"
              style={{
                background: '#7B1113',
                color: '#FFFFFF',
                padding: '8px 16px',
                borderRadius: '10px',
                fontSize: '13px',
                fontWeight: 700,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span>+ Register New Faculty</span>
            </Link>
          </div>
        </div>

        {/* Filters Bar */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '14px',
            padding: '14px 18px',
            marginBottom: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
          }}
        >
          <div style={{ flex: 1, minWidth: '240px' }}>
            <input
              type="text"
              placeholder="Search by name, emp id, email, designation..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: '100%',
                height: '40px',
                padding: '0 14px',
                borderRadius: '10px',
                border: '1.5px solid #E2E8F0',
                fontSize: '13.5px',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>

          <div style={{ minWidth: '220px' }}>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              style={{
                width: '100%',
                height: '40px',
                padding: '0 12px',
                borderRadius: '10px',
                border: '1.5px solid #E2E8F0',
                fontSize: '13px',
                outline: 'none',
                background: '#FFFFFF',
                boxSizing: 'border-box',
              }}
            >
              <option value="ALL">All Departments ({faculty.length})</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={fetchFaculty}
            style={{
              height: '40px',
              padding: '0 16px',
              background: '#F1F5F9',
              border: '1px solid #CBD5E1',
              borderRadius: '10px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Refresh
          </button>
        </div>

        {/* Faculty Table / List */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '16px',
            overflow: 'hidden',
            boxShadow: '0 2px 12px rgba(15, 23, 42, 0.03)',
          }}
        >
          {loading ? (
            <div style={{ padding: '60px 20px', textAlign: 'center', color: '#64748B' }}>
              Loading registered faculty from database...
            </div>
          ) : filteredFaculty.length === 0 ? (
            <div style={{ padding: '60px 20px', textAlign: 'center' }}>
              <div style={{ fontSize: '16px', fontWeight: 700, color: '#334155' }}>No faculty found</div>
              <div style={{ fontSize: '13px', color: '#94A3B8', marginTop: '6px' }}>
                {search || selectedDept !== 'ALL'
                  ? 'Try adjusting your search filters.'
                  : 'No faculty registrations recorded yet.'}
              </div>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
                <thead>
                  <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#475569' }}>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Faculty</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Emp ID</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Designation</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Department</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Specialization</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Exp. in AUM</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Contact Info</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Class Teacher</th>
                    <th style={{ padding: '12px 16px', fontWeight: 700 }}>Registered</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFaculty.map((f, i) => (
                    <tr
                      key={f.id}
                      style={{
                        borderBottom: i === filteredFaculty.length - 1 ? 'none' : '1px solid #F1F5F9',
                        transition: 'background 0.15s ease',
                      }}
                    >
                      {/* Photo & Name */}
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          {f.photo_data ? (
                            <img
                              src={f.photo_data}
                              alt={f.full_name}
                              style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '50%',
                                objectFit: 'cover',
                                border: '1.5px solid #CBD5E1',
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: '40px',
                                height: '40px',
                                borderRadius: '50%',
                                background: '#7B1113',
                                color: '#FFFFFF',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 700,
                                fontSize: '13px',
                              }}
                            >
                              {f.full_name?.charAt(0) || 'F'}
                            </div>
                          )}
                          <div>
                            <div style={{ fontWeight: 700, color: '#0F172A' }}>{f.full_name}</div>
                            <div style={{ fontSize: '11.5px', color: '#64748B' }}>#{f.id}</div>
                          </div>
                        </div>
                      </td>

                      {/* Emp ID */}
                      <td style={{ padding: '14px 16px', fontWeight: 700, color: '#7B1113' }}>
                        {f.emp_id || '—'}
                      </td>

                      {/* Designation */}
                      <td style={{ padding: '14px 16px', fontWeight: 600, color: '#1E293B' }}>
                        {f.designation || '—'}
                      </td>

                      {/* Department */}
                      <td style={{ padding: '14px 16px', color: '#334155' }}>
                        {f.department || '—'}
                      </td>

                      {/* Specialization */}
                      <td style={{ padding: '14px 16px' }}>
                        {f.specialization ? (
                          <span
                            style={{
                              background: '#FEF3C7',
                              color: '#92400E',
                              padding: '3px 8px',
                              borderRadius: '6px',
                              fontWeight: 600,
                              fontSize: '11.5px',
                            }}
                          >
                            {f.specialization}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>

                      {/* Exp */}
                      <td style={{ padding: '14px 16px', color: '#475569' }}>
                        {f.experience_aum || '—'}
                      </td>

                      {/* Contact */}
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ color: '#0F172A', fontWeight: 500 }}>{f.email}</div>
                        <div style={{ color: '#64748B', fontSize: '12px' }}>{f.contact_no}</div>
                      </td>

                      {/* Class Teacher */}
                      <td style={{ padding: '14px 16px', color: '#475569' }}>
                        {f.class_teacher_of || '—'}
                      </td>

                      {/* Date */}
                      <td style={{ padding: '14px 16px', color: '#94A3B8', fontSize: '12px' }}>
                        {new Date(f.created_at).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
