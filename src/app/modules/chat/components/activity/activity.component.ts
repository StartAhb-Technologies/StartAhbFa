import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface ActivityItem {
  id: number;
  title: string;
  type: string;
  icon: 'calendar' | 'message' | 'task' | 'notification';
  unread: boolean;
}

@Component({
  selector: 'app-activity',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './activity.component.html',
  styleUrls: ['./activity.component.scss']
})
export class ActivityComponent {

  activeFilter: 'unread' | 'mentions' = 'unread';

  selectedActivity: ActivityItem | null = null;

  activities: ActivityItem[] = [
    {
      id: 1,
      title: 'PNI Order Events Update',
      type: 'Chat',
      icon: 'calendar',
      unread: true
    }
  ];

  setFilter(filter: 'unread' | 'mentions'): void {
    this.activeFilter = filter;
  }

  selectActivity(activity: ActivityItem): void {
    this.selectedActivity = activity;
  }

  get filteredActivities(): ActivityItem[] {

    if (this.activeFilter === 'unread') {
      return this.activities.filter(
        activity => activity.unread
      );
    }

    return [];
  }
}