import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getShellData } from '@/lib/server-data';
import AppShell from '@/components/AppShell';
import MobileProjects from '@/components/mobile/MobileProjects';

export const dynamic = 'force-dynamic';

export default async function ProjectsPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  const data = await getShellData(undefined, user, {
    includeProjects: true,
    includeProjectCounts: true,
    includeUsers: false,
    includeUpdates: false,
    includeCalendar: false,
    includeNotifications: true,
  });

  return (
    <AppShell
      user={user}
      activePath="/projects"
      pageTitle="IIBC Incubation"
      pageSubtitle={`Projects • ${data.counts.All ?? data.projects.length} Total`}
      projects={data.projects}
      counts={data.counts}
      users={data.users}
      userCounts={data.userCounts}
      notifications={data.notifications}
      mobileContent={
        <MobileProjects
          user={user}
          projects={data.projects}
          counts={data.counts}
        />
      }
    />
  );
}
