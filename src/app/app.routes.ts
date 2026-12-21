import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { EmployeeHrGuard, RoleGuard } from './core/guards/role.guard';

// Auth & User Access
import { LoginComponent } from './auth/login/login.component';
import { RegisterComponent } from './auth/register/register.component';
import { ForgotPasswordPopupComponent } from './auth/forgot-password-popup/forgot-password-popup.component';
import { ResetPasswordComponent } from './auth/reset-password/reset-password.component';
import { LoginMainComponent } from './auth/login-main/login-main.component';
import { ContributorsComponent } from './auth/contributors/contributors.component';

// Shared Components
import { LayoutComponent } from './shared/components/layout/layout.component';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { FooterSectionComponent } from './shared/components/footer-section/footer-section.component';
import { AdminLayoutComponent } from './shared/components/admin-layout/admin-layout.component';
import { InstructorLayoutComponent } from './shared/components/instructor-layout/instructor-layout.component';
import { DashboardComponent } from './shared/components/dashboard/dashboard.component';

// Student Modules
import { HomeSectionComponent } from './modules/student/components/home-section/home-section.component';
import { CourseEnrollmentComponent } from './modules/student/components/course-enrollment/course-enrollment.component';
import { CourseContentComponent } from './modules/student/components/course-content/course-content.component';
import { MyLearningComponent } from './modules/student/components/my-learning/my-learning.component';
import { StudentsAllCoursesComponent } from './modules/student/components/my-learning/my-learning-sub-comonents/students-all-courses/students-all-courses.component';
import { StudentsMyListsComponent } from './modules/student/components/my-learning/my-learning-sub-comonents/students-my-lists/students-my-lists.component';
import { StudentsWishlistComponent } from './modules/student/components/my-learning/my-learning-sub-comonents/students-wishlist/students-wishlist.component';
import { StudentsArchivedComponent } from './modules/student/components/my-learning/my-learning-sub-comonents/students-archived/students-archived.component';
import { StudentsLearningToolsComponent } from './modules/student/components/my-learning/my-learning-sub-comonents/students-learning-tools/students-learning-tools.component';
import { MessagesComponent } from './modules/student/components/sidebar-component/messages/messages.component';
import { EditProfileComponent } from './modules/Ttimesheet/component/ts-profile/ts-profile.component';
// Admin Modules
import { AdminDashboardComponent } from './modules/admin/admin-dashboard/admin-dashboard.component';
import { ManageCoursesComponent } from './modules/admin/components/manage-courses/manage-courses.component';
import { ManageUsersComponent } from './modules/admin/components/manage-users/manage-users.component';
import { AccountSettingsComponent } from './modules/admin/components/account-settings/account-settings.component';
import { PhotoComponent } from './modules/admin/components/account-settings/photo/photo.component';
import { AccountSecurityComponent } from './modules/admin/components/account-settings/account-security/account-security.component';
import { AdminSidebarComponent } from './modules/admin/components/admin-sidebar/admin-sidebar.component';

// Instructor Modules
import { InstructorDashboardComponent } from './modules/instructor/instructor-dashboard/instructor-dashboard.component';
import { CreateCourseComponent } from './modules/instructor/component/create-course/create-course.component';
import { CreateCourseModulesComponent } from './modules/instructor/component/create-course-modules/create-course-modules.component';
import { CreateLessonsComponent } from './modules/instructor/component/create-lessons/create-lessons.component';

