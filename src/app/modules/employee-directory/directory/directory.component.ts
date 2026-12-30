import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import {
  EmployeeDirectoryItem,
  EmployeeDirectoryService
} from '../../../core/services/employee-directory.service';

@Component({
  selector: 'app-employee-directory',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './directory.component.html',
  styleUrl: './directory.component.scss'
})
export class DirectoryComponent implements OnInit {
  searchTerm = '';
  selectedRole = '';
  selectedManagerId: number | '' = '';

  employees: EmployeeDirectoryItem[] = [];
  allEmployees: EmployeeDirectoryItem[] = []; // used for KPI counts & manager dropdown
  saveFeedback = '';
  errorMessage = '';
  loading = false;

  constructor(private directoryService: EmployeeDirectoryService) {}

  ngOnInit(): void {
    this.loadAllForSummary();
    this.loadEmployees();
  }

  get managers(): EmployeeDirectoryItem[] {
    return this.allEmployees.filter(
      e => e.role?.toUpperCase() === 'MANAGER' || e.role?.toUpperCase() === 'ADMIN'
    );
  }

  get totalStaff(): number {
    return this.allEmployees.length;
  }

  get employeeCount(): number {
    return this.allEmployees.filter(e => e.role?.toUpperCase() === 'EMPLOYEE').length;
  }

  get hrCount(): number {
    return this.allEmployees.filter(e => e.role?.toUpperCase() === 'HR').length;
  }

  get managerCount(): number {
    return this.allEmployees.filter(e => e.role?.toUpperCase() === 'MANAGER').length;
  }

  loadAllForSummary(): void {
    this.directoryService.getEmployees().subscribe({
      next: data => (this.allEmployees = data),
      error: () => {}
    });
  }

  loadEmployees(): void {
    this.loading = true;
    this.errorMessage = '';
    this.directoryService
      .getEmployees(this.searchTerm, this.selectedRole, this.selectedManagerId)
      .subscribe({
        next: data => {
          this.employees = data;
          this.loading = false;
        },
        error: () => {
          this.errorMessage = 'Failed to load employees.';
          this.loading = false;
        }
      });
  }

  onManagerChange(row: EmployeeDirectoryItem, newManagerId: number): void {
    const oldManagerId = row.managerId;
    if (oldManagerId === Number(newManagerId)) return;

    this.directoryService.reassignManager(row.id, Number(newManagerId)).subscribe({
      next: updated => {
        row.managerId = updated.managerId;
        row.managerName = updated.managerName;
        this.saveFeedback = `Updated manager for ${row.name} to ${updated.managerName}`;
        this.loadAllForSummary();
        setTimeout(() => (this.saveFeedback = ''), 3000);
      },
      error: err => {
        row.managerId = oldManagerId; // revert dropdown on failure
        this.errorMessage = err?.error?.message || 'Failed to update reporting manager.';
      }
    });
  }
}