import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getShellData } from '@/lib/server-data';
import AppShell from '@/components/AppShell';
import MobileCalendar from '@/components/mobile/MobileCalendar';

export const dynamic = 'force-dynamic';

export default async function CalendarPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  const data = await getShellData(undefined, user, {
    includeProjects: true,
    includeProjectCounts: true,
    includeUsers: false,
    includeUpdates: false,
    includeCalendar: true,
    includeNotifications: true,
  });

  return (
    <AppShell
      user={user}
      activePath="/calendar"
      pageTitle="IIBC Incubation"
      pageSubtitle="Pitch Calendar"
      projects={data.projects}
      counts={data.counts}
      users={data.users}
      userCounts={data.userCounts}
      notifications={data.notifications}
      mobileContent={
        <MobileCalendar
          user={user}
          projects={data.projects}
          calendarEvents={data.calendarEvents}
        />
      }
    />
  );
}
