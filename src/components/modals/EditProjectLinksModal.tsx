'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

export interface EditProjectLinksModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: number;
  initialGithubUrl?: string;
  initialDemoUrl?: string;
  onSaved?: (project: Record<string, unknown>) => void;
}

export default function EditProjectLinksModal({
  isOpen,
  onClose,
  projectId,
  initialGithubUrl = '',
  initialDemoUrl = '',
  onSaved,
}: EditProjectLinksModalProps) {
  const [githubUrl, setGithubUrl] = useState(initialGithubUrl);
  const [demoUrl, setDemoUrl] = useState(initialDemoUrl);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setGithubUrl(initialGithubUrl || '');
      setDemoUrl(initialDemoUrl || '');
      setError('');
    }
  }, [isOpen, initialGithubUrl, initialDemoUrl]);

  if (!isOpen || typeof document === 'undefined') return null;

  const normalizeOptionalUrl = (raw: string) => {
    const val = raw.trim();
    if (!val) return '';
    return /^https?:\/\//i.test(val) ? val : `https://${val}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectId) return;
    setSaving(true);
    setError('');
    try {
      const payload = {
        github_url: normalizeOptionalUrl(githubUrl),
        demo_url: normalizeOptionalUrl(demoUrl),
      };
      const res = await fetch(`/api/projects/${projectId}/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        setError(json?.error || 'Failed to update links. Please try again.');
        setSaving(false);
        return;
      }

      const updatedProj = json.project || payload;
      const win = window as unknown as {
        DesktopApp?: {
          activeProjectId?: number;
          activeProjectData?: Record<string, unknown>;
          activeTeam?: unknown[];
          _projectDetailCache?: Map<number, unknown>;
          renderOverviewTab?: (p: Record<string, unknown>, t?: unknown[]) => void;
          showToast?: (m: string) => void;
        };
        currentProject?: Record<string, unknown>;
        mobileProjectDetailCache?: Map<number, unknown>;
        renderOverviewTab?: (p: Record<string, unknown>) => void;
        showToast?: (m: string) => void;
      };

      if (win.DesktopApp) {
        win.DesktopApp._projectDetailCache?.delete(Number(projectId));
        if (Number(win.DesktopApp.activeProjectId) === Number(projectId) && win.DesktopApp.activeProjectData) {
          const mergedDesktop: Record<string, unknown> = { ...win.DesktopApp.activeProjectData, ...updatedProj };
          win.DesktopApp.activeProjectData = mergedDesktop;
          win.DesktopApp.renderOverviewTab?.(mergedDesktop, win.DesktopApp.activeTeam);
        }
        win.DesktopApp.showToast?.('Repository & demo links updated!');
      }

      if (win.currentProject && Number(win.currentProject.id) === Number(projectId)) {
        win.mobileProjectDetailCache?.delete(Number(projectId));
        const mergedMobile: Record<string, unknown> = { ...win.currentProject, ...updatedProj };
        win.currentProject = mergedMobile;
        win.renderOverviewTab?.(mergedMobile);
        win.showToast?.('Repository & demo links updated!');
      }

      onSaved?.(updatedProj);
      setSaving(false);
      onClose();
    } catch {
      setError('Network error while saving links.');
      setSaving(false);
    }
  };

  return createPortal(
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100000,
        background: 'rgba(15, 23, 42, 0.48)',
        backdropFilter: 'blur(2px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '440px',
          background: '#FFFFFF',
          borderRadius: '16px',
          border: '1px solid #E2E8F0',
          boxShadow: '0 20px 50px rgba(15, 23, 42, 0.22)',
          overflow: 'hidden',
          fontFamily: 'inherit',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 18px',
            borderBottom: '1px solid #F1F5F9',
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 800, color: '#0F172A' }}>
              Edit Repository &amp; Demo Links
            </h3>
            <p style={{ margin: '2px 0 0', fontSize: '11.5px', color: '#64748B' }}>
              Both links are optional. Leave blank to clear.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            style={{
              width: '28px',
              height: '28px',
              borderRadius: '8px',
              border: '1px solid #E2E8F0',
              background: '#F8FAFC',
              color: '#475569',
              fontSize: '16px',
              lineHeight: 1,
              cursor: 'pointer',
            }}
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {error && (
            <div
              style={{
                padding: '8px 10px',
                borderRadius: '8px',
                background: '#FEF2F2',
                border: '1px solid #FECACA',
                color: '#B91C1C',
                fontSize: '12px',
                fontWeight: 600,
              }}
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="modalEditGithubUrl"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '12px',
                fontWeight: 700,
                color: '#0F172A',
                marginBottom: '6px',
              }}
            >
              <span>GitHub Link</span>
              <span style={{ fontSize: '10.5px', fontWeight: 600, color: '#64748B' }}>Optional</span>
            </label>
            <input
              id="modalEditGithubUrl"
              type="text"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
              placeholder="https://github.com/username/repository"
              style={{
                width: '100%',
                height: '38px',
                padding: '0 12px',
                borderRadius: '9px',
                border: '1px solid #CBD5E1',
                fontSize: '12.5px',
                color: '#0F172A',
                background: '#FFFFFF',
                boxSizing: 'border-box',
                outline: 'none',
              }}
            />
          </div>

          <div>
            <label
              htmlFor="modalEditDemoUrl"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '12px',
                fontWeight: 700,
                color: '#0F172A',
                marginBottom: '6px',
              }}
            >
              <span>Demo Link</span>
              <span style={{ fontSize: '10.5px', fontWeight: 600, color: '#64748B' }}>Optional</span>
            </label>
            <input
              id="modalEditDemoUrl"
              type="text"
              value={demoUrl}
              onChange={(e) => setDemoUrl(e.target.value)}
              placeholder="https://your-live-demo.com"
              style={{
                width: '100%',
                height: '38px',
                padding: '0 12px',
                borderRadius: '9px',
                border: '1px solid #CBD5E1',
                fontSize: '12.5px',
                color: '#0F172A',
                background: '#FFFFFF',
                boxSizing: 'border-box',
                outline: 'none',
              }}
            />
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              gap: '8px',
              paddingTop: '8px',
              borderTop: '1px solid #F1F5F9',
            }}
          >
            <button
              type="button"
              onClick={onClose}
              style={{
                height: '36px',
                padding: '0 16px',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: '#475569',
                fontSize: '12.5px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              style={{
                height: '36px',
                padding: '0 16px',
                borderRadius: '8px',
                border: 'none',
                background: '#7B1113',
                color: '#FFFFFF',
                fontSize: '12.5px',
                fontWeight: 700,
                cursor: saving ? 'not-allowed' : 'pointer',
                opacity: saving ? 0.7 : 1,
              }}
            >
              {saving ? 'Saving...' : 'Save Links'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
