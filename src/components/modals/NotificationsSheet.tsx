'use client';

import { NotificationItem } from './modalUtils';

export interface NotificationsSheetProps {
  notifications?: NotificationItem[];
}

function getBorderColor(type?: string): string {
  switch (type) {
    case 'approval':
    case 'success':
      return '#16A34A';
    case 'pitch':
    case 'meeting':
      return '#7E22CE';
    default:
      return '#7B1113';
  }
}

export default function NotificationsSheet({ notifications }: NotificationsSheetProps) {
  const hasNotifications = Array.isArray(notifications) && notifications.length > 0;

  return (
    <div id="notificationsSheet" className="sheet-modal" style={{ height: '75vh' }}>
      <div className="sheet-handle-bar"></div>

      <div className="sheet-header">
        <div className="sheet-header-top">
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#0F172A' }}>Notifications</h3>
            <p className="sheet-meta-desc">Incubation CRM alerts and committee notices</p>
          </div>
          <button type="button" className="sheet-close-btn" data-close-sheet="notificationsSheet">&times;</button>
        </div>
      </div>

      <div className="sheet-body-content no-scrollbar">
        {hasNotifications ? (
          notifications.map((item, idx) => (
            <div
              key={item.id ?? idx}
              className="sheet-info-card"
              style={{
                padding: '12px 14px',
                marginBottom: idx < notifications.length - 1 ? '8px' : undefined,
                borderLeft: `4px solid ${getBorderColor(item.type)}`,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                <h4 style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>{item.title}</h4>
                <span style={{ fontSize: '11px', color: '#94A3B8' }}>{item.time_ago || 'Just now'}</span>
              </div>
              <p style={{ fontSize: '12.5px', color: '#475569' }}>{item.message}</p>
            </div>
          ))
        ) : (
          <>
            <div className="sheet-info-card" style={{ padding: '12px 14px', marginBottom: '8px', borderLeft: '4px solid #16A34A' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                <h4 style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>Project Approved</h4>
                <span style={{ fontSize: '11px', color: '#94A3B8' }}>10m ago</span>
              </div>
              <p style={{ fontSize: '12.5px', color: '#475569' }}>LayerFlow has been approved for Chancellor incubation stage.</p>
            </div>

            <div className="sheet-info-card" style={{ padding: '12px 14px', marginBottom: '8px', borderLeft: '4px solid #7B1113' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                <h4 style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>New Application</h4>
                <span style={{ fontSize: '11px', color: '#94A3B8' }}>1h ago</span>
              </div>
              <p style={{ fontSize: '12.5px', color: '#475569' }}>QuantumGrid Energy submitted a new incubation proposal.</p>
            </div>

            <div className="sheet-info-card" style={{ padding: '12px 14px', borderLeft: '4px solid #7E22CE' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                <h4 style={{ fontSize: '13.5px', fontWeight: 700, color: '#0F172A' }}>Pitch Scheduled</h4>
                <span style={{ fontSize: '11px', color: '#94A3B8' }}>3h ago</span>
              </div>
              <p style={{ fontSize: '12.5px', color: '#475569' }}>SkillRoute AR pitch session set for tomorrow 11:00 AM.</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
