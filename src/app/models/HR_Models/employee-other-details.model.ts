export interface EmployeeOtherDetailsRequest {
  employeeId: number;
  customerId: string;
  assetId: string;
}

export interface EmployeeOtherDetailsResponse {
  id: number;
  employeeId: number;
  customerId: string|null;
  assetId: string;
  clientCode: string;
}