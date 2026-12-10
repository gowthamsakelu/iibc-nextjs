import { query } from '@/lib/db';
import type { AuthUser } from '@/lib/auth';
import { getProjectCounts, listProjects } from '@/lib/services/projects';
import { getUserCounts, listUsers } from '@/lib/services/users';

export interface ShellDataOptions {
  includeProjects?: boolean;
  includeProjectCounts?: boolean;
  includeUsers?: boolean;
  includeUpdates?: boolean;
  includeCalendar?: boolean;
  includeNotifications?: boolean;
}

export async function getShellData(
  filters?: {
    stage?: string;
    search?: string;
    department?: string;
    category?: string;
    archived?: string;
    role?: string;
  },
  user?: AuthUser | null,
  options?: ShellDataOptions
) {
  const includeProjects = options?.includeProjects ?? true;
  const includeProjectCounts = options?.includeProjectCounts ?? true;
  const includeUsers = options?.includeUsers ?? true;
  const includeUpdates = options?.includeUpdates ?? true;
  const includeCalendar = options?.includeCalendar ?? true;
  const includeNotifications = options?.includeNotifications ?? true;

  const [projects, counts, users, userCounts, notifications, recentUpdates, calendarEvents] =
    await Promise.all([
      includeProjects
        ? listProjects(
            {
              stage: filters?.stage || 'All',
              search: filters?.search || '',
              department: filters?.department || '',
              category: filters?.category || '',
              archived: filters?.archived || '',
            },
            user
          )
        : Promise.resolve([]),
      includeProjectCounts
        ? getProjectCounts(user)
        : Promise.resolve({} as Record<string, number>),
      includeUsers
        ? listUsers(filters?.role || 'All', filters?.search || '')
        : Promise.resolve([]),
      includeUsers
        ? getUserCounts()
        : Promise.resolve({} as Record<string, number>),
      includeNotifications
        ? query(`SELECT * FROM notifications ORDER BY id DESC LIMIT 15`)
        : Promise.resolve([]),
      includeUpdates
        ? query(
            `SELECT u.*, p.title AS project_title, p.code AS project_code
             FROM project_updates u
             LEFT JOIN projects p ON p.id = u.project_id
             ORDER BY u.id DESC LIMIT 10`
          )
        : Promise.resolve([]),
      includeCalendar
        ? query(
            `SELECT e.*, p.title AS project_title, p.code AS project_code, p.stage AS project_stage
             FROM calendar_events e
             LEFT JOIN projects p ON p.id = e.project_id
             ORDER BY e.event_date ASC, e.start_time ASC`
          )
        : Promise.resolve([]),
    ]);

  return {
    projects,
    counts,
    users,
    userCounts,
    notifications,
    recentUpdates,
    calendarEvents,
  };
}