// Timesheet Module
import { TimesheetNavbarComponent } from './modules/Ttimesheet/component/timesheet-navbar/timesheet-navbar.component';
import { HomepageComponent } from './modules/Ttimesheet/component/homepage/homepage.component';
import { AttendanceComponent } from './modules/Ttimesheet/component/attendance/attendance.component';
import { ApproveTimesheetComponent } from './modules/Ttimesheet/component/approve-timesheet/approve-timesheet.component';
import { TimeLogComponent } from './modules/Ttimesheet/component/time-log/time-log.component';
import { TimesheetComponent } from './modules/Ttimesheet/component/timesheet/timesheet.component';
import { CalendarComponent } from './modules/Ttimesheet/component/calendar/calendar.component';
// Ticketing Module
import { DashboardComponent as TicketDashboardComponent } from './modules/Ticket/components/dashboard/dashboard.component';
import { SideNavbarComponent } from './modules/Ticket/components/sideNavbar/sideNavbar.component';
import { RaiseTicketComponent } from './modules/Ticket/components/raise-ticket/raise-ticket.component';
import { MyticketComponent } from './modules/Ticket/components/myticket/myticket.component';
import { UpdateTicketComponent } from './modules/Ticket/components/update-ticket/update-ticket.component';
import { MyTaskNavbarComponent } from './modules/myTask/components/my-task-navbar/my-task-navbar.component';
import { OverViewComponent } from './modules/myTask/components/over-view/over-view.component';
import { TodayOverdueComponent } from './modules/myTask/components/today-overdue/today-overdue.component';
import { TaskAssignedComponent } from './modules/myTask/components/task-assigned/task-assigned.component';
import { TicketLayoutComponent } from './modules/Ticket/components/ticket-layout/ticket-layout.component';
// Ticketing Module — new sidebar navigation destinations (For You / Recent / Starred / Spaces / Boards)
import { ForYouComponent } from './modules/Ticket/components/for-you/for-you.component';
import { RecentComponent } from './modules/Ticket/components/recent/recent.component';
import { StarredComponent } from './modules/Ticket/components/starred/starred.component';
import { SpacesComponent } from './modules/Ticket/components/spaces/spaces.component';
import { BoardsComponent } from './modules/Ticket/components/boards/boards.component';

// Board tabs — each is now its own routed component (see BoardContextService
// for the shared state that lets them all show the same board's data)
import { BoardSummaryComponent } from './modules/Ticket/components/boards/board-summary/board-summary.component';
import { BoardBacklogsComponent } from './modules/Ticket/components/boards/board-backlogs/board-backlogs.component';
import { ActiveSprintsComponent } from './modules/Ticket/components/boards/active-sprints/active-sprints.component';
import { BoardCalendarComponent } from './modules/Ticket/components/boards/board-calendar/board-calendar.component';
import { BoardListsComponent } from './modules/Ticket/components/boards/board-lists/board-lists.component';
import { ReminderListComponent } from './modules/reminders/reminder-list/reminder-list.component';
import { ReminderFormComponent } from './modules/reminders/reminder-form/reminder-form.component';
import { FileSidebarComponent } from './modules/file/components/layout/file-sidebar/file-sidebar.component';
//Meeting Landing Module (calender loaded lazily in route below)

import { UploadComponent } from './modules/file/components/upload/upload.component';
import { ReceivedComponent } from './modules/file/components/received/received.component';
import { LandingPageComponent } from './modules/meeting/components/landing-page/landing-page.component';
import { ChatSidebarComponent } from './modules/chat/components/chat-sidebar/chat-sidebar.component';
import { DirectmessagesComponent } from './modules/chat/components/directmessages/directmessages.component';
import { ReminderSidebarComponent } from './modules/reminders/reminder-sidebar/reminder-sidebar.component';


//organization component
//import { LoginComponent } from './client/client-login/login/login.component';
import { SignupComponent } from './client/client-signup/signup/signup.component';
import { LoginclientComponent }
from './client/client-login/loginclient/loginclient.component';
import { HrportalComponent } from './client/Hr-portal/hrportal/hrportal.component';
import { HrsignupComponent } from './client/Hr-SignUp/hrsignup/hrsignup.component';
import { HrloginComponent } from './client/Hr-login/hrlogin/hrlogin.component';
import { AddEmployeeComponent } from './client/Hr-portal/add-employee/add-employee.component';


//Leave-Management Module
import { ApplyLeaveComponent } from './modules/leave-management/component/apply-leave/apply-leave.component';
import { MyRequestsComponent } from './modules/leave-management/component/my-requests/my-requests.component';
import { ReportsComponent } from './modules/leave-management/component/reports/reports.component';
import { TaskCardComponent } from './modules/Ticket/components/task-card/task-card.component';
import { StatusCardComponent } from './modules/Ticket/components/status-card/status-card.component';
import { PersonalListComponent } from './modules/Ticket/components/personal-list/personal-list.component';
import { TeamsComponent } from './modules/Ticket/components/teams/teams.component';
import { ViewEmployeeComponent } from './client/Hr-portal/view-employee/view-employee.component';
import { TeamsTsComponent } from './modules/Ttimesheet/component/teams-ts/teams-ts.component';

