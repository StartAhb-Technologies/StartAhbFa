import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';


/* =========================================================
   RECOMMENDED SPACE MODEL
   ========================================================= */

interface RecommendedSpace {
  name: string;
  initials: string;
  type: string;
  iconClass: string;
}


/* =========================================================
   ACTIVITY MODEL
   ========================================================= */

interface ActivityItem {
  title: string;
  type: 'Task' | 'Story';
  key: string;
  space: string;
  avatars: string[];
  date: string;
}


/* =========================================================
   COMPONENT
   ========================================================= */

@Component({
  selector: 'app-for-you',

  standalone: true,

  imports: [CommonModule],

  templateUrl: './for-you.component.html',

  styleUrl: './for-you.component.scss'
})


export class ForYouComponent {


  /* =======================================================
     RECOMMENDED SPACES
     ======================================================= */

  recommendedSpaces: RecommendedSpace[] = [

    {
      name: 'Regulatory Intelligence',
      initials: 'RI',
      type: 'Software space',
      iconClass: 'regulatory-icon'
    },

    {
      name: 'Platform Assessments',
      initials: 'PA',
      type: 'Software space',
      iconClass: 'platform-icon'
    },

    {
      name: 'CloudOps',
      initials: 'CO',
      type: 'Software space',
      iconClass: 'cloudops-icon'
    }

  ];


  /* =======================================================
     ACTIVITY FILTERS
     ======================================================= */

  activityFilters: string[] = [

    'Recommended',

    'Assigned to me',

    'My agent sessions',

    'Starred',

    'Worked on',

    'Viewed'

  ];


  /* =======================================================
     DEFAULT FILTER
     ======================================================= */

  selectedFilter: string = 'Recommended';


  /* =======================================================
     ASSIGNED TO ME BADGE
     ======================================================= */

  assignedToMeCount: number = 3;


  /* =======================================================
     OLDER ACTIVITY
     ======================================================= */

  showOlderActivities: boolean = false;


  /* =======================================================
     SELECTED ACTIVITY
     ======================================================= */

  selectedActivity: ActivityItem | null = null;


  /* =======================================================
     AVATAR NAME MAP
     ======================================================= */

  avatarNames: { [key: string]: string } = {

    'AJ': 'Aarav Joshi',

    'RK': 'Rohan Kumar',

    'SM': 'Sneha Mehta',

    'PK': 'Priya Kapoor',

    'VN': 'Vikram Nair',

    'AS': 'Ananya Sharma',

    'RS': 'Rahul Singh',

    'MK': 'Meera Krishnan',

    'DP': 'Deepak Patel',

    'NS': 'Nisha Sharma',

    'AR': 'Arjun Rao',

    'KV': 'Kavya Verma'

  };


  /* =======================================================
     RECOMMENDED ACTIVITIES
     ======================================================= */

  recommendedActivities: ActivityItem[] = [

    {
      title: 'Map dynamic_options_type to the particular inventory type',
      type: 'Task',
      key: 'INA-4211',
      space: 'Regulatory Intelligence',
      avatars: ['AJ', 'RK', 'SM', 'PK', 'VN'],
      date: '2 days ago'
    },

    {
      title: 'Update inventory assessment configuration',
      type: 'Story',
      key: 'INA-4321',
      space: 'Platform Assessments',
      avatars: ['RK', 'AS'],
      date: '5 days ago'
    },

    {
      title: 'Review cloud resource validation rules',
      type: 'Task',
      key: 'INA-4140',
      space: 'CloudOps',
      avatars: ['SM', 'PK', 'VN', 'AR'],
      date: '1 week ago'
    },

    {
      title: 'Improve inventory type mapping',
      type: 'Task',
      key: 'INA-4275',
      space: 'Regulatory Intelligence',
      avatars: ['AJ', 'MK'],
      date: '2 weeks ago'
    }

  ];


  /* =======================================================
     ASSIGNED TO ME ACTIVITIES
     ======================================================= */

  assignedActivities: ActivityItem[] = [

    {
      title: 'Complete assessment workflow changes',
      type: 'Task',
      key: 'INA-4382',
      space: 'Platform Assessments',
      avatars: ['AJ', 'SM'],
      date: '1 day ago'
    },

    {
      title: 'Fix cloud inventory validation',
      type: 'Task',
      key: 'INA-4390',
      space: 'CloudOps',
      avatars: ['AJ', 'RK', 'PK'],
      date: '3 days ago'
    },

    {
      title: 'Review regulatory inventory mapping',
      type: 'Story',
      key: 'INA-4401',
      space: 'Regulatory Intelligence',
      avatars: ['AJ', 'VN'],
      date: '1 week ago'
    }

  ];


  /* =======================================================
     MY AGENT SESSIONS
     ======================================================= */

  agentActivities: ActivityItem[] = [

    {
      title: 'Inventory classification agent session',
      type: 'Task',
      key: 'INA-4310',
      space: 'Regulatory Intelligence',
      avatars: ['AS', 'MK'],
      date: '2 days ago'
    },

    {
      title: 'CloudOps resource discovery session',
      type: 'Story',
      key: 'INA-4332',
      space: 'CloudOps',
      avatars: ['DP', 'NS'],
      date: '6 days ago'
    }

  ];


  /* =======================================================
     STARRED ACTIVITIES
     ======================================================= */

  starredActivities: ActivityItem[] = [

    {
      title: 'Important inventory mapping configuration',
      type: 'Task',
      key: 'INA-4211',
      space: 'Regulatory Intelligence',
      avatars: ['AJ', 'RK', 'SM'],
      date: '2 days ago'
    },

    {
      title: 'Platform assessment workflow',
      type: 'Story',
      key: 'INA-4321',
      space: 'Platform Assessments',
      avatars: ['PK', 'VN'],
      date: '1 week ago'
    },

    {
      title: 'CloudOps validation rules',
      type: 'Task',
      key: 'INA-4140',
      space: 'CloudOps',
      avatars: ['AS', 'RS', 'MK'],
      date: '2 weeks ago'
    }

  ];


