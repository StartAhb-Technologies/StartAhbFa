import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import { LeaveService } from 'src/app/core/services/leave/leave.service';

interface LeaveRequest {
  id: number;
  userId: number;
  reason: string;
  leaveType: string;
  status: string;
  startDate: string;
  endDate: string;
  attachmentUrl: string | null;
  isHalfDay: boolean;
  managerComment: string | null;
  approvedBy: number | null;
}

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.scss']
})
export class ReportsComponent implements OnInit {
  leaveRequests: LeaveRequest[] = [];

  totalRequests = 0;
  approvedRequests = 0;
  rejectedRequests = 0;

  leaveTypeChart: ChartConfiguration<'pie'>['data'] = {
    labels: ['Total Requests', 'Approved Requests', 'Rejected Requests'],
    datasets: [
      {
        data: [0, 0, 0],
        backgroundColor: ['#3b82f6', '#22c55e', '#ef4444'],
      },
    ],
  };

  leaveTypeOptions: ChartConfiguration<'pie'>['options'] = {
    responsive: true,
    plugins: {
      legend: { position: 'bottom' },
    },
  };

  leaveTrendChart: ChartConfiguration<'line'>['data'] = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      {
        label: 'Leaves Taken',
        data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],

        fill: true,
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.2)',
        tension: 0.3,
      },
    ],
  };

  leaveTrendOptions: ChartConfiguration<'line'>['options'] = {
    responsive: true,
    plugins: {
      legend: { display: false },
    },
    scales: {
      x: { grid: { display: false } },
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1,
        },
        grid: { color: '#f3f4f6' },
      },
    },
  };

  constructor(private leaveService: LeaveService) {}

  ngOnInit(): void {
    this.loadMyLeaves();
  }

  loadMyLeaves(): void {
    const token = localStorage.getItem('token');

    this.leaveService.getMyLeaves(token).subscribe({
      next: (res) => {
        this.leaveRequests = Array.isArray(res) ? res : [];
        this.calculateReports();
      },
      error: (err) => console.error(err),
    });
  }

  calculateReports(): void {
    this.totalRequests = this.leaveRequests.length;

    this.approvedRequests = this.leaveRequests.filter(
      leave => leave.status === 'APPROVED'
    ).length;

    this.rejectedRequests = this.leaveRequests.filter(
      leave => leave.status === 'REJECTED'
    ).length;

    this.leaveTypeChart = {
      labels: ['Total Requests', 'Approved Requests', 'Rejected Requests'],
      datasets: [
        {
          data: [
            this.totalRequests,
            this.approvedRequests,
            this.rejectedRequests,
          ],
          backgroundColor: ['#3b82f6', '#22c55e', '#ef4444'],
        },
      ],
    };

    this.updateMonthlyLeaveTrend();
  }

  updateMonthlyLeaveTrend(): void {
    const monthlyLeaveCounts = new Array(12).fill(0);

    this.leaveRequests.forEach((leave) => {
      const startDate = new Date(leave.startDate);

      if (isNaN(startDate.getTime())) return;

      const monthIndex = startDate.getMonth();
      monthlyLeaveCounts[monthIndex] += 1;
    });

    this.leaveTrendChart = {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      datasets: [
        {
          label: 'Leaves Taken',
          data: monthlyLeaveCounts,
          fill: true,
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.2)',
          tension: 0.3,
        },
      ],
    };
  }
}