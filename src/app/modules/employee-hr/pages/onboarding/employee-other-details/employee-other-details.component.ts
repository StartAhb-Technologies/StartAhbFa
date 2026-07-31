import { Component,OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { EmployeeOtherDetailsService } from 'src/app/core/services/Onboarding-Hr/employee-other-details.service';
import {
  EmployeeOtherDetailsRequest,
  EmployeeOtherDetailsResponse
} from 'src/app/models/HR_Models/employee-other-details.model';
import { EmployeeAssetsResponse } from 'src/app/models/HR_Models/EmployeeAssetsResponse.model';



@Component({
  selector: 'app-employee-other-details',
  standalone: true,
  imports: [CommonModule,FormsModule],
  templateUrl: './employee-other-details.component.html',
  styleUrl: './employee-other-details.component.scss'
})

export class EmployeeOtherDetailsComponent  implements OnInit {



  employee: EmployeeOtherDetailsResponse[]=[];
  selectedEmployee?: EmployeeOtherDetailsResponse;
  noAssetsMessage: string = '';

  isEditMode = false;
  editableAssetId = ''; 
  customerId: string = '';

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

      next: (response: EmployeeAssetsResponse) => {
console.log(response);
  this.customerId = response.customerId;
  this.employee = response.assets;

    if (response.assets.length === 0) {
    this.noAssetsMessage = "No Assets Available";
  }

},

      error: (error) => {
        console.error(error);

        if (error.status === 404) {
          this.employee = [];
          this.noAssetsMessage = error.error.message;
        }
      }

    });

}   

editEmployee(): void {

      
       this.editableAssetId = '';
      this.isEditMode = true;

  }

  saveEmployee(): void {

    if (this.employee.length===0) {
      return;
    }

    this.request.employeeId = this.selectedEmployee?.employeeId || 0;
     this.request.assetId = this.editableAssetId;

    this.employeeOtherDetailsService
      .updateEmployeeOtherDetails(
        this.request
      )
      .subscribe({

        next: (response: EmployeeOtherDetailsResponse) => {
          response.customerId = response.clientCode;
          this.selectedEmployee = undefined;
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