import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getShellData } from '@/lib/server-data';
import AppShell from '@/components/AppShell';
import MobileDashboard from '@/components/mobile/MobileDashboard';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  const data = await getShellData(undefined, user, {
    includeProjects: true,
    includeProjectCounts: true,
    includeUsers: false,
    includeUpdates: true,
    includeCalendar: false,
    includeNotifications: true,
  });

  return (
    <AppShell
      user={user}
      activePath="/dashboard"
      pageTitle="IIBC Incubation"
      pageSubtitle="Executive Dashboard"
      projects={data.projects}
      counts={data.counts}
      users={data.users}
      userCounts={data.userCounts}
      notifications={data.notifications}
      mobileContent={
        <MobileDashboard
          user={user}
          projects={data.projects}
          counts={data.counts}
          recentUpdates={data.recentUpdates}
        />
      }
    />
  );
}
