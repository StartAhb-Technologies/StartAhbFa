import { Component, OnInit } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  StarredService,
  StarredItemResponse
} from '../../../../services/starred.service';
import { Router } from '@angular/router';

interface StarredItem {
  title: string;
  type: string;
  id: string;
  project: string;
  icon: string;
  iconClass: string;
  isStarred: boolean;
  taskId: number;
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


export class StarredComponent implements OnInit {

  // =====================================================
  // SEARCH
  // =====================================================

  searchText: string = '';


  // =====================================================
  // PROJECT FILTER
  // =====================================================

  selectedProject: string = 'All Projects';

  showProjectMenu: boolean = false;


  // =====================================================
  // SORT
  // =====================================================

  selectedSort: string = 'Newest first';

  showSortMenu: boolean = false;


  // =====================================================
  // THREE DOT MENU
  // =====================================================

  openMenuId: string | null = null;


  // =====================================================
  // VIEW ALL STARRED
  // =====================================================

  viewAllStarred: boolean = false;


  // =====================================================
  // STARRED ITEMS
  // =====================================================

  starredItems: StarredItem[] = [];


  // =====================================================
  // CONSTRUCTOR
  // =====================================================

 constructor(
  private location: Location,
  private starredService: StarredService,
  private router: Router
) {}

  // =====================================================
  // INIT
  // =====================================================

  ngOnInit(): void {
    this.loadStarredItems();
  }


  // =====================================================
  // LOAD STARRED ITEMS FROM BACKEND
  // =====================================================

  loadStarredItems(): void {

  console.log('Calling starred API...');

  this.starredService.getStarredItems().subscribe({

    next: (items: StarredItemResponse[]) => {

      console.log('========== STARRED DEBUG ==========');
console.log('API RESPONSE:', items);
console.log('API RESPONSE LENGTH:', items.length);

this.starredItems = items.map((item) => {

  return {
    title: item.title,
    type: item.type,
    id: String(item.taskId),
    project: 'Platform Assessments',
    icon: this.getIcon(item.type),
    iconClass: this.getIconClass(item.type),
    isStarred: item.starred,
    taskId: item.taskId
  };

});

console.log('FINAL STARRED ITEMS:', this.starredItems);
console.log('FINAL LENGTH:', this.starredItems.length);
console.log('===================================');
    },

    error: (error) => {

      console.error('STARRED API ERROR:', error);
      console.error('STATUS:', error.status);
      console.error('ERROR:', error.error);

    }

  });

}

  // =====================================================
  // ICON
  // =====================================================

  getIcon(type: string): string {

    if (type === 'TICKET') {
      return 'task_alt';
    }

    if (type === 'SUBTASK') {
      return 'description';
    }

    return 'bookmark';
  }


  // =====================================================
  // ICON CLASS
  // =====================================================

  getIconClass(type: string): string {

    if (type === 'TICKET') {
      return 'blue-icon';
    }

    if (type === 'SUBTASK') {
      return 'blue-icon';
    }

    return 'green-icon';
  }


  // =====================================================
  // FILTERED ITEMS
  // =====================================================

  get filteredItems(): StarredItem[] { 

  console.log('FILTERED ITEMS GETTER:', this.starredItems);
 
  let items = [...this.starredItems];


    // ===================================================
    // SEARCH
    // ===================================================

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


    // ===================================================
    // PROJECT FILTER
    // ===================================================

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


    // ===================================================
    // VIEW ONLY STARRED
    // ===================================================

    if (this.viewAllStarred) {

      items = items.filter(
        item =>
          item.isStarred
      );

    }


    // ===================================================
    // SORT
    // ===================================================

    if (
      this.selectedSort ===
      'Newest first'
    ) {

      items.reverse();

    }

    else if (
      this.selectedSort ===
      'Oldest first'
    ) {

      // Keep original backend order

    }

    else if (
      this.selectedSort ===
      'A - Z'
    ) {

      items.sort(
        (a, b) =>
          a.title.localeCompare(
            b.title
          )
      );

    }

    else if (
      this.selectedSort ===
      'Z - A'
    ) {

      items.sort(
        (a, b) =>
          b.title.localeCompare(
            a.title
          )
      );

    }


    return items;

  }


