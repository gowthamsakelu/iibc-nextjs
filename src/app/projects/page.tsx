import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getShellData } from '@/lib/server-data';
import { getProjectDetail, userCanAccessProject } from '@/lib/services/projects';
import AppShell from '@/components/AppShell';
import MobileProjects from '@/components/mobile/MobileProjects';

export const dynamic = 'force-dynamic';

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams?: Promise<{ project_id?: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  const resolvedParams = searchParams ? await searchParams : {};
  const requestedPid = Number(resolvedParams?.project_id || 0);

  const data = await getShellData(undefined, user, {
    includeProjects: true,
    includeProjectCounts: true,
    includeUsers: false,
    includeUpdates: false,
    includeCalendar: false,
    includeNotifications: true,
  });

  let projects = data.projects;
  if (requestedPid > 0 && !projects.some((p) => Number(p.id) === requestedPid)) {
    const allowed = await userCanAccessProject(user, requestedPid);
    if (allowed) {
      const detail = await getProjectDetail(requestedPid, user);
      if (detail?.project) {
        projects = [detail.project, ...projects];
      }
    }
  }

  return (
    <AppShell
      user={user}
      activePath="/projects"
      pageTitle="IIBC Incubation"
      pageSubtitle={`Projects • ${data.counts.All ?? projects.length} Total`}
      projects={projects}
      counts={data.counts}
      users={data.users}
      userCounts={data.userCounts}
      notifications={data.notifications}
      mobileContent={
        <MobileProjects
          user={user}
          projects={projects}
          counts={data.counts}
        />
      }
    />
  );
}
