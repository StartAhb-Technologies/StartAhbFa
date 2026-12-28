import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from 'src/app/core/services/authservice/auth.service';
import { TimesheetService } from 'src/app/core/services/timesheet/timesheet.service';
import { jwtDecode } from "jwt-decode";
interface DayEntry {
  name: string;
  date: Date;
  hours: number | string;
  description: string;
  editable: boolean;
}

@Component({
  selector: 'app-time-log',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './time-log.component.html',
  styleUrls: ['./time-log.component.scss'],
})
export class TimeLogComponent implements OnInit {
  private authService = inject(AuthService);
  private timesheetService = inject(TimesheetService);

  selectedClient = '';
  selectedProject = '';
  selectedJob = '';
  selectedWorkItem = '';

  clients: string[] = ['Client A', 'Client B', 'Client C'];
  projects: string[] = ['SWON123', 'Project Y', 'Project Z'];
  jobs: string[] = ['DEVELOPMENT', 'SUPPORT', 'TESTING'];
  workItems: string[] = ['WorkItem 1', 'WorkItem 2', 'WorkItem 3'];

  view: 'weekly' | 'monthly' = 'weekly';
  weekOffset = 0;
  monthOffset = 0;

  weekDays: DayEntry[] = [];
  monthDays: DayEntry[] = [];

  lockedDates: string[] = [];

  // ===== CRM-1203 START: Period status, feedback banner & loading flags =====
  currentStatus = '';
  rejectionReason = '';
  isPeriodEditable = true;
  isSavingDraft = false;
  isSubmitting = false;
  feedbackMessage = '';
  feedbackType: 'success' | 'error' | '' = '';
  // ===== CRM-1203 END (CRM-1203) =====

  isManager = false;
  isAdmin = false;

  ngOnInit(): void {
    const token = this.authService.getAccessToken();
    if (token) {
      try {
        const decoded: any = (jwtDecode as any)(token);
        const roles = decoded?.roles || [decoded?.role];
        this.isManager = roles.includes('ROLE_MGR');
        this.isAdmin = roles.includes('ROLE_ADMIN');
      } catch {}
    }

    this.generateWeek();
    this.loadExistingData();
  }

  private isFuture(d: Date): boolean {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const input = new Date(d);
    input.setHours(0, 0, 0, 0);
    return input.getTime() > today.getTime();
  }

  // ===== CRM-1203 START: Helpers + period navigation reload from backend =====
  private toIsoDate(d: Date): string {
    return d.toISOString().split('T')[0];
  }

  private showFeedback(type: 'success' | 'error', message: string): void {
    this.feedbackType = type;
    this.feedbackMessage = message;
  }

  private clearFeedback(): void {
    this.feedbackType = '';
    this.feedbackMessage = '';
  }

  setView(view: 'weekly' | 'monthly'): void {
    this.view = view;
    this.weekOffset = 0;
    this.monthOffset = 0;
    this.clearFeedback();

    view === 'weekly' ? this.generateWeek() : this.generateMonth();
    this.loadExistingData();
  }

  changeOffset(delta: number): void {
    this.clearFeedback();
    if (this.view === 'weekly') {
      this.weekOffset += delta;
      this.generateWeek();
    } else {
      this.monthOffset += delta;
      this.generateMonth();
    }

    this.loadExistingData();
  }

  generateWeek(): void {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const diffToMonday = (dayOfWeek === 0 ? -6 : 1) - dayOfWeek;
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() + diffToMonday + this.weekOffset * 7);

