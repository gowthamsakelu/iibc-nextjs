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
  return (
    <>
      {/* Universal Sheet Backdrop */}
      <div id="sheetBackdrop" className="sheet-backdrop"></div>

      <AddOptionsSheet />
      <AddTeamSheet />
      <AddUpdateSheet />
      <AdminChatSheet />
      <AllottedAssetsSheet />
      <ApplySheet />
      <AssignMentorSheet />
      <CardActionSheet />
      <DeleteConfirmSheet />
      <DetailSheet />
      <EditOverviewSheet />
      <EditTeamMemberSheet />
      <FilterSheet filters={filters} />
      <NotificationsSheet notifications={notifications} />
      <PickerSheet />
      <PitchDeckGuidelinesSheet />
      <ProjectSummarySheet />
      <RegistrationLinkSheet />
      <RegistrationSubmissionsSheet />
      <ScheduleMeetingSheet />
      <SlideViewerSheet />
      <TeamMemberActionSheet />
      <UpdateStageSheet />
      <UserProfileSheet user={user} />
    </>
  );
}