//Hr Routes
import { EmployeeHrMainContainerComponent } from './modules/employee-hr/layout/employee-hr-main-container.component';
import { EmployeeHrHomeComponent } from './modules/employee-hr/pages/home/employee-hr-home.component';
import { EmployeeHrProfileComponent } from './modules/employee-hr/pages/profile/employee-hr-profile.component';
import { HrEmailComponent } from './modules/employee-hr/hr-email/hr-email.component';
import { OnboardingComponent } from './modules/employee-hr/pages/onboarding/onboarding.component';
import { BasicInformationComponent } from './modules/employee-hr/pages/onboarding/basic-information/basic-information.component';
import { AddUserProfileComponent } from './modules/employee-hr/pages/add-user-profile/add-user-profile.component';
import { UserDetailsComponent } from './modules/employee-hr/pages/user-details/user-details.component';
import { EmployeeHrLeavesComponent } from './modules/employee-hr/pages/leaves/employee-hr-leaves.component';
import { EmployeeHrPayrollComponent } from './modules/employee-hr/pages/payroll/employee-hr-payroll.component';
import { EmployeeHrPoliciesComponent } from './modules/employee-hr/pages/policies/employee-hr-policies.component';
import { EmployeeHrHelpdeskComponent } from './modules/employee-hr/pages/helpdesk/employee-hr-helpdesk.component';
import { BankInformationComponent } from './modules/employee-hr/pages/onboarding/bank-information/bank-information.component';
import { SocialProfileComponent } from './modules/employee-hr/pages/onboarding/social-profile/social-profile.component';
import { PersonalInformationComponent } from './modules/employee-hr/pages/onboarding/personal-information/personal-information.component';
import { FamilyInfoComponent } from './modules/employee-hr/pages/onboarding/family-info/family-info.component';
import { DocumentsComponent } from './modules/employee-hr/pages/onboarding/documents/documents.component';
import { ProfessionalInformationComponent } from './modules/employee-hr/pages/onboarding/professional-information/professional-information.component';
import { ChatWorkspaceComponent } from './modules/chat/components/chat-workspace/chat-workspace.component';

//Employee-Directory Module
import { EMPLOYEE_DIRECTORY_ROUTES } from './modules/employee-directory/employee-directory.routes';


