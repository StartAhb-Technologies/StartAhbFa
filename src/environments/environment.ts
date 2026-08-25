const DEFAULT_BASE_URL = 'http://localhost:8888';

export const environment = {
  production: false,

  // Base URL
  baseUrl: DEFAULT_BASE_URL,
  // =========================
  // Auth module
  // =========================
  apiUrl: `${DEFAULT_BASE_URL}/auth`,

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

  // =========================
  // Employee
  // =========================
  professionalInformationUrl: `${DEFAULT_BASE_URL}/api/employees`,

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


  
  // =========================
  // Helpdesk
  // =========================
  helpdeskUrl: `${DEFAULT_BASE_URL}/api/helpdesk`,
};