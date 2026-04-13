import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from 'src/app/core/services/userservice/user.service';

@Component({
  selector: 'app-teams',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './teams.component.html',
  styleUrl: './teams.component.scss'
})
export class TeamsComponent {

  selectedStatus: string = 'all';
  selectedUserType: string = 'all';
  selectedSort: string = 'default';

  searchText: string = '';
  hovered: string = '';
  isManagerOpen: boolean = false;
  noUserFound: boolean = false;

  filteredUsers: any[] = [];
  selectedManager: any = null;
  usersList: any[] = [];

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private userService: UserService
  ) {}

  ngOnInit() {
    this.loadUsers();

    this.route.queryParams.subscribe(params => {
      this.searchText = params['manager'] || '';
      this.selectedStatus = params['status'] || 'all';
      this.selectedUserType = params['userType'] || 'all';

      this.selectedManager = this.searchText
        ? this.usersList.find(u =>
            (`${u.firstName} ${u.lastName}`.toLowerCase() === this.searchText.toLowerCase())
          )
        : null;

      this.applyFilters();
    });
  }

  //  LOAD USERS
  loadUsers(): void {
    this.userService.getAllUsers().subscribe({
      next: (res: any) => {
        const raw = Array.isArray(res) ? res : (res.data || []);

        this.usersList = raw.map((u: any, i: number) => ({
          ...u,
          status: (u.status || (i % 2 ? 'offline' : 'online')).toLowerCase(),
          userType: (u.userType || (i % 3 ? 'user' : 'admin')).toLowerCase(),
          createdAt: u.createdAt
            ? new Date(u.createdAt)
            : new Date(Date.now() - i * 10000000)
        }));

        this.applyFilters();
      },
      error: (err) => console.error(err)
    });
  }

  // MAIN FILTER (SINGLE SOURCE OF TRUTH)
  applyFilters() {
    const search = this.searchText.toLowerCase();

    this.filteredUsers = this.usersList.filter(u => {
      const fullName = `${u.firstName} ${u.lastName}`.toLowerCase();

      return (
        (!search || fullName.includes(search) || u.id.toString().includes(search)) &&
        (this.selectedStatus === 'all' || u.status === this.selectedStatus) &&
        (this.selectedUserType === 'all' || u.userType === this.selectedUserType) &&
        (!this.selectedManager || u.id === this.selectedManager.id)
      );
    });

    this.applySort();
    this.noUserFound = this.filteredUsers.length === 0;
  }

  // SORT
  applySort() {
    switch (this.selectedSort) {

      case 'az':
        this.filteredUsers.sort((a, b) =>
          (a.firstName + a.lastName).localeCompare(b.firstName + b.lastName)
        );
        break;

      case 'za':
        this.filteredUsers.sort((a, b) =>
          (b.firstName + b.lastName).localeCompare(a.firstName + a.lastName)
        );
        break;

      case 'first':
        this.filteredUsers.sort((a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        break;

      case 'last':
        this.filteredUsers.sort((a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        );
        break;

      default:
        this.filteredUsers.sort((a, b) => a.id - b.id);
    }
  }

   resetFilters() {
    this.selectedStatus = 'all';
    this.selectedUserType = 'all';
    this.selectedManager = null;
    this.searchText = '';

    this.applyFilters();
  }

  // ACTIONS
  setStatus(status: string) {
    this.selectedStatus = status;
    this.applyFilters();
  }

  setUserType(type: string) {
    this.selectedUserType = type;
    this.applyFilters();
  }

  setSort(type: string) {
    this.selectedSort = type;
    this.applySort();
  }

  selectManager(user: any) {
    this.selectedManager = user;
    this.searchText = `${user.firstName} ${user.lastName}`;
    this.isManagerOpen = false;
    this.applyFilters();
  }

  searchUsers() {
    this.selectedManager = null;
    this.applyFilters();
  }

  openManager() { this.isManagerOpen = true; }
  closeManager() { this.isManagerOpen = false; }

  // MANAGER LIST
  get filteredManagers() {
    const search = this.searchText.toLowerCase();
    return this.usersList.filter(m =>
      (`${m.firstName} ${m.lastName}`.toLowerCase().includes(search) ||
       m.id.toString().includes(search))
    );
  }

  // UI HELPERS
  getDynamicGradientColor(i: number): string {
    const h = (i * 47) % 360;
    return `linear-gradient(135deg, hsl(${h},38%,45%), hsl(${(h+40)%360},50%,45%))`;
  }

  getInitials(f: string, l: string): string {
    return (f?.[0] || '') + (l?.[0] || '');
  }

  // COUNTS
  getAllCount() { return this.usersList.length; }
  getOnlineCount() { return this.usersList.filter(t => t.status === 'online').length; }
  getOfflineCount() { return this.usersList.filter(t => t.status === 'offline').length; }
  getAdminCount() { return this.usersList.filter(t => t.userType === 'admin').length; }
  getUserCount() { return this.usersList.filter(t => t.userType === 'user').length; }
}