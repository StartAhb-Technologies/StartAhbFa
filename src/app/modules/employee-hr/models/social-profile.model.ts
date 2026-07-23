export interface SocialProfileRequest {
  employeeId: number;
  employeeCode: string;
  employeeName: string;

  company: string;
  department: string;

  about: string;

  prefix: string;
  firstName: string;
  middleName: string;
  lastName: string;

  signature: string;

  workCompany: string;
  designation: string;
  experience: string;

  education: string;
  qualification: string;
  passingYear: string;

  hobbies: string;
}

export interface SocialProfileResponse {
  id: number;

  employeeId: number;
  employeeCode: string;
  employeeName: string;

  company: string;
  department: string;

  about: string;

  prefix: string;
  firstName: string;
  middleName: string;
  lastName: string;

  signature: string;

  workCompany: string;
  designation: string;
  experience: string;

  education: string;
  qualification: string;
  passingYear: string;

  hobbies: string;
}