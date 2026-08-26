import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Member {
  initials: string;
  color: string;
}

interface Space {
  title: string;
  initial: string;
  iconColor: string;
  projectsCount: number;
  membersCount: number;
  description: string;
  members: Member[];
  extraMembers?: number;
}

@Component({
  selector: 'app-spaces',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './spaces.component.html',
  styleUrl: './spaces.component.scss'
})
export class SpacesComponent {
  // Dynamic data populating the grid
  spaces: Space[] = [
    {
      title: 'Engineering',
      initial: 'E',
      iconColor: '#0052CC', // Blue
      projectsCount: 4,
      membersCount: 12,
      description: 'Backend, frontend, mobile, and infrastructure teams',
      members: [
        { initials: 'AJ', color: '#0052CC' },
        { initials: 'SC', color: '#6554C0' },
        { initials: 'MW', color: '#00875A' },
        { initials: 'JL', color: '#FF991F' }
      ],
      extraMembers: 8
    },
    {
      title: 'Product',
      initial: 'P',
      iconColor: '#6554C0', // Purple
      projectsCount: 2,
      membersCount: 5,
      description: 'Product management, roadmap, and strategy',
      members: [
        { initials: 'AJ', color: '#0052CC' },
        { initials: 'SC', color: '#6554C0' },
        { initials: 'MW', color: '#00875A' },
        { initials: 'JL', color: '#FF991F' }
      ],
      extraMembers: 1
    },
    {
      title: 'Design',
      initial: 'D',
      iconColor: '#00875A', // Green
      projectsCount: 1,
      membersCount: 3,
      description: 'UX/UI design system and brand assets',
      members: [
        { initials: 'AJ', color: '#0052CC' },
        { initials: 'SC', color: '#6554C0' },
        { initials: 'MW', color: '#00875A' }
      ]
    },
    {
      title: 'Marketing',
      initial: 'M',
      iconColor: '#FF991F', // Orange
      projectsCount: 2,
      membersCount: 6,
      description: 'Growth, content, and demand generation',
      members: [
        { initials: 'AJ', color: '#0052CC' },
        { initials: 'SC', color: '#6554C0' },
        { initials: 'MW', color: '#00875A' },
        { initials: 'JL', color: '#FF991F' }
      ],
      extraMembers: 2
    },
    {
      title: 'Operations',
      initial: 'O',
      iconColor: '#DE350B', // Red
      projectsCount: 1,
      membersCount: 4,
      description: 'IT, security, and business operations',
      members: [
        { initials: 'AJ', color: '#0052CC' },
        { initials: 'SC', color: '#6554C0' },
        { initials: 'MW', color: '#00875A' },
        { initials: 'JL', color: '#FF991F' }
      ]
    }
  ];
}