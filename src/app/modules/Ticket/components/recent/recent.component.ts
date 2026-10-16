import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RecentService } from 'src/app/core/services/recent.service';
import { RecentItem, RecentItemType } from 'src/app/models/recent-item.model';

@Component({
  selector: 'app-recent',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './recent.component.html',
  styleUrl: './recent.component.scss'
})
export class RecentComponent implements OnInit {
  searchTerm = '';
  recentItems: RecentItem[] = [];

  todayItems: RecentItem[] = [];
  yesterdayItems: RecentItem[] = [];
  thisWeekItems: RecentItem[] = [];
  thisMonthItems: RecentItem[] = [];

  isLoading = false;
  errorMessage = '';

  openOptionsKey: string | null = null;

  toggleOptions(item: RecentItem): void {
    const key = `${item.itemType}-${item.id}`;
    this.openOptionsKey = this.openOptionsKey === key ? null : key;
  }

  isOptionsOpen(item: RecentItem): boolean {
    return this.openOptionsKey === `${item.itemType}-${item.id}`;
  }

  openItem(item: RecentItem): void {
    this.openOptionsKey = null;

    if (!item.navigationUrl) {
      this.errorMessage = 'Navigation URL is not available for this item.';
      return;
    }

    this.router.navigateByUrl(item.navigationUrl);
  }

  openItemInNewTab(item: RecentItem): void {
    this.openOptionsKey = null;

    if (!item.navigationUrl) {
      this.errorMessage = 'Navigation URL is not available for this item.';
      return;
    }

    window.open(item.navigationUrl, '_blank', 'noopener,noreferrer');
  }

  get timelineGroups() {
    return [
      { title: 'Today', items: this.todayItems },
      { title: 'Yesterday', items: this.yesterdayItems },
      { title: 'This week', items: this.thisWeekItems },
      { title: 'This month', items: this.thisMonthItems }
    ]
  }

  constructor(
    private recentService: RecentService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.loadRecentItems();
  }

  loadRecentItems(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.recentService.getRecentItems().subscribe({
      next: items => {
        console.log('API items:', items);

        this.recentItems = items;

        console.log('Mapped items:', this.recentItems);

        this.organizeItems();

        console.log('Today:', this.todayItems);
        console.log('Yesterday:', this.yesterdayItems);
        console.log('This week:', this.thisWeekItems);
        console.log('This month:', this.thisMonthItems);

        this.isLoading = false;
      },
      error: (error) => {
        console.error('Failed to load recent items:', error);
        this.errorMessage = 'Unable to load recent items. Please try again.';
        this.isLoading = false;
      }
    });
  }

  onSearch(): void {
    const query = this.searchTerm.trim();

    if (!query) {
      this.organizeItems();
      return;
    }

    this.recentService.searchRecentItems(query).subscribe({
      next: (items) => {
        this.organizeItems(items);
      },
      error: (error) => {
        console.error('Failed to search recent items:', error);
        this.errorMessage = 'Unable to search recent items.';
      }
    });
  }

  private organizeItems(items: RecentItem[] = this.recentItems): void {
    this.todayItems = [];
    this.yesterdayItems = [];
    this.thisWeekItems = [];
    this.thisMonthItems = [];

    for (const item of items) {
      const timestamp = new Date(item.lastAccessedAt);

      if (isNaN(timestamp.getTime())) {
        console.error('Invalid timestamp for recent item:', item);
        continue;
      }

      const days = this.getDaysDifference(timestamp);

      if (days === 0) {
        this.todayItems.push(item);
      } else if (days === 1) {
        this.yesterdayItems.push(item);
      } else if (days >= 2 && days <= 7) {
        this.thisWeekItems.push(item);
      } else if (days > 7 && days <= 30) {
        this.thisMonthItems.push(item);
      }
    }

    console.log('Grouped recent items:', {
      today: this.todayItems,
      yesterday: this.yesterdayItems,
      thisWeek: this.thisWeekItems,
      thisMonth: this.thisMonthItems
    });
  }

  private getDaysDifference(date: Date): number {
    const now = new Date();

    const today = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );

    const target = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate()
    );

    return Math.floor(
      (today.getTime() - target.getTime()) /
      (1000 * 60 * 60 * 24)
    );
  }

  getRelativeTime(timestamp: string): string {
    const days = this.getDaysDifference(new Date(timestamp));

    if (days === 0) {
      return 'Today';
    }

    if (days === 1) {
      return '1 day ago';
    }

    return `${days} days ago`;
  }

  removeItem(item: RecentItem): void {
    this.recentService
      .removeRecentItem(item.id, item.itemType)
      .subscribe({
        next: () => {
          this.recentItems = this.recentItems.filter(
            current =>
              !(
                current.id === item.id &&
                current.itemType === item.itemType
              )
          );

          this.onSearch();
          if (!this.searchTerm.trim()) {
            this.organizeItems();
          }
        },
        error: (error) => {
          console.error('Failed to remove recent item:', error);
          this.errorMessage = 'Unable to remove this recent item.';
        }
      });
  }
}