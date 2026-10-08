// import { Component } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { FormsModule } from '@angular/forms';

// interface RecentItem {
//   id: number;
//   title: string;
//   time: string;
//   workspace: string;
//   type: 'board' | 'space' | 'ticket';
//   category: 'yesterday' | 'week' | 'month';
//   ticketKey?: string;
//   url: string;
// }

// @Component({
//   selector: 'app-recent',
//   standalone: true,
//   imports: [
//     CommonModule,
//     FormsModule
//   ],
//   templateUrl: './recent.component.html',
//   styleUrl: './recent.component.scss'
// })
// export class RecentComponent {

//   searchText = '';

//   openedMenuId: number | null = null;

//   showRecent = true;

//   items: RecentItem[] = [

//     {
//       id: 1,
//       title: 'Intelligent Assessments Scrum',
//       time: '1 day ago',
//       workspace: 'Platform Assessments',
//       type: 'board',
//       category: 'yesterday',
//       url: '/board/intelligent-assessments'
//     },

//     {
//       id: 2,
//       title: 'Platform Assessments',
//       time: '1 day ago',
//       workspace: 'Platform Assessments',
//       type: 'space',
//       category: 'yesterday',
//       url: '/space/platform-assessments'
//     },

//     {
//       id: 3,
//       title: 'Error on template/question summary building stage on LKG8',
//       time: '2 days ago',
//       workspace: 'Platform Assessments',
//       type: 'ticket',
//       category: 'week',
//       ticketKey: 'LKG8',
//       url: '/ticket/LKG8'
//     },

//     {
//       id: 4,
//       title: '[Assessment-V2] Add API to expose attribute ...',
//       time: '2 days ago',
//       workspace: 'Platform Assessments',
//       type: 'ticket',
//       category: 'week',
//       ticketKey: 'ASSESSMENT-V2',
//       url: '/ticket/ASSESSMENT-V2'
//     },

//     {
//       id: 5,
//       title: 'API on template MS to return the map of questions',
//       time: '6 days ago',
//       workspace: 'Platform Assessments',
//       type: 'ticket',
//       category: 'month',
//       ticketKey: 'TEMPLATE-API',
//       url: '/ticket/TEMPLATE-API'
//     },

//     {
//       id: 6,
//       title: 'Modify the get next unanswered question API',
//       time: '6 days ago',
//       workspace: 'Platform Assessments',
//       type: 'ticket',
//       category: 'month',
//       ticketKey: 'QUESTION-API',
//       url: '/ticket/QUESTION-API'
//     },

//     {
//       id: 7,
//       title: 'Testing and debugging task for question intelligence',
//       time: '6 days ago',
//       workspace: 'Platform Assessments',
//       type: 'ticket',
//       category: 'month',
//       ticketKey: 'TESTING',
//       url: '/ticket/TESTING'
//     },

//     {
//       id: 8,
//       title: 'AI drafts review flow',
//       time: '8 days ago',
//       workspace: 'Platform Assessments',
//       type: 'ticket',
//       category: 'month',
//       ticketKey: 'AI-DRAFTS',
//       url: '/ticket/AI-DRAFTS'
//     },

//     {
//       id: 9,
//       title: 'Response Insights API need to include the suggestions',
//       time: '8 days ago',
//       workspace: 'Platform Assessments',
//       type: 'ticket',
//       category: 'month',
//       ticketKey: 'RESPONSE-INSIGHTS',
//       url: '/ticket/RESPONSE-INSIGHTS'
//     },

//     {
//       id: 10,
//       title: 'Agent should leverage inbuilt knowledge',
//       time: '8 days ago',
//       workspace: 'Platform Assessments',
//       type: 'ticket',
//       category: 'month',
//       ticketKey: 'AGENT-KNOWLEDGE',
//       url: '/ticket/AGENT-KNOWLEDGE'
//     },

//     {
//       id: 11,
//       title: 'Reduce the agent hallucinating',
//       time: '8 days ago',
//       workspace: 'Platform Assessments',
//       type: 'ticket',
//       category: 'month',
//       ticketKey: 'HALLUCINATION',
//       url: '/ticket/HALLUCINATION'
//     },