  /* =======================================================
     WORKED ON ACTIVITIES
     ======================================================= */

  workedOnActivities: ActivityItem[] = [

    {
      title: 'Update inventory processing logic',
      type: 'Task',
      key: 'INA-4250',
      space: 'Regulatory Intelligence',
      avatars: ['AJ', 'DP'],
      date: '3 days ago'
    },

    {
      title: 'Assessment dashboard improvements',
      type: 'Story',
      key: 'INA-4291',
      space: 'Platform Assessments',
      avatars: ['RK', 'NS', 'AS'],
      date: '1 week ago'
    }

  ];


  /* =======================================================
     VIEWED ACTIVITIES
     ======================================================= */

  viewedActivities: ActivityItem[] = [

    {
      title: 'Cloud resource assessment',
      type: 'Task',
      key: 'INA-4140',
      space: 'CloudOps',
      avatars: ['MK', 'AR'],
      date: 'Yesterday'
    },

    {
      title: 'Inventory type configuration',
      type: 'Story',
      key: 'INA-4211',
      space: 'Regulatory Intelligence',
      avatars: ['AJ', 'SM'],
      date: '4 days ago'
    }

  ];


  /* =======================================================
     OLDER ACTIVITIES
     ======================================================= */

  olderActivities: ActivityItem[] = [

    {
      title: 'Initial inventory configuration',
      type: 'Task',
      key: 'INA-4001',
      space: 'Regulatory Intelligence',
      avatars: ['AJ', 'RK', 'SM'],
      date: '2 months ago'
    },

    {
      title: 'Platform assessment setup',
      type: 'Story',
      key: 'INA-4025',
      space: 'Platform Assessments',
      avatars: ['PK', 'VN'],
      date: '3 months ago'
    },

    {
      title: 'CloudOps environment setup',
      type: 'Task',
      key: 'INA-3988',
      space: 'CloudOps',
      avatars: ['AS', 'RS', 'MK', 'DP'],
      date: '4 months ago'
    }

  ];


  /* =======================================================
     FILTERED CURRENT ACTIVITIES
     ======================================================= */

  get filteredActivities(): ActivityItem[] {

    switch (this.selectedFilter) {

      case 'Assigned to me':
        return this.assignedActivities;

      case 'My agent sessions':
        return this.agentActivities;

      case 'Starred':
        return this.starredActivities;

      case 'Worked on':
        return this.workedOnActivities;

      case 'Viewed':
        return this.viewedActivities;

      case 'Recommended':
      default:
        return this.recommendedActivities;

    }

  }


  /* =======================================================
     FILTERED OLDER ACTIVITIES
     ======================================================= */

  get filteredOlderActivities(): ActivityItem[] {

    /*
     * For the simple frontend POC, older activities are
     * displayed for every filter.
     *
     * This can later be connected to backend activity data.
     */

    return this.olderActivities;

  }


  /* =======================================================
     CHANGE ACTIVITY FILTER
     ======================================================= */

  selectFilter(filter: string): void {

    this.selectedFilter = filter;

    /*
     * No page reload happens here.
     * Angular updates only the displayed activity list.
     */

  }


  /* =======================================================
     TOGGLE OLDER ACTIVITIES
     * ======================================================= */

  toggleOlderActivities(): void {

    this.showOlderActivities =
      !this.showOlderActivities;

  }


  /* =======================================================
     OPEN ACTIVITY DETAILS
     ======================================================= */

  openActivity(activity: ActivityItem): void {

    this.selectedActivity = activity;

  }


  /* =======================================================
     CLOSE ACTIVITY DETAILS
     ======================================================= */

  closeActivity(): void {

    this.selectedActivity = null;

  }


  /* =======================================================
     AVATAR LIMIT
     ======================================================= */

  getVisibleAvatars(avatars: string[]): string[] {

    return avatars.slice(0, 4);

  }


  /* =======================================================
     AVATAR OVERFLOW
     ======================================================= */

  getAvatarOverflow(avatars: string[]): number {

    return Math.max(avatars.length - 4, 0);

  }


  /* =======================================================
     GET AVATAR FULL NAME
     ======================================================= */

  getAvatarName(initials: string): string {

    return this.avatarNames[initials] || initials;

  }


  /* =======================================================
     GET OVERFLOW USER NAMES
     ======================================================= */

  getOverflowAvatarNames(avatars: string[]): string {

    const hiddenAvatars = avatars.slice(4);

    return hiddenAvatars
      .map(avatar => this.getAvatarName(avatar))
      .join(', ');

  }


  /* =======================================================
     AVATAR COLOR
     ======================================================= */

  getAvatarClass(index: number): string {

    const avatarClasses: string[] = [

      'avatar-purple',

      'avatar-blue',

      'avatar-orange',

      'avatar-green',

      'avatar-pink'

    ];

    return avatarClasses[
      index % avatarClasses.length
    ];

  }


  /* =======================================================
     VIEW ALL SPACES
     ======================================================= */

  viewAllSpaces(): void {

    /*
     * Keep your application's existing Spaces navigation
     * here if this method already exists in your project.
     *
     * For this frontend POC no backend call is made.
     */

    console.log('View all spaces');

  }


  /* =======================================================
     OPEN SPACE
     ======================================================= */

  openSpace(spaceName: string): void {

    /*
     * Keep your existing routing/navigation logic here
     * if your project already has it.
     */

    console.log('Open space:', spaceName);

  }

}