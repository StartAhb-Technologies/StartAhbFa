export interface PolicyDocument {
  id: string;
  title: string;
  description: string;
  category: string;
  lastUpdated: string;
  downloadUrl: string;
  viewUrl: string;
  size: string;
  fileType: string;
  status?: string;
}

export interface GroupedPolicies {
  categoryName: string;
  documents: PolicyDocument[];
}
