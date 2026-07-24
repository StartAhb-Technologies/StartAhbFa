export interface PersonalInformation {

  id?: number;

  panNumber: string;
  aadhaarNumber: string;
  passportNumber: string;
  passportExpiryDate: string;

  drivingLicenseNumber: string;
  drivingLicenseExpiryDate: string;

  personalEmail: string;

  emergencyContactName: string;
  isdCode: string;
  emergencyContactNumber: string;
  relationship: string;

  currentAddress: string;
  country: string;
  state: string;

  profilePhoto?: string;
  signature?: string;
}