  // =====================================================
  // STAR CLICK
  // =====================================================

  toggleStar(
    item: StarredItem
  ): void {

    // ===================================================
    // REMOVE STAR
    // ===================================================

    if (item.isStarred) {

      this.starredService
        .removeStar(item.taskId)
        .subscribe({

          next: (response) => {

            console.log(
              'Star removed successfully:',
              response
            );

            item.isStarred = false;

            // Remove from starred page
            this.starredItems =
              this.starredItems.filter(
                currentItem =>
                  currentItem.taskId !==
                  item.taskId
              );

          },

          error: (error) => {

            console.error(
              'Failed to remove star:',
              error
            );

          }

        });

    }


    // ===================================================
    // ADD STAR
    // ===================================================

    else {

      this.starredService
        .addStar(item.taskId)
        .subscribe({

          next: (response) => {

            console.log(
              'Star added successfully:',
              response
            );

            item.isStarred = true;

          },

          error: (error) => {

            console.error(
              'Failed to add star:',
              error
            );

          }

        });

    }

  }


  // =====================================================
  // PROJECT MENU
  // =====================================================

  toggleProjectMenu(): void {

    this.showProjectMenu =
      !this.showProjectMenu;

    this.showSortMenu = false;

    this.openMenuId = null;

  }


  // =====================================================
  // SELECT PROJECT
  // =====================================================

 selectProject(project: string): void {

  console.log('PROJECT SELECTED:', project);

  this.selectedProject = project;

  this.showProjectMenu = false;

  this.showSortMenu = false;

  this.openMenuId = null;

}

  // =====================================================
  // SORT MENU
  // =====================================================

 toggleSortMenu(): void {

  console.log('SORT BUTTON CLICKED');

  this.showSortMenu = !this.showSortMenu;

  console.log('showSortMenu:', this.showSortMenu);

  this.showProjectMenu = false;
  this.openMenuId = null;

}


  // =====================================================
  // SELECT SORT
  // =====================================================

   selectSort(sort: string): void {

  console.log('SORT SELECTED:', sort);

  this.selectedSort = sort;

  this.showSortMenu = false;

  this.showProjectMenu = false;

  this.openMenuId = null;
}

  // =====================================================
  // MORE MENU
  // =====================================================

  toggleMoreMenu(
    id: string
  ): void {

    if (
      this.openMenuId === id
    ) {

      this.openMenuId = null;

    }

    else {

      this.openMenuId = id;

    }

  }


  // =====================================================
  // VIEW ITEM
  // =====================================================

 viewItem(item: StarredItem): void {

  console.log('View item:', item);

  this.openMenuId = null;

  this.router.navigate(
    ['/layout/ticket/taskcard'],
    {
      queryParams: {
        taskId: item.taskId
      }
    }
  );

}


  // =====================================================
  // REMOVE STAR FROM THREE DOT MENU
  // =====================================================

  removeStar(
    item: StarredItem
  ): void {

    this.starredService
      .removeStar(item.taskId)
      .subscribe({

        next: (response) => {

          console.log(
            'Removed star:',
            response
          );

          this.starredItems =
            this.starredItems.filter(
              currentItem =>
                currentItem.taskId !==
                item.taskId
            );

          this.openMenuId = null;

        },

        error: (error) => {

          console.error(
            'Failed to remove star:',
            error
          );

        }

      });

  }


  // =====================================================
  // VIEW ALL STARRED
  // =====================================================

  toggleViewAllStarred(): void {

    this.viewAllStarred =
      !this.viewAllStarred;

  }


  // =====================================================
  // CLOSE
  // =====================================================

  closeStarred(): void {

    this.location.back();

  }

}