import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { BehaviorSubject, Subject, combineLatest, of } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, finalize, map, startWith, takeUntil } from 'rxjs/operators';
import { GroupedPolicies, PolicyDocument } from '../../../../models/HR_Models/policy-document.model';
import { PolicyService } from '../../../../core/services/Onboarding-Hr/policy.service';
import { SnackbarService } from 'src/app/shared/snackbar.service';

@Component({
  selector: 'app-employee-hr-policies',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './employee-hr-policies.component.html',
  styleUrl: './employee-hr-policies.component.scss',
})
export class EmployeeHrPoliciesComponent implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();
  private readonly policiesSubject = new BehaviorSubject<PolicyDocument[]>([]);

  readonly searchControl = new FormControl('', { nonNullable: true });

  readonly groupedPolicies$ = combineLatest([
    this.policiesSubject.asObservable(),
    this.searchControl.valueChanges.pipe(
      startWith(this.searchControl.value),
      debounceTime(300),
      distinctUntilChanged(),
      map((value) => value.trim().toLowerCase())
    ),
  ]).pipe(
    map(([documents, term]) => this.filterAndGroupPolicies(documents, term))
  );

  readonly hasPolicies$ = this.policiesSubject.asObservable().pipe(map((documents) => documents.length > 0));
  readonly hasFilteredResults$ = this.groupedPolicies$.pipe(map((groups) => groups.length > 0));

  isLoading = false;
  errorMessage = '';
  isUsingPreviewData = false;

  constructor(
    private readonly policyService: PolicyService,
    private readonly snackbarService: SnackbarService
  ) {}

  ngOnInit(): void {
    this.loadPolicies();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  retryLoadPolicies(): void {
    this.loadPolicies();
  }

  viewPolicy(id: string): void {
  this.policyService.viewPolicy(id).subscribe({
    next: (blob) => {
      const blobUrl = window.URL.createObjectURL(blob);
      window.open(blobUrl, '_blank', 'noopener,noreferrer');
    },
    error: () => this.snackbarService.show('Unable to open policy document.'),
  });
}

downloadPolicy(id: string, fileName: string): void {
  this.policyService.downloadPolicy(id).subscribe({
    next: (blob) => {
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = fileName || 'policy-document';
      link.click();
      window.URL.revokeObjectURL(blobUrl);
    },
    error: () => this.snackbarService.show('Unable to download policy document.'),
  });
}

  private loadPolicies(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.isUsingPreviewData = false;

    this.policyService
      .getAllPolicies()
      .pipe(
        takeUntil(this.destroy$),
        catchError((error) => {
          console.error('Failed to load policies', error);
          this.errorMessage = 'Unable to load policy documents. Please try again later.';
          this.snackbarService.show(this.errorMessage);
          return of([] as PolicyDocument[]);
        }),
        finalize(() => {
          this.isLoading = false;
        })
      )
      .subscribe((documents) => {
        this.policiesSubject.next(documents ?? []);
      });
  }

  private filterAndGroupPolicies(documents: PolicyDocument[], term: string): GroupedPolicies[] {
    const filteredDocuments = !term
      ? documents
      : documents.filter((document) => {
          const category = (document.category || '').toLowerCase();
          const title = (document.title || '').toLowerCase();
          const description = (document.description || '').toLowerCase();
          return title.includes(term) || description.includes(term) || category.includes(term);
        });

    const groupedMap = filteredDocuments.reduce((accumulator, document) => {
      const categoryName = document.category || 'Uncategorized';
      const existing = accumulator.get(categoryName);

      if (existing) {
        existing.push(document);
      } else {
        accumulator.set(categoryName, [document]);
      }

      return accumulator;
    }, new Map<string, PolicyDocument[]>());

    return Array.from(groupedMap.entries())
      .sort(([firstCategory], [secondCategory]) => firstCategory.localeCompare(secondCategory))
      .map(([categoryName, categoryDocuments]) => ({
        categoryName,
        documents: [...categoryDocuments].sort((first, second) => {
          return first.title.localeCompare(second.title);
        }),
      }));
  }
}