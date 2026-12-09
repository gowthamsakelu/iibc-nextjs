import { redirect } from 'next/navigation';
import { getSessionUser, isStudent } from '@/lib/auth';
import { getShellData } from '@/lib/server-data';
import AppShell from '@/components/AppShell';
import MobileProjects from '@/components/mobile/MobileProjects';

export const dynamic = 'force-dynamic';

export default async function AnnouncementsPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  if (!isStudent(user)) redirect('/projects');

  const data = await getShellData(undefined, user);

  return (
    <AppShell
      user={user}
      activePath="/announcements"
      pageTitle="IIBC Incubation"
      pageSubtitle="Announcements"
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
