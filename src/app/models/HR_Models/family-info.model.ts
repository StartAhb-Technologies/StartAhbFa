export interface FamilyInfoRequest{
    fatherName : string;
    fatherDob : string;
    motherName : string;
    motherDob : string;
    maritalStatus : string;
}

export interface DependentsRequest{
    dependentName : string;
    dependentRelation : string;
    dependentDob : string;
    dependentGender : string;
    dependentRemarks : string;
}