import { query } from '@/lib/db';
import type { AuthUser } from '@/lib/auth';
import { getProjectCounts, listProjects } from '@/lib/services/projects';
import { getUserCounts, listUsers } from '@/lib/services/users';

export async function getShellData(
  filters?: {
    stage?: string;
    search?: string;
    department?: string;
    category?: string;
    archived?: string;
    role?: string;
  },
  user?: AuthUser | null
) {
  const [projects, counts, users, userCounts, notifications, recentUpdates, calendarEvents] =
    await Promise.all([
      listProjects(
        {
          stage: filters?.stage || 'All',
          search: filters?.search || '',
          department: filters?.department || '',
          category: filters?.category || '',
          archived: filters?.archived || '',
        },
        user
      ),
      getProjectCounts(user),
      listUsers(filters?.role || 'All', filters?.search || ''),
      getUserCounts(),
      query(`SELECT * FROM notifications ORDER BY id DESC LIMIT 30`),
      query(
        `SELECT u.*, p.title AS project_title, p.code AS project_code
         FROM project_updates u
         LEFT JOIN projects p ON p.id = u.project_id
         ORDER BY u.id DESC LIMIT 10`
      ),
      query(
        `SELECT e.*, p.title AS project_title, p.code AS project_code, p.stage AS project_stage
         FROM calendar_events e
         LEFT JOIN projects p ON p.id = e.project_id
         ORDER BY e.event_date ASC, e.start_time ASC`
      ),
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
