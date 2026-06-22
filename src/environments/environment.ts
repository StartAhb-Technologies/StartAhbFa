const BASE_URL = 'http://localhost:8888';
const AUTH_URL = 'http://localhost:8080';

export const environment = {
  production: false,

  baseUrl: BASE_URL,

  // ✅ Auth module
  apiUrl: `${AUTH_URL}/auth`,

  // ✅ HR module
  hrUrl: `${BASE_URL}/api/hr`,

  // ✅ Courses
  courseUrl: `${BASE_URL}/courses`,
  courseModuleUrl: `${BASE_URL}/api/course-modules`,
  lessonUrl: `${BASE_URL}/api/lessons`
};
