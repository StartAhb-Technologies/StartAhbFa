import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { FamilyInfoService } from 'src/app/core/services/Onboarding-Hr/family-info.service';
import { DependentsRequest, FamilyInfoRequest } from 'src/app/models/HR_Models/family-info.model';

@Component({
  selector: 'app-family-info',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './family-info.component.html',
  styleUrl: './family-info.component.scss'
})
export class FamilyInfoComponent implements OnInit, OnDestroy {
  constructor(
    private fb: FormBuilder,
    private familyService: FamilyInfoService
  ) {}

  private subscriptions = new Subscription();

  employeeData = {
    profilePhoto: ''
  };

  profileForm!: FormGroup;

  exisitingFamilyInfo: FamilyInfoRequest | null = null;
  exisitingDependents: DependentsRequest[] = [];

  isSaving = false;
  isLoading = false;
  isEditing = false;
  isDeleting = false;

  actualEmployeeId = 1;
  userId: string | null = null;

  // ─────────────────────────────────────────────────────────────
  // Lifecycle
  // ─────────────────────────────────────────────────────────────
  ngOnInit(): void {
    this.initForm();
    this.profileForm.disable();

    this.userId = this.familyService.userId;

    if (this.userId) {
      this.loadFamilyInfo();
      this.loadDependents();
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  // ─────────────────────────────────────────────────────────────
  // Form setup
  // ─────────────────────────────────────────────────────────────
  initForm(): void {
    this.profileForm = this.fb.group({
      FamilyInfo: this.fb.group({
        fatherName: ['', Validators.required],
        fatherDob: [''],
        motherName: [''],
        motherDob: [''],
        maritalStatus: ['Single']
      }),
      dependents: this.fb.array([])
    });
  }

  get familyInfoGroup(): FormGroup {
    return this.profileForm.get('FamilyInfo') as FormGroup;
  }

  get dependents(): FormArray {
    return this.profileForm.get('dependents') as FormArray;
  }

  createDependent(): FormGroup {
    return this.fb.group({
      id: [null],
      dependentName: ['', Validators.required],
      dependentRelation: ['', Validators.required],
      dependentDob: ['', Validators.required],
      dependentGender: ['', Validators.required],
      dependentRemarks: ['']
    });
  }

  // ─────────────────────────────────────────────────────────────
  // Load data
  // ─────────────────────────────────────────────────────────────
  loadFamilyInfo(): void {
    this.isLoading = true;

    const sub = this.familyService.getFamilyInfo().subscribe({
      next: (response: any) => {
        const record = Array.isArray(response) ? (response[0] ?? null) : (response ?? null);
        this.exisitingFamilyInfo = record;
        this.patchFormData(record);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading family info:', error);
        this.isLoading = false;
        if (error.status === 404) {
          this.exisitingFamilyInfo = null;
        }
      }
    });

    this.subscriptions.add(sub);
  }

  loadDependents(): void {
    this.isLoading = true;

    const sub = this.familyService.getDependentsInfo().subscribe({
      next: (response: any) => {
        this.patchDependentsFormData(response);
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading dependents:', err);
        this.isLoading = false;
      }
    });

    this.subscriptions.add(sub);
  }

  // ─────────────────────────────────────────────────────────────
  // Patch data into form
  // ─────────────────────────────────────────────────────────────
  patchFormData(data: any): void {
    if (!data) return;

    this.familyInfoGroup.patchValue({
      fatherName: data.fatherName ?? '',
      fatherDob: data.fatherDob ?? '',
      motherName: data.motherName ?? '',
      motherDob: data.motherDob ?? '',
      maritalStatus: data.maritalStatus ?? 'Single'
    });
  }

  patchDependentsFormData(data: any): void {
    while (this.dependents.length !== 0) {
      this.dependents.removeAt(0);
    }

    const list: any[] = Array.isArray(data)
      ? data
      : (data?.dependents ?? data?.data ?? []);

    this.exisitingDependents = [];

    if (list.length === 0) return;

    list.forEach((d: any) => {
      const group = this.createDependent();

      const normalizedId =
        d.id ??
        d.dependent_id ??
        d.dependentId ??
        null;

      group.patchValue({
        id: normalizedId,
        dependentName:
          d.dependent_name ?? d.dependentName ?? d.name ?? '',
        dependentRelation:
          d.dependent_relation ?? d.dependentRelation ?? d.relation ?? '',
        dependentDob:
          d.dependent_dob ?? d.dependentDob ?? d.dateOfBirth ?? d.dob ?? '',
        dependentGender:
          d.dependent_gender ?? d.dependentGender ?? d.gender ?? '',
        dependentRemarks:
          d.dependent_remarks ?? d.dependentRemarks ?? d.remarks ?? ''
      });

      if (this.profileForm.disabled) {
        group.disable({ emitEvent: false });
      }

      this.dependents.push(group);

      if (normalizedId != null) {
        this.exisitingDependents.push(group.getRawValue() as DependentsRequest);
      }
    });
  }

  // ─────────────────────────────────────────────────────────────
  // Add / Remove dependents
  // ─────────────────────────────────────────────────────────────
  addChild(): void {
    const group = this.createDependent();
    this.dependents.push(group);

    if (this.profileForm.disabled) {
      group.disable({ emitEvent: false });
    }
  }

  removeDependent(index: number): void {
    const depGroup = this.dependents.at(index);
    if (!depGroup) return;

    const depId = depGroup.get('id')?.value;

    if (depId) {
      const confirmed = confirm('Are you sure you want to delete this dependent?');
      if (!confirmed) return;

      this.isDeleting = true;
      const sub = this.familyService.deleteDependents(depId).subscribe({
        next: () => {
          this.dependents.removeAt(index);
          this.exisitingDependents = this.exisitingDependents.filter(
            (d: any) => (d.id ?? (d as any).dependentId) !== depId
          );
          this.isDeleting = false;
        },
        error: () => {
          this.isDeleting = false;
          alert('Failed to delete dependent');
        }
      });
      this.subscriptions.add(sub);
    } else {
      this.dependents.removeAt(index);
    }
  }

  // ─────────────────────────────────────────────────────────────
  // Save / Edit toggle
  // ─────────────────────────────────────────────────────────────
  toggleEdit(): void {
    if (!this.isEditing) {
      this.isEditing = true;
      this.profileForm.enable();
      return;
    }

    if (this.isSaving) return;

    this.isSaving = true;

    const familyInfoValue = this.familyInfoGroup.getRawValue();
    const dependentsValue = this.dependents.getRawValue();
    const maritalStatus = familyInfoValue.maritalStatus;

    // 1) Save family info first
    this.saveFamilyInfo({
      fatherName: familyInfoValue.fatherName,
      fatherDob: familyInfoValue.fatherDob,
      motherName: familyInfoValue.motherName,
      motherDob: familyInfoValue.motherDob,
      maritalStatus: maritalStatus
    } as FamilyInfoRequest);

    // 2) Branch on marital status
    if (maritalStatus === 'Single') {
      // Single → delete ALL dependents on the server, skip create/update
      this.deleteAllDependents();
    } else {
      // Married (or anything else) → save dependents normally
      this.saveDependents(dependentsValue);
    }
  }

  // ─────────────────────────────────────────────────────────────
  // Save family info
  // ─────────────────────────────────────────────────────────────
  private saveFamilyInfo(payload: FamilyInfoRequest): void {
    const existing: any = this.exisitingFamilyInfo;

    const familyInfoId =
      existing?.id ??
      existing?.familyInfoId ??
      existing?.family_info_id ??
      null;

    const request$ = familyInfoId
      ? this.familyService.updateFamilyInfo(familyInfoId, payload)
      : this.familyService.addFamilyInfo(payload);

    const sub = request$.subscribe({
      next: (response: any) => {
        const record = Array.isArray(response) ? (response[0] ?? payload) : response;
        this.exisitingFamilyInfo = record ?? payload;
      },
      error: (err) => {
        console.error('Failed to save family info:', err);
        alert('Failed to update Family Info');
        this.isSaving = false;
      }
    });

    this.subscriptions.add(sub);
  }

  // ─────────────────────────────────────────────────────────────
  // Delete all dependents (used when marital status = Single)
  // ─────────────────────────────────────────────────────────────
  private deleteAllDependents(): void {
    if (!this.userId) {
      // No user id — nothing to delete server-side
      this.dependents.clear();
      this.finishSave();
      return;
    }

    const sub = this.familyService.deleteAllDependents(Number(this.userId)).subscribe({
      next: () => {
        // Clear local FormArray too
        while (this.dependents.length !== 0) {
          this.dependents.removeAt(0);
        }
        this.exisitingDependents = [];
        this.finishSave();
      },
      error: (err) => {
        // If the API returns 404 (no dependents to delete), treat as success
        if (err?.status === 404) {
          while (this.dependents.length !== 0) {
            this.dependents.removeAt(0);
          }
          this.exisitingDependents = [];
          this.finishSave();
          return;
        }
        console.error('Failed to delete all dependents:', err);
        alert('Failed to remove dependents');
        this.isSaving = false;
        this.isEditing = false;
        this.profileForm.disable({ emitEvent: false });
      }
    });

    this.subscriptions.add(sub);
  }

  // ─────────────────────────────────────────────────────────────
  // Save / update dependents  (Married path)
  // ─────────────────────────────────────────────────────────────
  private saveDependents(dependents: any[]): void {
    if (!dependents || dependents.length === 0) {
      this.finishSave();
      return;
    }

    const rows = dependents.filter(dep =>
      dep &&
      (dep.dependentName || dep.dependentRelation || dep.dependentDob || dep.dependentGender)
    );

    if (rows.length === 0) {
      this.finishSave();
      return;
    }

    let pending = rows.length;
    const done = () => {
      pending--;
      if (pending <= 0) {
        this.finishSave();
        this.loadDependents();
      }
    };

    const sentIds = new Set<string | number>();

    rows.forEach((dep: any) => {
      const depId =
        dep.id ??
        dep.dependentId ??
        dep.dependent_id ??
        null;

      const payload: any = {
        userId: this.userId,
        dependentName: dep.dependentName,
        dependentRelation: dep.dependentRelation,
        dependentDob: dep.dependentDob,
        dependentGender: dep.dependentGender,
        dependentRemarks: dep.dependentRemarks
      };

      if (depId != null) {
        if (sentIds.has(depId)) {
          done();
          return;
        }
        sentIds.add(depId);

        const sub = this.familyService.updateDependents(depId, payload).subscribe({
          next: () => done(),
          error: (err) => {
            console.error(`Failed to update dependent ${depId}:`, err);
            done();
          }
        });
        this.subscriptions.add(sub);

      } else {
        const sub = this.familyService.saveDependentInfo(payload).subscribe({
          next: (response: any) => {
            const newId =
              response?.id ??
              response?.dependent_id ??
              response?.dependentId ??
              null;

            if (newId != null) {
              sentIds.add(newId);

              const controls = this.dependents.controls;
              const idx = controls.findIndex(c =>
                c.get('id')?.value == null &&
                c.get('dependentName')?.value === dep.dependentName &&
                c.get('dependentDob')?.value === dep.dependentDob
              );
              if (idx >= 0) {
                controls[idx].patchValue({ id: newId });
              }
            }
            done();
          },
          error: (err) => {
            console.error('Failed to create dependent:', err);
            done();
          }
        });
        this.subscriptions.add(sub);
      }
    });
  }

  private finishSave(): void {
    this.isSaving = false;
    this.isEditing = false;
    this.profileForm.disable({ emitEvent: false });
  }
}