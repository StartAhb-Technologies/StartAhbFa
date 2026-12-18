import { Routes } from '@angular/router';
import { EmployeeDirectoryMainComponent } from './layout/employee-directory-main';
import { AdminHomeComponent } from './admin-home/admin-home.component';
import { RegisterEmployeeComponent } from './register-employee/register-employee.component';

export const EMPLOYEE_DIRECTORY_ROUTES: Routes = [
  {
    path: '',
    component: EmployeeDirectoryMainComponent,
    children: [
      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full'
      },
      {
        path: 'home',
        component: AdminHomeComponent
      },
      {
        path: 'register-employee',
        component: RegisterEmployeeComponent
      }
    ]
  }
];
