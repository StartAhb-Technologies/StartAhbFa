import { Component,OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { EmployeeOtherDetailsService } from 'src/app/modules/employee-hr/services/employee-other-details.service';
import {
  EmployeeOtherDetailsRequest,
  EmployeeOtherDetailsResponse
} from 'src/app/modules/employee-hr/models/employee-other-details.model';



@Component({
  selector: 'app-employee-other-details',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './employee-other-details.component.html',
  styleUrl: './employee-other-details.component.scss'
})

export class EmployeeOtherDetailsComponent  implements OnInit {



  employee?: EmployeeOtherDetailsResponse;

  isEditMode = false;
  editableAssetId = ''; 

  request: EmployeeOtherDetailsRequest = {
    employeeId: 0,
    customerId: '',
    assetId: ''
  };

  constructor(
    private readonly employeeOtherDetailsService: EmployeeOtherDetailsService
  ) {}

  ngOnInit(): void {

  this.employeeOtherDetailsService
    .getEmployeeOtherDetails()
    .subscribe({

      next: (response: EmployeeOtherDetailsResponse) => {

        // Show clientCode as Customer ID
        response.customerId = response.clientCode;

        this.employee = response;
        this.editableAssetId = response.assetId;

      },

      error: (error) => {
        console.error(error);
      }

    });

}

  editEmployee(): void {

    if (!this.employee) {
      alert('Employee details not loaded');
      return;
    }

    this.isEditMode = true;

  }

  saveEmployee(): void {

    if (!this.employee) {
      return;
    }

    this.request.employeeId = this.employee.employeeId;
     this.request.assetId = this.editableAssetId;

    this.employeeOtherDetailsService
      .updateEmployeeOtherDetails(
        this.request
      )
      .subscribe({

        next: (response: EmployeeOtherDetailsResponse) => {
          response.customerId = response.clientCode;
          this.employee = response;
          this.editableAssetId = response.assetId;
          this.isEditMode = false;

          alert('Employee Other Details updated successfully');

        },

        error: (error) => {

          console.error(error);
          alert('Failed to update Employee Other Details');

        }

      });

  }

}