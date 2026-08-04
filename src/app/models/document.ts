export interface Document {
      id:number;

    documentName:string;

    fileName:string;

    lastUpdated:string;

    comments:string;

    expiryDate:string;

    category: 'EMPLOYEE' | 'IDENTIFICATION' | 'OTHER';
}
