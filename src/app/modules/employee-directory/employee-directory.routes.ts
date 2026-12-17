import { Routes } from '@angular/router';
import { EmployeeDirectoryMainComponent } from './layout/employee-directory-main';
import { AdminHomeComponent } from './admin-home/admin-home.component';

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
      }
    ]
  }
];