//     {
//       id: 12,
//       title: 'Clear the flag when answer is submitted',
//       time: '8 days ago',
//       workspace: 'Platform Assessments',
//       type: 'ticket',
//       category: 'month',
//       ticketKey: 'CLEAR-FLAG',
//       url: '/ticket/CLEAR-FLAG'
//     }

//   ];


//   /* =========================
//      SEARCH
//   ========================= */

//   get filteredItems(): RecentItem[] {

//     const search =
//       this.searchText.trim().toLowerCase();

//     if (!search) {
//       return this.items;
//     }

//     return this.items.filter(item =>

//       item.title.toLowerCase().includes(search) ||

//       item.workspace.toLowerCase().includes(search) ||

//       (item.ticketKey ?? '')
//         .toLowerCase()
//         .includes(search)

//     );
//   }


  /* =========================
     GROUPING
  ========================= */

  // get yesterdayItems(): RecentItem[] {

  //   return this.filteredItems.filter(
  //     item => item.category === 'yesterday'
  //   );

  // }


  // get weekItems(): RecentItem[] {

  //   return this.filteredItems.filter(
  //     item => item.category === 'week'
  //   );

  // }


  // get monthItems(): RecentItem[] {

  //   return this.filteredItems.filter(
  //     item => item.category === 'month'
  //   );

  // }


  /* =========================
     ICON
  ========================= */

  // getIcon(
  //   type: RecentItem['type']
  // ): string {

  //   switch (type) {

  //     case 'board':
  //       return 'view_kanban';

  //     case 'space':
  //       return 'folder';

  //     case 'ticket':
  //       return 'task_alt';

  //     default:
  //       return 'history';

  //   }

  // }


  /* =========================
     OPEN RECENT ITEM
  ========================= */

  // openItem(item: RecentItem): void {

  //   console.log('Opening item:', item);

  //   alert(
  //     'Opening: ' + item.title
  //   );

  // }


  /* =========================
     OPEN WORKSPACE
  ========================= */

  // openWorkspace(item: RecentItem): void {

  //   console.log(
  //     'Opening workspace:',
  //     item.workspace
  //   );

  //   alert(
  //     'Opening workspace: ' +
  //     item.workspace
  //   );

  // }


  /* =========================
     THREE DOT MENU
  ========================= */

  // toggleMenu(id: number): void {

  //   if (this.openedMenuId === id) {

  //     this.openedMenuId = null;

  //   } else {

  //     this.openedMenuId = id;

  //   }

  // }


  /* =========================
     OPEN IN NEW TAB
  ========================= */

  // openNewTab(item: RecentItem): void {

  //   window.open(
  //     item.url,
  //     '_blank'
  //   );

  //   this.openedMenuId = null;

  // }


  /* =========================
     COPY LINK
  ========================= */

  // async copyLink(
  //   item: RecentItem
  // ): Promise<void> {

  //   const link =
  //     window.location.origin +
  //     item.url;

  //   try {

  //     await navigator.clipboard.writeText(
  //       link
  //     );

  //     alert('Link copied');

  //   } catch {

  //     alert(
  //       'Unable to copy link'
  //     );

  //   }

  //   this.openedMenuId = null;

  // }


  /* =========================
     REMOVE FROM RECENT
  ========================= */

  // removeFromRecent(id: number): void {

  //   this.items =
  //     this.items.filter(
  //       item => item.id !== id
  //     );

  //   this.openedMenuId = null;

  // }


  /* =========================
     CLOSE RECENT
  ========================= */

  // closeRecent(): void {

  //   this.showRecent = false;

  //   this.openedMenuId = null;

  // }


  /* =========================
     OPEN RECENT
  ========================= */

//   openRecent(): void {

//     this.showRecent = true;

//   }

// }

import { Component, HostListener, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, of } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap, takeUntil, tap } from 'rxjs/operators';

import { RecentService } from 'src/app/core/services/Ticket/recent.service';
import { BoardContextService } from 'src/app/core/services/Ticket/board-context.service';
import { RecentItemResponse } from 'src/app/models/Recent.model';

export type RecentSection = 'Today' | 'Yesterday' | 'This week' | 'This month' | 'Older';
export type RecentType = 'board' | 'space' | 'ticket';

