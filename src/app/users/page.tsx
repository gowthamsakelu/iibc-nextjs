import { redirect } from 'next/navigation';
import { getSessionUser, isAdminOrSuperAdmin } from '@/lib/auth';
import { getShellData } from '@/lib/server-data';
import AppShell from '@/components/AppShell';
import MobileUsers from '@/components/mobile/MobileUsers';

export const dynamic = 'force-dynamic';

export default async function UsersPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  if (!isAdminOrSuperAdmin(user)) redirect('/projects');

  const data = await getShellData(undefined, user, {
    includeProjects: false,
    includeProjectCounts: true,
    includeUsers: true,
    includeUpdates: false,
    includeCalendar: false,
    includeNotifications: true,
  });

  return (
    <AppShell
      user={user}
      activePath="/users"
      pageTitle="IIBC Incubation"
      pageSubtitle={`Users • ${data.userCounts.All ?? data.users.length} Members`}
      projects={data.projects}
      counts={data.counts}
      users={data.users}
      userCounts={data.userCounts}
      notifications={data.notifications}
      mobileContent={
        <MobileUsers
          initialUsers={data.users}
          counts={data.userCounts}
        />
      }
    />
  );
}
