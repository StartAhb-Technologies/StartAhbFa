const DEFAULT_BASE_URL = 'http://localhost:8888';

// Meeting backend runs on port 8083
const MEETING_BASE_URL = 'http://localhost:8888';
export const environment = {
  production: false,

  // Base URL
  baseUrl: DEFAULT_BASE_URL,
  // =========================
  // Auth module
  // =========================
  apiUrl: `${DEFAULT_BASE_URL}/auth`,

  // Meeting APIs
  meetingBaseUrl: MEETING_BASE_URL,

  // =========================
  // Client / HR module
  // =========================
  hrUrl: `${DEFAULT_BASE_URL}/api/hr/signup`,
  hrLoginUrl: `${DEFAULT_BASE_URL}/api/hr/login`,

  clientRegisterUrl: `${DEFAULT_BASE_URL}/api/client/register`,
  clientLoginUrl: `${DEFAULT_BASE_URL}/api/client/login`,
  clientProfileUrl: `${DEFAULT_BASE_URL}/api/client/profile`,

  // =========================
  // Courses
  // =========================
  courseUrl: `${DEFAULT_BASE_URL}/courses`,
  courseModuleUrl: `${DEFAULT_BASE_URL}/api/course-modules`,
  lessonUrl: `${DEFAULT_BASE_URL}/api/lessons`,

  professionalInformationUrl : `${DEFAULT_BASE_URL}/api/professional`,

  // =========================
  // Onboarding
  // =========================
  employeeOtherDetailsUrl: `${DEFAULT_BASE_URL}/api/employee-other-details`,
  basicInformationUrl: `${DEFAULT_BASE_URL}/api/basic-information`,
  personalInformationUrl: `${DEFAULT_BASE_URL}/api/employees`,
  socialProfileUrl: `${DEFAULT_BASE_URL}/api/social-profile`,
  familyInfoUrl: `${DEFAULT_BASE_URL}/api/v1/family-info`,

  // Helpdesk Module
  helpdeskUrl: `${DEFAULT_BASE_URL}/api/helpdesk`,



};