/** View model built from the backend's RecentItemResponse. */
export interface RecentItem {
  id: number;              // recentId (used for DELETE)
  itemId: number;          // id of the board / space / ticket itself
  title: string;
  ticketKey: string | null;
  time: string;            // "2 days ago", computed here from lastAccessedAt
  section: RecentSection;  // computed here from lastAccessedAt
  category: string;        // space / workspace name
  type: RecentType;
  spaceId: number | null;
  boardId: number | null;
  url: string;
}

interface RecentGroup {
  label: RecentSection;
  items: RecentItem[];
}

@Component({
  selector: 'app-recent',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './recent.component.html',
  styleUrl: './recent.component.scss'
})
export class RecentComponent implements OnInit, OnDestroy {

  searchText = '';
  openedMenuId: number | null = null;
  showRecent = true;

  items: RecentItem[] = [];
  loading = false;
  errorMessage = '';

  private readonly sectionOrder: RecentSection[] =
    ['Today', 'Yesterday', 'This week', 'This month', 'Older'];

  private readonly search$ = new Subject<string>();
  private readonly destroy$ = new Subject<void>();

  constructor(
    private recentService: RecentService,
    private boardContext: BoardContextService,
    private router: Router
  ) {}

  /* ========== LIFECYCLE ========== */

  ngOnInit(): void {
    // 1) show whatever was cached in LocalStorage right away (instant paint)
    const cached = this.readCache();
    if (cached.length > 0) {
      this.items = cached.map(r => this.toViewModel(r));
    }

    // 2) search goes to the backend (name, issue key, summary, space name), debounced
    this.search$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        tap(() => { this.loading = true; this.errorMessage = ''; }),
        switchMap(text =>
          this.recentService.getRecent(text).pipe(
            catchError(err => {
              this.handleLoadError(err);
              return of(null);
            })
          )
        ),
        takeUntil(this.destroy$)
      )
      .subscribe(result => {
        this.loading = false;
        if (result) {
          this.applyServerResult(result, this.searchText.trim() === '');
        }
      });

    // 3) the server is the source of truth: load the real list
    this.loadRecent();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /* ========== LOAD / SEARCH ========== */

  loadRecent(): void {
    this.loading = true;
    this.errorMessage = '';
    this.recentService.getRecent().subscribe({
      next: result => {
        this.loading = false;
        this.applyServerResult(result, true);
      },
      error: err => {
        this.loading = false;
        this.handleLoadError(err);
      }
    });
  }

  onSearchChange(text: string): void {
    this.search$.next(text ?? '');
  }

  private applyServerResult(result: RecentItemResponse[], isFullList: boolean): void {
    this.items = result.map(r => this.toViewModel(r));
    if (isFullList) {
      this.writeCache(result); // only the unfiltered list is cached
    }
  }

  private handleLoadError(err: any): void {
    // keep showing cached items if there are any
    const status = err?.status;
    if (status === 401 || status === 403) {
      this.errorMessage = 'You are not allowed to view recent items. Please log in again.';
    } else if (status === 400) {
      this.errorMessage = err?.error?.message || 'Invalid search.';
    } else {
      this.errorMessage = 'Could not load recent items. Showing the last saved list.';
    }
  }

  /* ========== GROUPING (items already arrive newest-first) ========== */

  get filteredItems(): RecentItem[] {
    return this.items; // searching is done by the backend
  }

  get groups(): RecentGroup[] {
    const filtered = this.filteredItems;
    return this.sectionOrder
      .map(label => ({ label, items: filtered.filter(i => i.section === label) }))
      .filter(group => group.items.length > 0);
  }

  trackById(_: number, item: RecentItem): number {
    return item.id;
  }

  /* ========== ACTIONS ========== */

  openItem(item: RecentItem): void {
    this.touch(item);
    this.openedMenuId = null;

    if (item.type === 'space') {
      this.router.navigate(['/layout/ticket/spaces']);
      return;
    }

    // board, or a ticket (open the board it belongs to)
    const boardId = item.type === 'board' ? item.itemId : item.boardId;
    if (boardId) {
      this.boardContext.selectBoard(boardId);
    }
    this.router.navigate(['/layout/ticket/boards']);
  }

  openWorkspace(item: RecentItem): void {
    this.openedMenuId = null;
    this.router.navigate(['/layout/ticket/spaces']);
  }

  toggleMenu(id: number, event?: Event): void {
    event?.stopPropagation();
    this.openedMenuId = this.openedMenuId === id ? null : id;
  }