export const routes: Routes = [

  { path: '', redirectTo: 'login-main', pathMatch: 'full' },
  

  // Auth Routes
 {
  path: 'login-main',
  component: LoginMainComponent,

  children: [
    { path: 'client-signup', component: SignupComponent },
    { path: 'client-login', component: LoginclientComponent },
     { path: 'hr-signup', component: HrsignupComponent },
    { path: 'hr-login', component: HrloginComponent }
  ]
},
{
  path: 'hr-email',
  component: HrEmailComponent
},
{
  path: 'hr-portal',
  component: HrportalComponent,


  children: [
    {
      path: 'add-employee',
      component: AddEmployeeComponent
    },
    {
      path: 'view-employees',
      component:ViewEmployeeComponent
    }
  ]
},


  { path: 'contributors', component: ContributorsComponent },
  { path: 'forgot-password', component: ForgotPasswordPopupComponent },
  { path: 'reset-password', component: ResetPasswordComponent },

  // Static Component Testing
  { path: 'cyber', component: FooterSectionComponent },

  { path: 'dashboard', component: DashboardComponent },
  // Student Layout
  {
  path: 'layout',
  component: LayoutComponent,
  canActivate: [authGuard, RoleGuard],
  data: { roles: ['ROLE_USER', 'ROLE_MGR', 'ROLE_ADMIN','ROLE_ORG'] },
  children: [
    { path: 'dashboard', component: DashboardComponent },

    // REMOVE duplicate dashboard route
    // { path: 'dashboard', component: HomeSectionComponent },

    { path: 'navbar', component: NavbarComponent },
    { path: 'ts-profile', component: EditProfileComponent },


// ======================= Meeting Module =======================

{
  path: 'meeting-landing',
  loadComponent: () =>
    import(
      './modules/meeting/components/landing-page/landing-page.component'
    ).then(m => m.LandingPageComponent),
},

{
  path: 'new-meeting',
  loadComponent: () =>
    import(
      './modules/meeting/components/new-meeting/new-meeting.component'
    ).then(m => m.NewMeetingComponent),
},

{
  path: 'calendar',
  loadComponent: () =>
    import(
      './modules/meeting/components/calender/calender.component'
    ).then(m => m.CalendarComponent),
},

{
  path: 'meet/:id',
  loadComponent: () =>
    import(
      './modules/meeting/components/video-call/video-call.component'
    ).then(m => m.VideoCallComponent),
},

{
  path: 'schedule-meeting',
  loadComponent: () =>
    import(
      './modules/meeting/components/schedule-meeting/schedule-meeting.component'
    ).then(m => m.ScheduleMeetingComponent),
},


      {
        path: 'timesheet',
        component: TimesheetNavbarComponent,
        canActivate: [authGuard, RoleGuard],
        data: { roles: ['ROLE_USER', 'ROLE_MGR', 'ROLE_ADMIN', 'ROLE_ORG'] },

        children: [
          { path: '', redirectTo: 'homepage', pathMatch: 'full' },
          { path: 'homepage', component: HomepageComponent },
          { path: 'attendance', component: AttendanceComponent },
          { path: 'time-log', component: TimeLogComponent },
          { path: 'timesheets', component: TimesheetComponent },

          // Leave Management sub-routes
          { path: 'leave', redirectTo: 'leave/apply', pathMatch: 'full' },
          { path: 'leave/apply', component: ApplyLeaveComponent },
          { path: 'leave/my-requests', component: MyRequestsComponent },
          { path: 'leave/reports', component: ReportsComponent },

          // Calendar View
          { path: 'calendar', component: CalendarComponent },

          // Team & Organization
           { path: 'teams-ts', component: TeamsTsComponent },

          // Approvals (Admin/Manager)
          {
            path: 'approve-timesheet', component: ApproveTimesheetComponent,
            canActivate: [authGuard, RoleGuard], data: { roles: ['ROLE_ADMIN', 'ROLE_MGR', 'ROLE_ORG'] }
          },

          // User Profile
          { path: 'ts-profile', component: EditProfileComponent },

          { path: 'myticket', component: MyticketComponent },
        ],
      },
      {
         path: 'employee-directory',
         canActivate: [authGuard, RoleGuard],
         data: { roles: ['ROLE_ADMIN'] },
         children: EMPLOYEE_DIRECTORY_ROUTES
},
      {
        path: 'ticket',
        component: TicketLayoutComponent,
        children: [
          { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
          { path: 'dashboard', component: TicketDashboardComponent },
          { path: 'taskcard', component: TaskCardComponent },
          { path: 'statuscard', component: StatusCardComponent },
          { path: 'personallist', component: PersonalListComponent },
          { path: 'teams', component: TeamsComponent },
          { path: 'raise', component: RaiseTicketComponent },
          { path: 'myticket', component: MyticketComponent },

          // New sidebar navigation destinations (For You / Recent / Starred / Spaces / Boards)
          { path: 'for-you', component: ForYouComponent },
          { path: 'recent', component: RecentComponent },
          { path: 'starred', component: StarredComponent },
          { path: 'spaces', component: SpacesComponent ,
            children : [
              { path: 'space-boards', component: SpacesComponent }
            ]
          },
          {
            path: 'boards',
            component: BoardsComponent,
            children: [
              { path: '', redirectTo: 'backlogs', pathMatch: 'full' },
              { path: 'summary', component: BoardSummaryComponent },
              { path: 'backlogs', component: BoardBacklogsComponent },
              { path: 'active-sprints', component: ActiveSprintsComponent },
              { path: 'calendar', component: BoardCalendarComponent },
              { path: 'lists', component: BoardListsComponent }
            ]
          }
        ]
      },

      {
        path: 'chat',
        component: ChatSidebarComponent,
        canActivate: [authGuard],
        children: [
          { path: '', redirectTo: 'chat-workspace', pathMatch: 'full' },
          { path: 'chat-workspace', component: ChatWorkspaceComponent },
          { path: 'directmessages', component: DirectmessagesComponent },
        ],
      },
      {
      path: 'calendar',
      loadComponent: () =>
        import('./modules/chat/components/calendar/calendar.component').then(
          (m) => m.CalendarComponent
          ),
      },

      {
        path: 'file',
        component: FileSidebarComponent,
        canActivate: [authGuard],
        children: [
          { path: 'upload', component: UploadComponent },
          { path: 'received', component: ReceivedComponent },
        ],
      },

      {
        path: 'mytask',
        component: MyTaskNavbarComponent,
        canActivate: [authGuard],
        children: [
          { path: '', component: OverViewComponent },
          { path: 'task-today', component: TodayOverdueComponent },
          { path: 'task-assigned', component: TaskAssignedComponent },
        ],
      },

      { path: 'courses', component: CourseEnrollmentComponent },
      { path: 'courses/:id', component: CourseContentComponent },

      {
        path: 'my-learning',
        component: MyLearningComponent,
        canActivate: [authGuard],
        children: [

          { path: '', component: StudentsAllCoursesComponent },
          { path: 'my-lists', component: StudentsMyListsComponent },
          { path: 'wishlist', component: StudentsWishlistComponent },
          { path: 'archived', component: StudentsArchivedComponent },
          { path: 'learning-tools', component: StudentsLearningToolsComponent },
        ],
      },

      { path: 'messages', component: MessagesComponent },



      {
        path: 'reminders',
        component: ReminderSidebarComponent, // Layout with sidebar
        children: [
          { path: 'list', component: ReminderListComponent },
          { path: 'new', component: ReminderFormComponent },
          { path: ':id/edit', component: ReminderFormComponent },
          { path: '', redirectTo: 'list', pathMatch: 'full' }
        ]
      }
    ],
  },

  // Admin Layout
  {
    path: 'admin-layout',
    component: AdminLayoutComponent,
    canActivate: [authGuard, RoleGuard],
    data: { roles: ['ROLE_ADMIN'] },
    children: [
      { path: 'admin-dashboard', component: AdminDashboardComponent },
      { path: 'manage-courses', component: ManageCoursesComponent },
      { path: 'manage-users', component: ManageUsersComponent },
      {
        path: 'account-settings',
        component: AccountSettingsComponent,
        children: [
          { path: 'photo', component: PhotoComponent },
          { path: 'account-security', component: AccountSecurityComponent },
        ],
      },
      { path: 'account-side', component: AdminSidebarComponent },
    ],
  },

  // Instructor Layout
  {
    path: 'instructor-layout',
    component: InstructorLayoutComponent,
    canActivate: [authGuard, RoleGuard],
    data: { roles: ['ROLE_INSTRUCTOR'] },
    children: [
      { path: '', component: InstructorDashboardComponent },
      { path: 'create-courses', component: CreateCourseComponent },
      { path: 'create-module', component: CreateCourseModulesComponent },
      { path: 'create-course-lesson', component: CreateLessonsComponent },
    ],
  },


  //HR MAPPING

  {
    path: '',
  component: LayoutComponent,
  children: [
    {
  path: 'my-hr-space',
  component: EmployeeHrMainContainerComponent,
  canActivate: [EmployeeHrGuard],
  children: [
    { path: '', redirectTo: 'home', pathMatch: 'full' },
    { path: 'home', component: EmployeeHrHomeComponent },
    { path: 'profile', component: EmployeeHrProfileComponent },
    { path: 'onboarding', component: OnboardingComponent },
    { path: 'basic-information', component: BasicInformationComponent },
    { path: 'add-user-profile', component: AddUserProfileComponent },
    { path: 'user-details', component: UserDetailsComponent },
    { path: 'payroll', component: EmployeeHrPayrollComponent },
    { path: 'policies', component: EmployeeHrPoliciesComponent },
    { path: 'helpdesk', component: EmployeeHrHelpdeskComponent },
    { path: 'bank', component: BankInformationComponent },
    {path : 'professional-information', component : ProfessionalInformationComponent},
    { path: 'social-profile', component: SocialProfileComponent },
    { path: 'personal-information', component: PersonalInformationComponent },
    { path: 'family-info',component: FamilyInfoComponent },
    { path: 'documents',component: DocumentsComponent},



  ],
}
  ],
},






  // Fallback

 // { path: '**', redirectTo: '/login' },
  { path: '**', redirectTo: 'login-main' },

];
