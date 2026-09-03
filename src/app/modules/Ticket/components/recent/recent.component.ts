import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface RecentItem {
  id: number;
  title: string;
  time: string;
  workspace: string;
  type: 'board' | 'space' | 'ticket';
  category: 'yesterday' | 'week' | 'month';
  ticketKey?: string;
  url: string;
}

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
export class RecentComponent {

  searchText = '';

  openedMenuId: number | null = null;

  showRecent = true;

  items: RecentItem[] = [

    {
      id: 1,
      title: 'Intelligent Assessments Scrum',
      time: '1 day ago',
      workspace: 'Platform Assessments',
      type: 'board',
      category: 'yesterday',
      url: '/board/intelligent-assessments'
    },

    {
      id: 2,
      title: 'Platform Assessments',
      time: '1 day ago',
      workspace: 'Platform Assessments',
      type: 'space',
      category: 'yesterday',
      url: '/space/platform-assessments'
    },

    {
      id: 3,
      title: 'Error on template/question summary building stage on LKG8',
      time: '2 days ago',
      workspace: 'Platform Assessments',
      type: 'ticket',
      category: 'week',
      ticketKey: 'LKG8',
      url: '/ticket/LKG8'
    },

    {
      id: 4,
      title: '[Assessment-V2] Add API to expose attribute ...',
      time: '2 days ago',
      workspace: 'Platform Assessments',
      type: 'ticket',
      category: 'week',
      ticketKey: 'ASSESSMENT-V2',
      url: '/ticket/ASSESSMENT-V2'
    },

    {
      id: 5,
      title: 'API on template MS to return the map of questions',
      time: '6 days ago',
      workspace: 'Platform Assessments',
      type: 'ticket',
      category: 'month',
      ticketKey: 'TEMPLATE-API',
      url: '/ticket/TEMPLATE-API'
    },

    {
      id: 6,
      title: 'Modify the get next unanswered question API',
      time: '6 days ago',
      workspace: 'Platform Assessments',
      type: 'ticket',
      category: 'month',
      ticketKey: 'QUESTION-API',
      url: '/ticket/QUESTION-API'
    },

    {
      id: 7,
      title: 'Testing and debugging task for question intelligence',
      time: '6 days ago',
      workspace: 'Platform Assessments',
      type: 'ticket',
      category: 'month',
      ticketKey: 'TESTING',
      url: '/ticket/TESTING'
    },

    {
      id: 8,
      title: 'AI drafts review flow',
      time: '8 days ago',
      workspace: 'Platform Assessments',
      type: 'ticket',
      category: 'month',
      ticketKey: 'AI-DRAFTS',
      url: '/ticket/AI-DRAFTS'
    },

    {
      id: 9,
      title: 'Response Insights API need to include the suggestions',
      time: '8 days ago',
      workspace: 'Platform Assessments',
      type: 'ticket',
      category: 'month',
      ticketKey: 'RESPONSE-INSIGHTS',
      url: '/ticket/RESPONSE-INSIGHTS'
    },

    {
      id: 10,
      title: 'Agent should leverage inbuilt knowledge',
      time: '8 days ago',
      workspace: 'Platform Assessments',
      type: 'ticket',
      category: 'month',
      ticketKey: 'AGENT-KNOWLEDGE',
      url: '/ticket/AGENT-KNOWLEDGE'
    },

    {
      id: 11,
      title: 'Reduce the agent hallucinating',
      time: '8 days ago',
      workspace: 'Platform Assessments',
      type: 'ticket',
      category: 'month',
      ticketKey: 'HALLUCINATION',
      url: '/ticket/HALLUCINATION'
    },

    {
      id: 12,
      title: 'Clear the flag when answer is submitted',
      time: '8 days ago',
      workspace: 'Platform Assessments',
      type: 'ticket',
      category: 'month',
      ticketKey: 'CLEAR-FLAG',
      url: '/ticket/CLEAR-FLAG'
    }

  ];


  /* =========================
     SEARCH
  ========================= */

  get filteredItems(): RecentItem[] {

    const search =
      this.searchText.trim().toLowerCase();

    if (!search) {
      return this.items;
    }

    return this.items.filter(item =>

      item.title.toLowerCase().includes(search) ||

      item.workspace.toLowerCase().includes(search) ||

      (item.ticketKey ?? '')
        .toLowerCase()
        .includes(search)

    );
  }


  /* =========================
     GROUPING
  ========================= */

  get yesterdayItems(): RecentItem[] {

    return this.filteredItems.filter(
      item => item.category === 'yesterday'
    );

  }


  get weekItems(): RecentItem[] {

    return this.filteredItems.filter(
      item => item.category === 'week'
    );

  }


  get monthItems(): RecentItem[] {

    return this.filteredItems.filter(
      item => item.category === 'month'
    );

  }


  /* =========================
     ICON
  ========================= */

  getIcon(
    type: RecentItem['type']
  ): string {

    switch (type) {

      case 'board':
        return 'view_kanban';

      case 'space':
        return 'folder';

      case 'ticket':
        return 'task_alt';

      default:
        return 'history';

    }

  }


  /* =========================
     OPEN RECENT ITEM
  ========================= */

  openItem(item: RecentItem): void {

    console.log('Opening item:', item);

    alert(
      'Opening: ' + item.title
    );

  }


  /* =========================
     OPEN WORKSPACE
  ========================= */

  openWorkspace(item: RecentItem): void {

    console.log(
      'Opening workspace:',
      item.workspace
    );

    alert(
      'Opening workspace: ' +
      item.workspace
    );

  }


  /* =========================
     THREE DOT MENU
  ========================= */

  toggleMenu(id: number): void {

    if (this.openedMenuId === id) {

      this.openedMenuId = null;

    } else {

      this.openedMenuId = id;

    }

  }


  /* =========================
     OPEN IN NEW TAB
  ========================= */

  openNewTab(item: RecentItem): void {

    window.open(
      item.url,
      '_blank'
    );

    this.openedMenuId = null;

  }


  /* =========================
     COPY LINK
  ========================= */

  async copyLink(
    item: RecentItem
  ): Promise<void> {

    const link =
      window.location.origin +
      item.url;

    try {

      await navigator.clipboard.writeText(
        link
      );

      alert('Link copied');

    } catch {

      alert(
        'Unable to copy link'
      );

    }

    this.openedMenuId = null;

  }


  /* =========================
     REMOVE FROM RECENT
  ========================= */

  removeFromRecent(id: number): void {

    this.items =
      this.items.filter(
        item => item.id !== id
      );

    this.openedMenuId = null;

  }


  /* =========================
     CLOSE RECENT
  ========================= */

  closeRecent(): void {

    this.showRecent = false;

    this.openedMenuId = null;

  }


  /* =========================
     OPEN RECENT
  ========================= */

  openRecent(): void {

    this.showRecent = true;

  }

}