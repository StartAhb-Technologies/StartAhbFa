import { Component } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';
interface StarredItem {
  title: string;
  type: string;
  id: string;
  project: string;
  icon: string;
  iconClass: string;
  isStarred: boolean;
}
@Component({
  selector: 'app-starred',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './starred.component.html',
  styleUrl: './starred.component.scss'
})
export class StarredComponent {
  // ================================
  // SEARCH
  // ================================
  searchText: string = '';
  // ================================
  // PROJECT FILTER
  // ================================
  selectedProject: string = 'All Projects';
  showProjectMenu: boolean = false;
  // ================================
  // SORT
  // ================================
  selectedSort: string = 'Newest first';
  showSortMenu: boolean = false;
  // ================================
  // THREE DOT MENU
  // ================================
  openMenuId: string | null = null;
  // ================================
  // VIEW ALL STARRED
  // ================================
  viewAllStarred: boolean = false;
  // ================================
  // STARRED ITEMS
  // ================================
  starredItems: StarredItem[] = [
    // 1
    {
      title:
        'Error on template/question summary building stage on LKG8',
      type: 'Task',
      id: 'INA-4217',
      project: 'Platform Assessments',
      icon: 'task_alt',
      iconClass: 'blue-icon',
      isStarred: true
    },
    // 2
    {
      title:
        'Testing and debugging task for question intelligence building',
      type: 'Story',
      id: 'INA-4321',
      project: 'Platform Assessments',
      // Green Story icon
      icon: 'bookmark',
      iconClass: 'green-icon',
      isStarred: true
    },
    // 3
    {
      title:
        'API on template MS to return the map of question name with the section',
      type: 'Story',
      id: 'INA-4152',
      project: 'Platform Assessments',
      icon: 'description',
      iconClass: 'blue-icon',
      isStarred: true
    },
    // 4
    {
      title:
        'Modify the get next unanswered question API to include the flagged question',
      type: 'Task',
      id: 'INA-4152',
      project: 'Platform Assessments',
      icon: 'description',
      iconClass: 'blue-icon',
      isStarred: true
    },
    // 5
    {
      title:
        'Notify respondent on teams on a new assessment',
      type: 'Story',
      id: 'INA-3669',
      project: 'Platform Assessments',
      // Green Story icon
      icon: 'bookmark',
      iconClass: 'green-icon',
      isStarred: true
    },
    // 6
    {
      title:
        'AI drafts review flow',
      type: 'Task',
      id: 'INA-4189',
      project: 'Platform Assessments',
      icon: 'groups',
      iconClass: 'purple-icon',
      isStarred: true
    },
    // 7
    {
      title:
        'Response Insights API need to include the suggestions',
      type: 'Task',
      id: 'INA-4190',
      project: 'Platform Assessments',
      icon: 'description',
      iconClass: 'blue-icon',
      isStarred: true
    },
    // 8
    {
      title:
        'Clear the flag when answer is submitted from CONVERSATIONAL_AGENT',
      type: 'Story',
      id: 'INA-4140',
      project: 'Platform Assessments',
      // Green Story icon
      icon: 'bookmark',
      iconClass: 'green-icon',
      isStarred: true
    },
    // 9
    {
      title:
        'Map dynamic_options_type to the particular inventory type',
      type: 'Task',
      id: 'INA-4187',
      project: 'Platform Assessments',
      icon: 'description',
      iconClass: 'blue-icon',
      isStarred: true
    },
    // 10
    {
      title:
     'Agent should leverage inbuilt knowledge and docs',
      type: 'Story',
      id: 'INA-3680',
      project: 'Platform Assessments',
      // Green Story icon
      icon: 'bookmark',
      iconClass: 'green-icon',
      isStarred: true
    }
  ];
  // ================================
  // CONSTRUCTOR
  // ================================
  constructor(
    private location: Location
  ) {}
  // ================================
  // FILTERED ITEMS
  // ================================
  get filteredItems(): StarredItem[] {
    let items = [...this.starredItems];
    // SEARCH
    if (this.searchText.trim()) {
      const search =
        this.searchText
          .toLowerCase()
          .trim();
      items = items.filter(item =>
        item.title
          .toLowerCase()
          .includes(search)
        ||
        item.id
          .toLowerCase()
          .includes(search)
        ||
        item.type
          .toLowerCase()
          .includes(search)
        ||
        item.project
          .toLowerCase()
          .includes(search)
      );
    }
    // PROJECT FILTER
    if (
      this.selectedProject !==
      'All Projects'
    ) {
      items = items.filter(
        item =>
          item.project ===
          this.selectedProject
      );
    }
    // VIEW ONLY STARRED
    if (this.viewAllStarred) {
      items = items.filter(
        item => item.isStarred
      );
    }
    // SORT
    if (
      this.selectedSort ===
      'Newest first'
    ) {
      items.reverse();
    }
    else if (
      this.selectedSort ===
      'A - Z'
    ) {
      items.sort(
        (a, b) =>
          a.title.localeCompare(b.title)
      );
    }
    else if (
      this.selectedSort ===
      'Z - A'
    ) {
      items.sort(
        (a, b) =>
          b.title.localeCompare(a.title)
      );
    }
    return items;
  }
  // ================================
  // STAR CLICK
  // ================================
  toggleStar(
    item: StarredItem
  ): void {
    item.isStarred =
      !item.isStarred;
    console.log(
      'Star changed:',
      item.id,
      item.isStarred
    );
    /*
      FUTURE BACKEND:

      API call can be added here.

      Example:
      this.starredService
        .updateStar(
          item.id,
          item.isStarred
        )
        .subscribe();
    */
  }
  // ================================
  // PROJECT MENU
  // ================================
  toggleProjectMenu(): void {
    this.showProjectMenu =
      !this.showProjectMenu;
    this.showSortMenu = false;
    this.openMenuId = null;
  }
  // ================================
  // SELECT PROJECT
  // ================================
  selectProject(
    project: string
  ): void {
    this.selectedProject =
      project;
    this.showProjectMenu =
      false;
  }
  // ================================
  // SORT MENU
  // ================================
  toggleSortMenu(): void {
    this.showSortMenu =
      !this.showSortMenu;
    this.showProjectMenu =
      false;
    this.openMenuId = null;
  }
  // ================================
  // SELECT SORT
  // ================================
  selectSort(
    sort: string
  ): void {
    this.selectedSort =
      sort;
    this.showSortMenu =
      false;
  }
  // ================================
  // MORE MENU
  // ================================
  toggleMoreMenu(
    id: string
  ): void {
    if (this.openMenuId === id) {
      this.openMenuId = null;
    } else {
      this.openMenuId = id;
    }
  }
  // ================================
  // VIEW ITEM
  // ================================
  viewItem(
    item: StarredItem
  ): void {
    console.log(
      'View item:',
      item
    );
    this.openMenuId = null;
    /*
      Future backend/navigation
      can be added here.
    */
  }
  // ================================
  // REMOVE STAR
  // ================================
  removeStar(
    item: StarredItem
  ): void {
    item.isStarred = false;
    this.openMenuId = null;
    console.log(
      'Removed star:',
      item.id
    );
  }
  // ================================
  // VIEW ALL STARRED
  // ================================
  toggleViewAllStarred(): void {
    this.viewAllStarred =
      !this.viewAllStarred;
  }
  // ================================
  // CLOSE
  // ================================
  closeStarred(): void {
    this.location.back();
  }
}