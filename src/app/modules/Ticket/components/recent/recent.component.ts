
import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  Subject,
  debounceTime,
  distinctUntilChanged,
  takeUntil
} from 'rxjs';

import { RecentService } from 'src/app/core/services/recent.service';
import { RecentItem } from 'src/app/models/recent-item.model';

@Component({
  selector: 'app-recent',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './recent.component.html',
  styleUrl: './recent.component.scss'
})
export class RecentComponent implements OnInit, OnDestroy {
  searchTerm = '';
  recentItems: RecentItem[] = [];

  todayItems: RecentItem[] = [];
  yesterdayItems: RecentItem[] = [];
  thisWeekItems: RecentItem[] = [];
  thisMonthItems: RecentItem[] = [];
  olderItems: RecentItem[] = [];

  isLoading = false;
  errorMessage = '';

  openOptionsKey: string | null = null;

  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();

  constructor(
    private recentService: RecentService,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(query => this.searchRecentItems(query));

    this.loadRecentItems();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  closeRecentActivity(): void {
    window.history.back();
  }

  loadRecentItems(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.recentService.getRecentItems()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: items => {
          this.recentItems = this.sortByRecent(items);
          this.organizeItems();
          this.isLoading = false;
        },
        error: error => {
          console.error('Failed to load recent items:', error);
          this.errorMessage =
            'Unable to load recent activity. Please try again.';
          this.isLoading = false;
        }
      });
  }

  trackRecentActivity(item: RecentItem): void {
    this.recentService
      .addOrUpdateRecentItem(item)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: updatedItem => {
          // Update the matching item with the latest activity timestamp.
          this.recentItems = [
            updatedItem,
            ...this.recentItems.filter(
              existing =>
                !(existing.id === updatedItem.id && existing.itemType === updatedItem.itemType)
            )
          ];

          this.organizeItems();
        },
        error: error => {
          console.error('Failed to update recent activity:', error);
        }
      });
  }

  onSearch(): void {
    this.searchSubject.next(this.searchTerm.trim());
  }

  private searchRecentItems(query: string): void {
    if (!query) {
      this.organizeItems(this.recentItems);
      this.isLoading = false;
      this.errorMessage = '';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.recentService.searchRecentItems(query)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: items => {
          this.organizeItems(this.sortByRecent(items));
          this.isLoading = false;
        },
        error: error => {
          console.error('Failed to search recent items:', error);
          this.errorMessage =
            'Unable to search recent activity. Please try again.';
          this.isLoading = false;
        }
      });
  }

  private sortByRecent(items: RecentItem[]): RecentItem[] {
    return [...items].sort(
      (a, b) =>
        new Date(b.lastAccessedAt).getTime() -
        new Date(a.lastAccessedAt).getTime()
    );
  }

  private organizeItems(items: RecentItem[] = this.recentItems): void {
    this.todayItems = [];
    this.yesterdayItems = [];
    this.thisWeekItems = [];
    this.thisMonthItems = [];
    this.olderItems = [];


    const now = new Date();
    const today = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const weekStart = new Date(today);
    weekStart.setDate(weekStart.getDate() - 6);

    const monthStart = new Date(today);
    monthStart.setDate(monthStart.getDate() - 29);

    for (const item of items) {
      const timestamp = new Date(item.lastAccessedAt);

      if (Number.isNaN(timestamp.getTime())) {
        continue;
      }

      const itemDate = new Date(
        timestamp.getFullYear(),
        timestamp.getMonth(),
        timestamp.getDate()
      );

      if (itemDate.getTime() === today.getTime()) {
        this.todayItems.push(item);
      } else if (itemDate.getTime() === yesterday.getTime()) {
        this.yesterdayItems.push(item);
      } else if (itemDate >= weekStart && itemDate < yesterday) {
        this.thisWeekItems.push(item);
      } else if (itemDate >= monthStart && itemDate < weekStart) {
        this.thisMonthItems.push(item);
      } else if (itemDate < monthStart) {
        this.olderItems.push(item);
      }
    }
  }

  get timelineGroups() {
    return [
      { title: 'Today', items: this.todayItems },
      { title: 'Yesterday', items: this.yesterdayItems },
      { title: 'This week', items: this.thisWeekItems },
      { title: 'This month', items: this.thisMonthItems },
      { title: 'Older', items: this.olderItems }
    ];
  }

  getRelativeTime(timestamp: string): string {
    const date = new Date(timestamp);

    if (Number.isNaN(date.getTime())) {
      return '';
    }

    const now = new Date();
    const today = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );

    const itemDate = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate()
    );

    const days = Math.round(
      (today.getTime() - itemDate.getTime()) / (24 * 60 * 60 * 1000)
    );

    if (days < 0) {
      return 'In the future';
    }

    if (days === 0) {
      return `Today, ${date.toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit'
      })}`;
    }

    if (days === 1) {
      return 'Yesterday';
    }

    if (days < 7) {
      return `${days} days ago`;
    }

    return date.toLocaleDateString([], {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  private getItemKey(item: RecentItem): string {
    return `${item.itemType}-${item.id}`;
  }

  toggleOptions(item: RecentItem): void {
    const key = this.getItemKey(item);

    this.openOptionsKey =
      this.openOptionsKey === key ? null : key;
  }

  isOptionsOpen(item: RecentItem): boolean {
    return this.openOptionsKey === this.getItemKey(item);
  }

  openItem(item: RecentItem): void {
    this.openOptionsKey = null;

    if (!item.navigationUrl) {
      this.errorMessage =
        'Navigation URL is not available for this item.';
      return;
    }

    this.errorMessage = '';

    this.trackRecentActivity(item);
    this.router.navigateByUrl(item.navigationUrl);
  }

  openItemInNewTab(item: RecentItem): void {
    this.openOptionsKey = null;

    if (!item.navigationUrl) {
      this.errorMessage =
        'Navigation URL is not available for this item.';
      return;
    }

    this.errorMessage = '';

    const url = this.router.serializeUrl(
      this.router.parseUrl(item.navigationUrl)
    );

    window.open(
      `${window.location.origin}${url}`,
      '_blank',
      'noopener,noreferrer'
    );
  }

  removeItem(item: RecentItem): void {
    this.openOptionsKey = null;
    this.errorMessage = '';

    this.recentService
      .removeRecentItem(item.id, item.itemType)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.recentItems = this.recentItems.filter(
            existing =>
              !(
                existing.id === item.id &&
                existing.itemType === item.itemType
              )
          );

          this.organizeItems();

          if (this.searchTerm.trim()) {
            this.searchSubject.next(this.searchTerm.trim());
          }
        },
        error: error => {
          console.error('Failed to remove recent item:', error);
          this.errorMessage =
            'Unable to remove this item from recent activity.';
        }
      });
  }

}
