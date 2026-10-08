import { EmployeeOtherDetailsResponse } from "./employee-other-details.model";
export interface EmployeeAssetsResponse {
    
  customerId: string;
  assets: EmployeeOtherDetailsResponse[];
}
