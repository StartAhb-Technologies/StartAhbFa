import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

import { BoardService } from './board.service';
import { TicketService, UserListItem } from './ticket.service';

import { BoardResponse, CreateBoardRequest, CreateSprintRequest, BacklogResponse } from 'src/app/models/Board.model';
import { TaskResponse, CreateTaskRequest } from 'src/app/models/Ticket.model';

/**
 * Single shared source of truth for the whole Boards feature.
 *
 * Every tab component (Summary, Backlogs, Active Sprints, Calendar, Lists)
 * injects this service instead of talking to BoardService/TicketService
 * directly. This means:
 *   - all tabs always see the same board/backlog data (no duplicate HTTP calls)
 *   - a mutation made in one tab (e.g. changing status in Backlogs) is
 *     reflected everywhere else the next time that tab is opened
 *   - each tab component stays small and focused on its own rendering,
 *     not on data-fetching plumbing
 */
@Injectable({
  providedIn: 'root'
})
export class BoardContextService {

  // ---- boards ----
  private boardsSubject = new BehaviorSubject<BoardResponse[]>([]);
  boards$ = this.boardsSubject.asObservable();

  private selectedBoardIdSubject = new BehaviorSubject<number | null>(null);
  selectedBoardId$ = this.selectedBoardIdSubject.asObservable();

  // ---- backlog (shared by Backlogs, Active Sprints, Summary, Lists tabs) ----
  private backlogSubject = new BehaviorSubject<BacklogResponse | null>(null);
  backlog$ = this.backlogSubject.asObservable();

  private loadingBacklogSubject = new BehaviorSubject<boolean>(false);
  loadingBacklog$ = this.loadingBacklogSubject.asObservable();

  // ---- users (for assignee pickers, shared everywhere) ----
  private usersSubject = new BehaviorSubject<UserListItem[]>([]);
  users$ = this.usersSubject.asObservable();

  constructor(
    private boardService: BoardService,
    private ticketService: TicketService
  ) {}

  // ===================== INITIAL LOAD =====================

  /** Call once, from the BoardsComponent shell's ngOnInit. */
  init(): void {
    this.ticketService.getAllUsers().subscribe({
      next: (users) => this.usersSubject.next(users || []),
      error: () => this.usersSubject.next([])
    });

    this.boardService.getAllBoards().subscribe({
      next: (boards) => {
        this.boardsSubject.next(boards || []);
        if (boards && boards.length > 0 && this.selectedBoardIdSubject.value == null) {
          this.selectBoard(boards[0].id);
        }
      }
    });
  }

  // ===================== BOARD SELECTION =====================

  selectBoard(boardId: number): void {
    this.selectedBoardIdSubject.next(boardId);
    this.loadBacklog();
  }

  get selectedBoardId(): number | null {
    return this.selectedBoardIdSubject.value;
  }

  get boards(): BoardResponse[] {
    return this.boardsSubject.value;
  }

  get users(): UserListItem[] {
    return this.usersSubject.value;
  }

  get backlogSnapshot(): BacklogResponse | null {
    return this.backlogSubject.value;
  }

  createBoard(request: CreateBoardRequest): void {
    this.boardService.createBoard(request).subscribe({
      next: (board) => {
        this.boardsSubject.next([...this.boardsSubject.value, board]);
        this.selectBoard(board.id);
      },
      error: (err) => alert(err?.error?.message || 'Could not create board')
    });
  }

  // ===================== BACKLOG LOADING / REFRESH =====================

  loadBacklog(): void {
    const boardId = this.selectedBoardId;
    if (!boardId) return;

    this.loadingBacklogSubject.next(true);
    this.boardService.getBacklog(boardId).subscribe({
      next: (res) => {
        this.backlogSubject.next(res);
        this.loadingBacklogSubject.next(false);
      },
      error: () => this.loadingBacklogSubject.next(false)
    });
  }

  /** Alias used after any mutation, kept separate for readability at call sites. */
  refresh(): void {
    this.loadBacklog();
  }

  // ===================== SPRINT MUTATIONS =====================

  createSprint(request: CreateSprintRequest): void {
    const boardId = this.selectedBoardId;
    if (!boardId) return;
    this.boardService.createSprint(boardId, request).subscribe({
      next: () => this.refresh(),
      error: (err) => alert(err?.error?.message || 'Could not create sprint')
    });
  }

  startSprint(sprintId: number): void {
    this.boardService.startSprint(sprintId).subscribe({
      next: () => this.refresh(),
      error: (err) => alert(err?.error?.message || 'Could not start sprint')
    });
  }

  completeSprint(sprintId: number): void {
    this.boardService.completeSprint(sprintId).subscribe({
      next: () => this.refresh(),
      error: (err) => alert(err?.error?.message || 'Could not complete sprint')
    });
  }

  // ===================== TASK MUTATIONS =====================

  moveTaskToSprint(taskId: number, sprintId: number | null): void {
    this.boardService.moveTaskToSprint(taskId, sprintId).subscribe({
      next: () => this.refresh(),
      error: (err) => { alert(err?.error?.message || 'Could not move item'); this.refresh(); }
    });
  }

  updateStoryPoints(taskId: number, storyPoints: number | null): void {
    this.boardService.updateStoryPoints(taskId, storyPoints).subscribe({
      next: () => this.refresh(),
      error: (err) => alert(err?.error?.message || 'Could not update story points')
    });
  }

  updateStatus(task: TaskResponse, newStatus: string): void {
    this.ticketService.updateTaskStatus(task.id, task.id, newStatus).subscribe({
      next: () => this.refresh(),
      error: (err) => alert(err?.error?.message || 'Could not update status')
    });
  }

  assignTask(taskId: number, userId: number): void {
    this.ticketService.assignTask(taskId, userId).subscribe({
      next: () => this.refresh(),
      error: (err) => alert(err?.error?.message || 'Could not reassign task')
    });
  }

  createQuickTask(title: string, targetSprintId: number | 'backlog'): void {
    const boardId = this.selectedBoardId;
    if (!boardId || !title.trim()) return;

    const request: CreateTaskRequest = {
      title: title.trim(),
      priority: 'MEDIUM',
      status: 'TO_DO',
      type: 'TICKET',
      boardId
    };

    this.ticketService.createTask(request).subscribe({
      next: (created) => {
        if (targetSprintId !== 'backlog') {
          this.moveTaskToSprint(created.id, targetSprintId);
        } else {
          this.refresh();
        }
      },
      error: (err) => alert(err?.error?.message || 'Could not create ticket')
    });
  }

  // ===================== HELPERS (used across multiple tabs) =====================

  getAssigneeName(userId?: number): string {
    if (!userId) return 'Unassigned';
    const u = this.users.find(u => u.id === userId);
    return u ? (u.fullName || `${u.firstName} ${u.lastName}`) : `User #${userId}`;
  }

  getAssigneeInitials(userId?: number): string {
    if (!userId) return '?';
    const u = this.users.find(u => u.id === userId);
    if (!u) return '?';
    return ((u.firstName?.[0] || '') + (u.lastName?.[0] || '')).toUpperCase() || u.username[0].toUpperCase();
  }
}
