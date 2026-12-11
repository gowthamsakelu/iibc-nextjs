import { redirect } from 'next/navigation';
import { getSessionUser, isFaculty, isStudent } from '@/lib/auth';
import { getShellData } from '@/lib/server-data';
import AppShell from '@/components/AppShell';
import MobileAnnouncements from '@/components/mobile/MobileAnnouncements';

export const dynamic = 'force-dynamic';

export default async function AnnouncementsPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  if (!isStudent(user) && !isFaculty(user)) redirect('/projects');

  const data = await getShellData(undefined, user, {
    includeProjects: false,
    includeProjectCounts: true,
    includeUsers: false,
    includeUpdates: false,
    includeCalendar: false,
    includeNotifications: true,
  });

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
      mobileContent={<MobileAnnouncements />}
    />
  );
}