  @HostListener('document:click')
  closeMenu(): void {
    this.openedMenuId = null;
  }

  openNewTab(item: RecentItem): void {
    window.open(item.url, '_blank');
    this.openedMenuId = null;
  }

  async copyLink(item: RecentItem): Promise<void> {
    const link = window.location.origin + item.url;
    try {
      await navigator.clipboard.writeText(link);
      alert('Link copied');
    } catch {
      alert('Unable to copy link');
    }
    this.openedMenuId = null;
  }

  removeFromRecent(id: number): void {
    this.openedMenuId = null;
    this.recentService.removeRecent(id).subscribe({
      next: () => this.dropLocally(id),
      error: err => {
        if (err?.status === 404) {
          this.dropLocally(id); // already gone on the server
        } else {
          this.errorMessage = 'Could not remove the item. Please try again.';
        }
      }
    });
  }

  closeRecent(): void {
    this.showRecent = false;
    this.openedMenuId = null;
  }

  openRecent(): void {
    this.showRecent = true;
  }

  /** Refreshes the item's timestamp on the server when it is opened from this page. */
  private touch(item: RecentItem): void {
    const itemType = item.type.toUpperCase() as 'BOARD' | 'SPACE' | 'TICKET';
    this.recentService.recordRecent({ itemType, itemId: item.itemId }).subscribe({
      error: () => { /* non-critical */ }
    });
  }

  private dropLocally(recentId: number): void {
    this.items = this.items.filter(i => i.id !== recentId);
    const cached = this.readCache().filter(r => r.recentId !== recentId);
    this.writeCache(cached);
  }

  /* ========== MAPPING + TIME ========== */

  private toViewModel(r: RecentItemResponse): RecentItem {
    const type = r.itemType.toLowerCase() as RecentType;
    const when = this.parseTimestamp(r.lastAccessedAt);
    return {
      id: r.recentId,
      itemId: r.itemId,
      title: r.itemName,
      ticketKey: r.issueKey,
      time: this.relativeTime(when),
      section: this.sectionFor(when),
      category: r.spaceName ?? '',
      type,
      spaceId: r.spaceId,
      boardId: r.boardId,
      url: type === 'space' ? '/layout/ticket/spaces' : '/layout/ticket/boards'
    };
  }

  /** The backend sends a zone-less LocalDateTime; trim extra fraction digits so every browser parses it. */
  private parseTimestamp(value: string): Date {
    return new Date((value ?? '').replace(/(\.\d{3})\d+/, '$1'));
  }

  private startOfDay(d: Date): Date {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }

  private daysAgo(when: Date): number {
    const ms = this.startOfDay(new Date()).getTime() - this.startOfDay(when).getTime();
    return Math.max(0, Math.round(ms / 86_400_000));
  }

  private sectionFor(when: Date): RecentSection {
    if (isNaN(when.getTime())) {
      return 'Older';
    }
    const days = this.daysAgo(when);
    if (days === 0) { return 'Today'; }
    if (days === 1) { return 'Yesterday'; }
    if (days <= 7)  { return 'This week'; }
    if (days <= 30) { return 'This month'; }
    return 'Older';
  }

  private relativeTime(when: Date): string {
    if (isNaN(when.getTime())) {
      return '';
    }
    const minutes = Math.floor((Date.now() - when.getTime()) / 60_000);
    if (minutes < 1)  { return 'Just now'; }
    if (minutes < 60) { return `${minutes} min ago`; }
    const hours = Math.floor(minutes / 60);
    if (hours < 24 && this.daysAgo(when) === 0) {
      return hours === 1 ? '1 hour ago' : `${hours} hours ago`;
    }
    const days = this.daysAgo(when);
    return days === 1 ? '1 day ago' : `${days} days ago`;
  }

  /* ========== LOCALSTORAGE CACHE (per user, the server stays the source of truth) ========== */

  private cacheKey(): string {
    return `recent_items_${localStorage.getItem('userId') ?? 'anonymous'}`;
  }

  private readCache(): RecentItemResponse[] {
    try {
      const raw = localStorage.getItem(this.cacheKey());
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private writeCache(list: RecentItemResponse[]): void {
    try {
      localStorage.setItem(this.cacheKey(), JSON.stringify(list));
    } catch {
      /* storage full or unavailable: ignore */
    }
  }
}