    const dayNames = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
    this.weekDays = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      const normalized = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
      return {
        name: dayNames[i],
        date: normalized,
        hours: '',
        description: '',
        editable: !this.isFuture(normalized)
      };
    });
  }

  generateMonth(): void {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth() + this.monthOffset, 1);
    const year = firstDay.getFullYear();
    const month = firstDay.getMonth();
    const totalDays = new Date(year, month + 1, 0).getDate();

    this.monthDays = Array.from({ length: totalDays }, (_, i) => {
      const d = new Date(Date.UTC(year, month, i + 1));
      return {
        date: d,
        hours: '',
        description: '',
        name: d.toLocaleDateString(undefined, { weekday: 'long' }),
        editable: !this.isFuture(d)
      };
    });
  }
  // ===== CRM-1203 END (CRM-1203) =====

  getCurrentRange(): string {
    if (this.view === 'weekly') {
      const start = this.weekDays[0]?.date;
      const end = this.weekDays[6]?.date;
      if (!start || !end) return '';
      const options = { month: 'short', day: 'numeric' } as const;
      return `${start.toLocaleDateString(undefined, options)} - ${end.toLocaleDateString(undefined, options)}`;
    } else {
      const firstDay = this.monthDays[0]?.date;
      if (!firstDay) return '';
      const options = { month: 'long', year: 'numeric' } as const;
      return firstDay.toLocaleDateString(undefined, options);
    }
  }

  getTotalHours(): number {
    const entries  = this.view === 'weekly' ? this.weekDays : this.monthDays;
    return entries .reduce((sum, d) => sum + (Number(d.hours) || 0), 0);
  }

  // ===== CRM-1203 START: Real Save Draft API + Submit feedback + Full draft/dropdown restoration =====
  saveDraft(): void {
    this.clearFeedback();

    if (!this.isPeriodEditable || this.currentStatus === 'PENDING' || this.currentStatus === 'APPROVED') {
      this.showFeedback('error', 'Submitted or approved timesheet cannot be saved as draft.');
      return;
    }

    const rows = this.view === 'weekly' ? this.weekDays : this.monthDays;
    if (!rows.length) return;

    for (const d of rows) {
      if (d.hours !== '' && d.hours !== null && d.hours !== undefined) {
        if (Number(d.hours) > 24) {
          this.showFeedback('error', `Cannot enter more than 24 hours on ${d.date.toDateString()}`);
          return;
        }
        if (Number(d.hours) < 0) {
          this.showFeedback('error', `Hours cannot be negative on ${d.date.toDateString()}`);
          return;
        }
      }
    }

    const entries = rows
      .filter(d => d.editable && (Number(d.hours) > 0 || (d.description && d.description.trim() !== '')))
      .map(d => ({
        workDate: this.toIsoDate(d.date),
        hoursWorked: Number(d.hours) || 0,
        taskDescription: d.description || ''
      }));

    if (!this.selectedProject && !this.selectedJob && !this.selectedWorkItem && entries.length === 0) {
      this.showFeedback('error', 'Please enter hours or select project/job before saving draft.');
      return;
    }

    const payload = {
      startDate: this.toIsoDate(rows[0].date),
      endDate: this.toIsoDate(rows[rows.length - 1].date),
      timesheetType: this.view === 'weekly' ? 'WEEKLY' : 'MONTHLY',
      job: this.selectedJob ? this.selectedJob.toUpperCase() : null,
      projectId: this.selectedProject || null,
      projectName: this.selectedProject || null,
      workItem: this.selectedWorkItem || null,
      entries
    };

    this.isSavingDraft = true;
    const token = this.authService.getAccessToken();

    this.timesheetService.saveDraft(payload, token).subscribe({
      next: (res: any) => {
        this.isSavingDraft = false;
        if (res?.success === false) {
          this.showFeedback('error', res?.message || 'Failed to save draft.');
          return;
        }
        if (res?.data) {
          this.applyTimesheetData(res.data, rows);
        } else {
          this.currentStatus = 'DRAFT';
        }
        this.showFeedback('success', res?.message || 'Timesheet draft saved successfully!');
      },
      error: (err) => {
        this.isSavingDraft = false;
        this.showFeedback('error', err?.error?.message || 'Failed to save draft!');
      }
    });
  }

  submit(): void {
    this.clearFeedback();

    if (!this.selectedProject || !this.selectedJob) {
      this.showFeedback('error', 'Please select a project and job!');
      return;
    }

    const rows = this.view === 'weekly' ? this.weekDays : this.monthDays;

    for (const d of rows) {
      if (Number(d.hours) > 24) {
        this.showFeedback('error', `Cannot enter more than 24 hours on ${d.date.toDateString()}`);
        return;
      }
      if (Number(d.hours) < 0) {
        this.showFeedback('error', `Hours cannot be negative on ${d.date.toDateString()}`);
        return;
      }
    }

    const entries = rows
      .filter(d => d.editable && Number(d.hours) > 0)
      .map(d => ({
        workDate: this.toIsoDate(d.date),
        hoursWorked: Number(d.hours),
        taskDescription: d.description || ''
      }));

    if (entries.length === 0) {
      this.showFeedback('error', 'Please enter hours before submitting.');
      return;
    }

    const payload = {
      startDate: this.toIsoDate(rows[0].date),
      endDate: this.toIsoDate(rows[rows.length - 1].date),
      timesheetType: this.view === 'weekly' ? 'WEEKLY' : 'MONTHLY',
      job: this.selectedJob.toUpperCase(),
      projectId: this.selectedProject,
      projectName: this.selectedProject,
      workItem: this.selectedWorkItem || null,
      entries
    };

    this.isSubmitting = true;
    const token = this.authService.getAccessToken();

    this.timesheetService.submitTimesheet(payload as any, token).subscribe({
      next: (res: any) => {
        this.isSubmitting = false;
        if (res?.success === false) {
          this.showFeedback('error', res?.message || 'Submission failed!');
          return;
        }
        this.showFeedback('success', res?.message || 'Timesheet submitted successfully!');
        this.loadExistingData();
      },
      error: (err) => {
        this.isSubmitting = false;
        this.showFeedback('error', err?.error?.message || 'Submission failed!');
      }
    });
  }

  loadExistingData(): void {
    const requestedView = this.view;
    const daysArray = requestedView === 'weekly' ? this.weekDays : this.monthDays;
    if (!daysArray.length) return;

    const start = this.toIsoDate(daysArray[0].date);
    const end = this.toIsoDate(daysArray[daysArray.length - 1].date);
    const timesheetType = requestedView === 'weekly' ? 'WEEKLY' : 'MONTHLY';
    const token = this.authService.getAccessToken();

    this.timesheetService.getTimesheetEntries(start, end, token, timesheetType).subscribe({
      next: (res: any) => {
        const currentDays = this.view === 'weekly' ? this.weekDays : this.monthDays;
        if (this.view !== requestedView || !currentDays.length || this.toIsoDate(currentDays[0].date) !== start) {
          return;
        }
        this.applyTimesheetData(res?.data, currentDays);
      },
      error: (err) => console.error('❌ Load failed', err),
    });
  }

  private applyTimesheetData(data: any, daysArray: DayEntry[]): void {
    const entries = data?.entries || [];
    const locked: string[] = data?.lockedDays || [];
    const editable: boolean = data?.editable ?? true;

    this.currentStatus = data?.status || '';
    this.rejectionReason = data?.rejectionReason || '';
    this.isPeriodEditable = editable;
    this.lockedDates = [...new Set(locked)];

    this.selectedProject = data?.projectId || data?.projectName || '';
    this.selectedJob = data?.job || '';
    this.selectedWorkItem = data?.workItem || '';

    if (this.selectedProject && !this.projects.includes(this.selectedProject)) {
      this.projects.push(this.selectedProject);
    }
    if (this.selectedJob && !this.jobs.includes(this.selectedJob)) {
      this.jobs.push(this.selectedJob);
    }
    if (this.selectedWorkItem && !this.workItems.includes(this.selectedWorkItem)) {
      this.workItems.push(this.selectedWorkItem);
    }

    const entryMap: Record<string, any> = {};
    entries.forEach((e: any) => {
      if (e?.workDate) {
        entryMap[e.workDate] = e;
      }
    });

    daysArray.forEach(day => {
      const iso = this.toIsoDate(day.date);
      const saved = entryMap[iso];
      if (saved) {
        day.hours = saved.hoursWorked ?? '';
        day.description = saved.taskDescription || '';
      } else {
        day.hours = '';
        day.description = '';
      }
      day.editable = editable && !this.lockedDates.includes(iso) && !this.isFuture(day.date);
    });
  }
  // ===== CRM-1203 END (CRM-1203) =====
}
