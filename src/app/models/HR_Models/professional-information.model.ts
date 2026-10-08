
export interface WorkExperienceRequest {
  employeeId: number;
  fresher?: boolean;
  previousCompany: string;
  previousDesignation: string;
  fromDate: string;
  toDate?: string;
  noOfMonths? : number;
  jobDescription?: string;
}

export interface EmployeeCardRequest {
  employeeId: number;
  photo?: File;
  signature?: File;
}

export interface EmployeeEducationRequest {
  employeeId: number;
  college : string;
  degree: string;
  field?: string;
  year:number;
  status : string;
}

export interface WorkExperienceResponse {
  id: number;
  employeeId: number;
  isFresher : boolean;
  previousCompany: string;
  previousDesignation: string;
  fromDate: string;
  toDate?: string;
  jobDescription?: string;
  noOfMonths ? : number;
}

export interface EmployeeCardResponse {
  id: number;
  employeeId: number;
  photo:boolean;
  signature:boolean;
}

export interface EmployeeEducationResponse {
  id: number;
  employeeId: number;
  college : string;
  degree: string;
  field?: string;
  year: number;
  status : string;
}

export interface TotalExperienceResponse{
  employeeId : number,
  months : number,
  years : number
}