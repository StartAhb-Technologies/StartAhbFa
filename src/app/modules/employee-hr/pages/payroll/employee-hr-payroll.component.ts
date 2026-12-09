import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { EMPTY, Subject, forkJoin, of } from 'rxjs';
import { catchError, finalize, takeUntil } from 'rxjs/operators';
import { CompensationOverview, PayrollDashboardData, PayslipRecord } from '../../../../models/HR_Models/payroll-dashboard.model';
import { PayrollService } from '../../../../core/services/Onboarding-Hr/payroll.service';
import { SnackbarService } from 'src/app/shared/snackbar.service';
import { PersonalInformationService } from 'src/app/core/services/Onboarding-Hr/personal-information.service';
import { UserProfileService } from 'src/app/core/services/Onboarding-Hr/user-profile.service';
import { AuthService } from 'src/app/core/services/authservice/auth.service';
@Component({
  selector: 'app-employee-hr-payroll',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './employee-hr-payroll.component.html',
  styleUrl: './employee-hr-payroll.component.scss',
})
export class EmployeeHrPayrollComponent implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();

  dashboardData: PayrollDashboardData | null = null;
  rawDashboardResponse: any = null;
  payslips: PayslipRecord[] = [];
  actualEmployeeId : string | null = null;
  isDashboardLoading = false;
  dashboardLoadError = '';
  isUsingPreviewData = false;

  isPrivacyModeEnabled = true;

  downloadingPayslipId: number | null = null;
  compensation?: CompensationOverview;

  constructor(
    private readonly payrollService: PayrollService,
    private readonly snackbarService: SnackbarService,
    private personalInformationService: PersonalInformationService,
    private userProfileService : UserProfileService,
    private authService : AuthService
  ) {
      this.actualEmployeeId = this.authService.getId()??null;
  }

  ngOnInit(): void {
    this.loadPayrollDashboard();
    
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadPayrollDashboard(): void {
    this.isDashboardLoading = true;
    this.dashboardLoadError = '';
    this.isUsingPreviewData = false;

    this.payrollService
      .getPayrollDashboard()
      .pipe(
        takeUntil(this.destroy$),
        catchError((error) => {
          console.error('Failed to load payroll dashboard', error);
          this.isUsingPreviewData = true;
          this.dashboardData = {
            compensation: {
              annualCtc: 0,
              currentMonthlyGross: 0,
              currentMonthlyNetPay: 0,
              nextPayday: new Date().toISOString(),
            },
            payslips: [],
            statutoryAndBankDetails: {
              bankName: '',
              accountNumber: '',
              ifsc: '',
              panNumber: '',
            },
            taxInvestmentSummary: {
              taxRegime: 'NEW',
              declaredInvestments: 0,
              estimatedTdsPerMonth: 0,
              declarationWindowStatus: 'OPEN',
              investmentBreakup: [],
            },
          };
          this.dashboardLoadError = '';
          this.snackbarService.show('Payroll API failed. Showing preview data.');

          this.statutoryBankDetailsData();

          return EMPTY;
        }),
        finalize(() => {
          this.isDashboardLoading = false;
        })
      )
      .subscribe((response) => {
        this.rawDashboardResponse = response;

        const normalizedResponse: PayrollDashboardData = {
          compensation: response?.compensation ?? {
            annualCtc: 0,
            currentMonthlyGross: 0,
            currentMonthlyNetPay: 0,
            nextPayday: new Date().toISOString(),
          },
          payslips: response?.payslips ?? [],
          statutoryAndBankDetails: response?.statutoryAndBankDetails ?? {
            bankName: '',
            accountNumber: '',
            ifsc: '',
            panNumber: '',
          },
          taxInvestmentSummary: response?.taxInvestmentSummary ?? {
            taxRegime: 'NEW',
            declaredInvestments: 0,
            estimatedTdsPerMonth: 0,
            declarationWindowStatus: 'OPEN',
            investmentBreakup: [],
          },
        };

        console.log('FULL DASHBOARD:', response);
        console.log('NORMALIZED DASHBOARD:', normalizedResponse);
        console.log('PAYSLIPS:', normalizedResponse.payslips);
        console.log('PAYSLIP COUNT:', normalizedResponse.payslips?.length);

        this.dashboardData = normalizedResponse;

        this.statutoryBankDetailsData();
      });
  }

statutoryBankDetailsData(): void {
  if (!this.dashboardData) return;

  this.dashboardData.statutoryAndBankDetails ??= {
    bankName: '',
    accountNumber: '',
    ifsc: '',
    panNumber: '',
  };

  const target = this.dashboardData.statutoryAndBankDetails;

  const bank$ = this.userProfileService.getMyBank().pipe(
    takeUntil(this.destroy$),
    catchError(() => {
      console.log('Unable to get the bank details');
      return of(null);
    })
  );

  const pan$ = this.personalInformationService.getPanNumber(Number(this.actualEmployeeId)).pipe(
    takeUntil(this.destroy$),
    catchError((err) => {
  console.error('Unable to get PAN Number — status:', err?.status);
  return of(null);
})
  );

  forkJoin({ bank: bank$, pan: pan$ })
    .subscribe(({ bank, pan }) => {

      if (bank?.salaryBank) {
        target.bankName      = bank.salaryBank.bankName ?? '';
        target.accountNumber = bank.salaryBank.accountNumber ?? '';
        target.ifsc          = bank.salaryBank.ifscCode ?? '';
      }
      if (pan) {
        target.panNumber = pan;
      }
    });
}
  togglePrivacyMode(): void {
    this.isPrivacyModeEnabled = !this.isPrivacyModeEnabled;
  }

  isPayslipDownloading(payslipId: number): boolean {
    return this.downloadingPayslipId === payslipId;
  }

  downloadPdf(payslipId: number, payslip?: PayslipRecord): void {
  if (this.isUsingPreviewData) {
    this.snackbarService.show('Download is disabled in preview mode.');
    return;
  }

  this.downloadingPayslipId = payslipId;

  this.payrollService
    .downloadPayslip(payslipId)
    .pipe(
      takeUntil(this.destroy$),
      catchError((error) => {
        console.error('Payslip download failed', error);
        this.snackbarService.show(
          'Failed to download payslip. Please try again.'
        );
        return EMPTY;
      }),
      finalize(() => {
        this.downloadingPayslipId = null;
      })
    )
    .subscribe((blob: Blob) => {

      if (!blob || blob.size === 0) {
        this.snackbarService.show(
          'Payslip file is empty or unavailable.'
        );
        return;
      }

      console.log('PDF received');
      console.log('Blob type:', blob.type);
      console.log('Blob size:', blob.size);

      const fileName =
        this.buildPayslipFileName(payslipId, payslip);

      const blobUrl =
        window.URL.createObjectURL(blob);

      const anchor =
        document.createElement('a');

      anchor.href = blobUrl;
      anchor.download = fileName;
      anchor.rel = 'noopener';

      document.body.appendChild(anchor);

      anchor.click();

      document.body.removeChild(anchor);

      window.URL.revokeObjectURL(blobUrl);
    });
}

  maskCurrency(value: number): string {
    if (!this.isPrivacyModeEnabled) {
      return this.formatCurrency(value);
    }

    return 'INR **_***';
  }

  maskAccountNumber(accountNumber: string): string {
    if (!accountNumber) {
      return '--';
    }

    if (!this.isPrivacyModeEnabled) {
      return accountNumber;
    }

    const last4 = accountNumber.slice(-4);
    return `XXXXXX${last4}`;
  }

  private formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(value);
  }

  private buildPayslipFileName(payslipId: number, payslip?: PayslipRecord): string {
    if (payslip) {
      const safeMonth = payslip.month.replace(/\s+/g, '-').toLowerCase();
      return `payslip-${safeMonth}-${payslip.year}.pdf`;
    }

    return `payslip-${payslipId}.pdf`;
  }

  // private getFallbackDashboardData(): PayrollDashboardData {
  //   return {
  //     compensation: {
  //       annualCtc: 1260000,
  //       currentMonthlyGross: 105000,
  //       currentMonthlyNetPay: 87350,
  //       nextPayday: '2026-03-31',
  //     },
  //     payslips: [
  //       {
  //         id: 'preview-jan-2026',
  //         month: 'January',
  //         year: 2026,
  //         grossPay: 105000,
  //         totalDeductions: 17200,
  //         netPay: 87800,
  //         status: 'PROCESSED',
  //         generatedOn: '2026-01-31',
  //       },
  //       {
  //         id: 'preview-feb-2026',
  //         month: 'February',
  //         year: 2026,
  //         grossPay: 105000,
  //         totalDeductions: 17700,
  //         netPay: 87300,
  //         status: 'PROCESSED',
  //         generatedOn: '2026-02-28',
  //       },
  //       {
  //         id: 'preview-mar-2026',
  //         month: 'March',
  //         year: 2026,
  //         grossPay: 105000,
  //         totalDeductions: 17650,
  //         netPay: 87350,
  //         status: 'ON_HOLD',
  //         generatedOn: '2026-03-10',
  //       },
  //     ],
  //     statutoryBankDetails: {
  //       bankName: 'State Bank of India',
  //       accountNumber: '1234567890123456',
  //       ifsc: 'SBIN0001234',
  //       panNumber: 'ABCDE1234F',
  //       uan: '100200300400',
  //     },
  //     taxSummary: {
  //       taxRegime: 'NEW',
  //       declaredInvestments: 150000,
  //       estimatedTdsPerMonth: 5800,
  //       declarationWindowStatus: 'OPEN',
  //       investmentBreakup: [
  //         { section: '80C', amount: 100000 },
  //         { section: '80D', amount: 25000 },
  //         { section: 'NPS', amount: 25000 },
  //       ],
  //     },
  //   };
  // }
}
