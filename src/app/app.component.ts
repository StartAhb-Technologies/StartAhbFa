import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { EmployeeOtherDetailsComponent } from "./modules/employee-hr/pages/onboarding/employee-other-details/employee-other-details.component";
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, EmployeeOtherDetailsComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent{}
