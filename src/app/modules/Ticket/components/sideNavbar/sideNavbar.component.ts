import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

interface NavItem {
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-sideNavbar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule
  ],
  templateUrl: './sideNavbar.component.html',
  styleUrl: './sideNavbar.component.scss'
})
export class SideNavbarComponent {

  @Input() collapsed = false;

  navItems: NavItem[] = [

    {
      label: 'For You',
      icon: 'person_outline',
      route: 'for-you'
    },

    {
      label: 'Recent',
      icon: 'history',
      route: 'recent'
    },

    {
      label: 'Starred',
      icon: 'star_border',
      route: 'starred'
    },

    {
      label: 'Spaces',
      icon: 'apps',
      route: 'spaces'
    },

    {
      label: 'Boards',
      icon: 'view_kanban',
      route: 'boards'
    }

  ];

}