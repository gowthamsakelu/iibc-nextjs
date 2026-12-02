'use client';

import React, { useEffect, useState } from 'react';

interface EvalCriterion {
  id: number;
  criterion_name: string;
  max_marks: number;
  sort_order: number;
}

interface LookupProject {
  id: number;
  code: string;
  title: string;
  tagline: string;
  lead_name: string;
  mentor_name: string | null;
  department: string;
  category: string;
  stage: string;
  registration_reference: string | null;
  pitch_deck_file: string;
  pitch_deck_url: string | null;
}

export default function FacultyEvaluationModal() {
  const [open, setOpen] = useState(false);
  const [projectIdInput, setProjectIdInput] = useState('');
  const [searching, setSearching] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [project, setProject] = useState<LookupProject | null>(null);
  const [criteria, setCriteria] = useState<EvalCriterion[]>([]);
  const [marks, setMarks] = useState<Record<number, number>>({});
  const [remarks, setRemarks] = useState('');
  const [decision, setDecision] = useState('Recommended for Approval');

  useEffect(() => {
    const win = window as unknown as Record<string, unknown>;
    const loadFromLookupData = (data: {
      project: LookupProject;
      criteria: EvalCriterion[];
      my_evaluation: {
        scores_json?: Array<{ criterion_id: number; marks_awarded: number }>;
        remarks?: string;
        review_decision?: string;
      } | null;
    }) => {
      setProject(data.project);
      const crits: EvalCriterion[] = data.criteria || [];
      setCriteria(crits);
      const initialMarks: Record<number, number> = {};
      for (const c of crits) {
        initialMarks[c.id] = 0;
      }
      if (data.my_evaluation) {
        const savedScores = Array.isArray(data.my_evaluation.scores_json) ? data.my_evaluation.scores_json : [];
        for (const s of savedScores) {
          if (s && s.criterion_id) {
            initialMarks[Number(s.criterion_id)] = Number(s.marks_awarded || 0);
          }
        }
        setRemarks(String(data.my_evaluation.remarks || ''));
        setDecision(String(data.my_evaluation.review_decision || 'Recommended for Approval'));
      } else {
        setRemarks('');
        setDecision('Recommended for Approval');
      }
      setMarks(initialMarks);
    };

    win.openFacultyEvaluationModal = (prefillProjectId?: string, preloadedData?: unknown) => {
      setOpen(true);
      setError('');
      setSuccess('');
      if (prefillProjectId) {
        setProjectIdInput(String(prefillProjectId));
      }
      if (preloadedData && typeof preloadedData === 'object' && 'project' in preloadedData) {
        loadFromLookupData(preloadedData as Parameters<typeof loadFromLookupData>[0]);
      }
    };
    const handleEvent = (ev: Event) => {
      const detail = (ev as CustomEvent)?.detail;
      setOpen(true);
      setError('');
      setSuccess('');
      if (detail?.projectId) {
        setProjectIdInput(String(detail.projectId));
      }
      if (detail?.lookupData) {
        loadFromLookupData(detail.lookupData);
      }
    };
    window.addEventListener('iibc:open-faculty-eval', handleEvent);
    return () => {
      window.removeEventListener('iibc:open-faculty-eval', handleEvent);
    };
  }, []);

  if (!open) return null;

  const maxTotal = criteria.reduce((sum, c) => sum + Number(c.max_marks || 0), 0) || 50;
  const currentTotal = criteria.reduce((sum, c) => sum + Number(marks[c.id] ?? 0), 0);

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    if (!projectIdInput.trim()) return;
    setSearching(true);
    setError('');
    setSuccess('');
    setProject(null);
    try {
      const resp = await fetch(`/api/evaluation/lookup?project_id=${encodeURIComponent(projectIdInput.trim())}`);
      const data = await resp.json();
      if (!resp.ok || !data.success) {
        setError(data.error || 'Project not found.');
        setSearching(false);
        return;
      }
      setProject(data.project);
      const crits: EvalCriterion[] = data.criteria || [];
      setCriteria(crits);

      const initialMarks: Record<number, number> = {};
      for (const c of crits) {
        initialMarks[c.id] = 0;
      }
      if (data.my_evaluation) {
        const savedScores = Array.isArray(data.my_evaluation.scores_json) ? data.my_evaluation.scores_json : [];
        for (const s of savedScores) {
          if (s && s.criterion_id) {
            initialMarks[Number(s.criterion_id)] = Number(s.marks_awarded || 0);
          }
        }
        setRemarks(String(data.my_evaluation.remarks || ''));
        setDecision(String(data.my_evaluation.review_decision || 'Recommended for Approval'));
      } else {
        setRemarks('');
        setDecision('Recommended for Approval');
      }
      setMarks(initialMarks);
    } catch {
      setError('Network error while looking up project.');
    } finally {
      setSearching(false);
    }
  }

  async function handleSubmitEvaluation(e: React.FormEvent) {
    e.preventDefault();
    if (!project) return;
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const scores = criteria.map((c) => ({
        criterion_id: c.id,
        criterion_name: c.criterion_name,
        max_marks: c.max_marks,
        marks_awarded: Number(marks[c.id] ?? 0),
      }));
      const resp = await fetch('/api/evaluation/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: project.id,
          scores,
          remarks,
          review_decision: decision,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.success) {
        setError(data.error || 'Failed to submit evaluation.');
        setSubmitting(false);
        return;
      }
      setSuccess(
        `Evaluation submitted! Your score: ${data.my_total_score}/${data.max_total}. Project average score: ${data.project_total_score}/${data.max_total}.`
      );
    } catch {
      setError('Network error while submitting marks.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(15, 23, 42, 0.55)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
      onClick={() => setOpen(false)}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '640px',
          maxHeight: '90vh',
          background: '#FFFFFF',
          borderRadius: '18px',
          boxShadow: '0 24px 60px rgba(15, 23, 42, 0.25)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            padding: '16px 20px',
            background: 'linear-gradient(135deg, #7B1113 0%, #58090B 100%)',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800 }}>Faculty Project Evaluation</h3>
            <p style={{ margin: '2px 0 0 0', fontSize: '12px', color: 'rgba(255,255,255,0.82)' }}>
              Enter a Project ID to evaluate and submit marks
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            style={{
              background: 'rgba(255,255,255,0.16)',
              border: 'none',
              color: '#FFFFFF',
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              fontSize: '18px',
              cursor: 'pointer',
            }}
          >
            &times;
          </button>
        </div>

        <div style={{ padding: '18px 20px', overflowY: 'auto', flex: 1 }}>
          <form onSubmit={handleLookup} style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
            <input
              type="text"
              value={projectIdInput}
              onChange={(e) => setProjectIdInput(e.target.value)}
              placeholder="Enter Project ID (e.g. 12 or IIBC-2026-...)"
              required
              style={{
                flex: 1,
                height: '42px',
                padding: '0 14px',
                borderRadius: '10px',
                border: '1.5px solid #CBD5E1',
                fontSize: '13.5px',
                fontWeight: 600,
              }}
            />
            <button
              type="submit"
              disabled={searching}
              style={{
                height: '42px',
                padding: '0 18px',
                borderRadius: '10px',
                border: 'none',
                background: '#7B1113',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              {searching ? 'Finding...' : 'Find Project'}
            </button>
          </form>

          {error && (
            <div style={{ padding: '10px 12px', borderRadius: '10px', background: '#FEF2F2', border: '1px solid #FECACA', color: '#B91C1C', fontSize: '12.5px', fontWeight: 600, marginBottom: '12px' }}>
              {error}
            </div>
          )}

          {success && (
            <div style={{ padding: '10px 12px', borderRadius: '10px', background: '#F0FDF4', border: '1px solid #BBF7D0', color: '#15803D', fontSize: '12.5px', fontWeight: 600, marginBottom: '12px' }}>
              {success}
            </div>
          )}

          {project && (
            <form onSubmit={handleSubmitEvaluation}>
              <div style={{ padding: '12px 14px', borderRadius: '12px', background: '#F8FAFC', border: '1px solid #E2E8F0', marginBottom: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                  <div>
                    <div style={{ fontSize: '11px', fontWeight: 800, color: '#7B1113', textTransform: 'uppercase' }}>
                      Project #{project.id} {project.registration_reference ? `• ${project.registration_reference}` : ''}
                    </div>
                    <div style={{ fontSize: '15px', fontWeight: 800, color: '#0F172A', marginTop: '2px' }}>{project.title}</div>
                    <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>
                      Lead: <strong>{project.lead_name}</strong> • Mentor: <strong>{project.mentor_name || 'Unassigned'}</strong> • {project.department}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 700 }}>Your Total</div>
                    <div style={{ fontSize: '18px', fontWeight: 800, color: '#7B1113' }}>
                      {currentTotal} / {maxTotal}
                    </div>
                  </div>
                </div>
                {project.pitch_deck_url && (
                  <div style={{ marginTop: '8px' }}>
                    <a
                      href={project.pitch_deck_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontSize: '12px', fontWeight: 700, color: '#1D4ED8', textDecoration: 'underline' }}
                    >
                      View Pitch Deck / PDF ({project.pitch_deck_file || 'Document'}) ↗
                    </a>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}>
                {criteria.map((c) => (
                  <div
                    key={c.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      padding: '8px 12px',
                      borderRadius: '10px',
                      border: '1px solid #E2E8F0',
                      background: '#FFFFFF',
                    }}
                  >
                    <div style={{ fontSize: '12.5px', fontWeight: 600, color: '#1E293B', flex: 1 }}>
                      {c.criterion_name}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <input
                        type="number"
                        min={0}
                        max={c.max_marks}
                        value={marks[c.id] ?? 0}
                        onChange={(e) => {
                          const val = Math.max(0, Math.min(c.max_marks, Number(e.target.value || 0)));
                          setMarks((prev) => ({ ...prev, [c.id]: val }));
                        }}
                        style={{
                          width: '64px',
                          height: '34px',
                          textAlign: 'center',
                          borderRadius: '8px',
                          border: '1.5px solid #CBD5E1',
                          fontWeight: 700,
                          fontSize: '13px',
                        }}
                      />
                      <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748B', minWidth: '34px' }}>
                        / {c.max_marks}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '10px', marginBottom: '14px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#1E293B', marginBottom: '4px' }}>
                    Recommendation
                  </label>
                  <select
                    value={decision}
                    onChange={(e) => setDecision(e.target.value)}
                    style={{ width: '100%', height: '38px', borderRadius: '10px', border: '1.5px solid #CBD5E1', padding: '0 10px', fontSize: '13px' }}
                  >
                    <option value="Recommended for Approval">Recommended for Approval</option>
                    <option value="Needs Revision">Needs Revision</option>
                    <option value="Not Approved">Not Approved</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: '#1E293B', marginBottom: '4px' }}>
                    Evaluation Remarks / Feedback
                  </label>
                  <textarea
                    rows={2}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Enter evaluation comments for the project mentor..."
                    style={{ width: '100%', borderRadius: '10px', border: '1.5px solid #CBD5E1', padding: '8px 10px', fontSize: '13px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                style={{
                  width: '100%',
                  height: '44px',
                  borderRadius: '12px',
                  border: 'none',
                  background: '#7B1113',
                  color: '#FFFFFF',
                  fontWeight: 800,
                  fontSize: '14px',
                  cursor: 'pointer',
                }}
              >
                {submitting ? 'Submitting Evaluation...' : `Submit Evaluation Marks (${currentTotal} / ${maxTotal})`}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
