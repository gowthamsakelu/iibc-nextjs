'use client';

import type { ProjectRecord } from '@/lib/services/projects';
import type { ModalUser, NotificationItem, ProjectCounts } from './modalUtils';
import AddOptionsSheet from './AddOptionsSheet';
import AddTeamSheet from './AddTeamSheet';
import AddUpdateSheet from './AddUpdateSheet';
import AdminChatSheet from './AdminChatSheet';
import AllottedAssetsSheet from './AllottedAssetsSheet';
import ApplySheet from './ApplySheet';
import AssignMentorSheet from './AssignMentorSheet';
import CardActionSheet from './CardActionSheet';
import DeleteConfirmSheet from './DeleteConfirmSheet';
import DetailSheet from './DetailSheet';
import EditOverviewSheet from './EditOverviewSheet';
import EditTeamMemberSheet from './EditTeamMemberSheet';
import FilterSheet, { FilterSheetProps } from './FilterSheet';
import NotificationsSheet from './NotificationsSheet';
import AnnouncementsPanel from './AnnouncementsPanel';
import FundingWorkspaceModal from './FundingWorkspaceModal';
import PickerSheet from './PickerSheet';
import PitchDeckGuidelinesSheet from './PitchDeckGuidelinesSheet';
import ProjectSummarySheet from './ProjectSummarySheet';
import RegistrationLinkSheet from './RegistrationLinkSheet';
import RegistrationSubmissionsSheet from './RegistrationSubmissionsSheet';
import ScheduleMeetingSheet from './ScheduleMeetingSheet';
import SlideViewerSheet from './SlideViewerSheet';
import TeamMemberActionSheet from './TeamMemberActionSheet';
import UpdateStageSheet from './UpdateStageSheet';
import UserProfileSheet from './UserProfileSheet';
import FacultyEvaluationModal from './FacultyEvaluationModal';

export interface AllModalsProps {
  user?: ModalUser | null;
  counts?: ProjectCounts;
  notifications?: NotificationItem[];
  projects?: ProjectRecord[];
  filters?: FilterSheetProps['filters'];
}

export default function AllModals({
  user,
  notifications,
  filters,
}: AllModalsProps) {
  const roleLower = (user?.role || '').toLowerCase().trim();
  const isSuperAdminUser =
    roleLower === 'super admin' ||
    roleLower === 'super administrator' ||
    user?.emp_id === 'IIBC_SUPERADMIN';
  const isAdminUser = isSuperAdminUser || roleLower === 'admin' || roleLower === 'manager';
  const isFacultyUser = roleLower === 'faculty' || roleLower === 'mentor' || roleLower === 'pf committee';
  const isStudentUser = roleLower === 'student';

  return (
    <>
      {/* Universal Sheet Backdrop */}
      <div id="sheetBackdrop" className="sheet-backdrop"></div>

      <AddOptionsSheet isAdminUser={isAdminUser} />
      <AddTeamSheet />
      <AddUpdateSheet />
      {isAdminUser && <AdminChatSheet />}
      {isSuperAdminUser && <AllottedAssetsSheet />}
      <ApplySheet isAdminUser={isAdminUser} />
      <AssignMentorSheet />
      <CardActionSheet isStudentUser={isStudentUser} isFacultyUser={isFacultyUser} />
      <DeleteConfirmSheet />
      <DetailSheet user={user} />
      <EditOverviewSheet isStudentUser={isStudentUser} />
      <EditTeamMemberSheet />
      <FilterSheet filters={filters} />
      <NotificationsSheet notifications={notifications} />
      <AnnouncementsPanel />
      <FundingWorkspaceModal />
      <PickerSheet />
      <PitchDeckGuidelinesSheet />
      <ProjectSummarySheet />
      <RegistrationLinkSheet />
      <RegistrationSubmissionsSheet />
      <ScheduleMeetingSheet />
      <SlideViewerSheet />
      <TeamMemberActionSheet isStudentUser={isStudentUser} />
      <UpdateStageSheet />
      <UserProfileSheet user={user} />
      {(isFacultyUser || isAdminUser) && <FacultyEvaluationModal />}
    </>
  );
}
