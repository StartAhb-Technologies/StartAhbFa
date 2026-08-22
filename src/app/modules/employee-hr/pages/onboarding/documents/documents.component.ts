import { Component, OnInit } from '@angular/core';
import { Document } from 'src/app/models/document';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserProfileService } from 'src/app/core/services/Onboarding-Hr/user-profile.service';


@Component({
  selector: 'app-documents',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './documents.component.html',
  styleUrl: './documents.component.scss'
})
export class DocumentsComponent implements OnInit {
  isEditMode = false;
  employeeDocuments: Document[] = [];
  identificationDocuments: Document[] = [];
  otherDocuments: Document[] = [];
  tempEmployeeDocuments: Document[] = [];
  tempIdentificationDocuments: Document[] = [];
  tempOtherDocuments: Document[] = [];
  constructor(private readonly userProfileService: UserProfileService) {}
  ngOnInit(): void {
    this.loadDocuments();
  }
  loadDocuments(): void {
    this.userProfileService.getMyDocuments().subscribe({
      next: (docs: Document[]) => {
        // Filter incoming seeded documents by category
        this.employeeDocuments = docs.filter(doc => doc.category === 'EMPLOYEE');
        this.identificationDocuments = docs.filter(doc => doc.category === 'IDENTIFICATION');
        this.otherDocuments = docs.filter(doc => doc.category === 'OTHER');
      },
      error: (err) => console.error('Error fetching documents from backend:', err)
    });
  }
  startEdit() {
    this.isEditMode = true;
    
    // Deep clone original arrays for editing
    this.tempEmployeeDocuments = this.cloneDocuments(this.employeeDocuments);
    this.tempIdentificationDocuments = this.cloneDocuments(this.identificationDocuments);
    this.tempOtherDocuments = this.cloneDocuments(this.otherDocuments);
    // Format dates to YYYY-MM-DD for standard html5 input[type=date]
    this.tempEmployeeDocuments.forEach(doc => doc.expiryDate = this.displayToInputDate(doc.expiryDate));
    this.tempIdentificationDocuments.forEach(doc => doc.expiryDate = this.displayToInputDate(doc.expiryDate));
    this.tempOtherDocuments.forEach(doc => doc.expiryDate = this.displayToInputDate(doc.expiryDate));
  }
  saveEdit() {
    // Revert inputs back to display format
    this.tempEmployeeDocuments.forEach(doc => doc.expiryDate = this.inputToDisplayDate(doc.expiryDate));
    this.tempIdentificationDocuments.forEach(doc => doc.expiryDate = this.inputToDisplayDate(doc.expiryDate));
    this.tempOtherDocuments.forEach(doc => doc.expiryDate = this.inputToDisplayDate(doc.expiryDate));
    // Combine all updated documents into single batch payload for PUT
    const payload = [
      ...this.tempEmployeeDocuments,
      ...this.tempIdentificationDocuments,
      ...this.tempOtherDocuments
    ].map(doc => ({
      id: doc.id,
      comments: doc.comments || '',
      expiryDate: doc.expiryDate ? this.displayToInputDate(doc.expiryDate) : null
    }));
    this.userProfileService.updateMyDocuments(payload).subscribe({
      next: () => {
        this.isEditMode = false;
        this.loadDocuments();
      },
      error: (err) => console.error('Error saving edits:', err)
    });
  }
  cancelEdit() {
    this.isEditMode = false;
  }
  onFileSelected(event: any, category: string, index: number) {
    const file = event.target.files?.[0];
    if (file) {
      let targetList: Document[] = [];
      if (category === 'employee') {
        targetList = this.tempEmployeeDocuments;
      } else if (category === 'identification') {
        targetList = this.tempIdentificationDocuments;
      } else if (category === 'other') {
        targetList = this.tempOtherDocuments;
      }
      if (targetList[index]) {
        const documentId = targetList[index].id;
        
        // Upload file immediately upon selection
        this.userProfileService.uploadDocumentFile(documentId, file).subscribe({
          next: (updatedDoc) => {
            targetList[index].fileName = updatedDoc.fileName;
            targetList[index].lastUpdated = updatedDoc.lastUpdated;
          },
          error: (err) => console.error('File upload failed:', err)
        });
      }
    }
  }
  downloadDocument(docId: number, fileName: string) {
    this.userProfileService.downloadDocumentFile(docId).subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      },
      error: (err) => console.error('Failed to download document:', err)
    });
  }
  // Helper methods
  private cloneDocuments(docs: Document[]): Document[] {
    return JSON.parse(JSON.stringify(docs));
  }
  private displayToInputDate(dateStr: string): string {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const day = parts[0].padStart(2, '0');
    const monthStr = parts[1];
    const year = parts[2];
    
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthIdx = months.indexOf(monthStr);
    if (monthIdx === -1) return dateStr;
    const month = (monthIdx + 1).toString().padStart(2, '0');
    
    return `${year}-${month}-${day}`;
  }
  private inputToDisplayDate(dateStr: string): string {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const year = parts[0];
    const monthNum = parseInt(parts[1], 10);
    const day = parseInt(parts[2], 10).toString().padStart(2, '0');
    
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const monthStr = months[monthNum - 1];
    if (!monthStr) return dateStr;
    
    return `${day}-${monthStr}-${year}`;
  }

}
