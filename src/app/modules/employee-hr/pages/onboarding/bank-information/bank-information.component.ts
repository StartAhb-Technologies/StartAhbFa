import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { UserProfileService } from 'src/app/core/services/Onboarding-Hr/user-profile.service';
/**
 * Validator matching logic for Account Number and Confirm Account Number fields
 */
export function mustMatchValidator(controlName: string, matchingControlName: string): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const formGroup = control as FormGroup;
    const mainControl = formGroup.controls[controlName];
    const matchingControl = formGroup.controls[matchingControlName];

    if (!mainControl || !matchingControl) {
      return null;
    }

    // Return if validation errors exist on matching control other than mustMatch
    if (matchingControl.errors && !matchingControl.errors['mustMatch']) {
      return null;
    }

    if (mainControl.value !== matchingControl.value) {
      matchingControl.setErrors({ mustMatch: true });
      return { mustMatch: true };
    } else {
      matchingControl.setErrors(null);
      return null;
    }
  };
}

@Component({
  selector: 'app-bank-information',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './bank-information.component.html',
  styleUrls: ['./bank-information.component.scss']
})
export class BankInformationComponent implements OnInit {
  private fb = inject(FormBuilder);
  private userProfileService = inject(UserProfileService);

  // Form Group reference
  bankForm!: FormGroup;

  // Component States
  isEditMode = false;
  isSaving = false;

  // Master Lists
  payModes: string[] = ['Online transfer', 'NEFT', 'IMPS', 'RTGS', 'Cheque'];
  banks: string[] = ['Kotak Bank', 'State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Federal Bank'];

  // Mock initial details to populate form
  initialDetails = {
    salaryBank: {
      payMode: 'Online transfer',
      bankName: 'ICICI Bank',
      branchName: 'Hastinapur branch, Hyderabad',
      ifscCode: 'ICIC0005678',
      accountNumber: '123456786756'
    },
    reimbursementBank: {
      sameAsSalary: false,
      payMode: 'Online transfer',
      bankName: 'ICICI Bank',
      branchName: 'Hastinapur branch, Hyderabad',
      ifscCode: 'ICIC0005678',
      accountNumber: '456345672345'
    }
  };

  ngOnInit(): void {
    this.initForm();
    this.fetchBankDetails();
  }

  fetchBankDetails(): void {
    this.userProfileService.getMyBank().subscribe({
      next: (data) => {
        if (data && (data.salaryBank || data.reimbursementBank)) {
          this.populateForm(data);
          this.initialDetails = {
            salaryBank: data.salaryBank || this.initialDetails.salaryBank,
            reimbursementBank: data.reimbursementBank || this.initialDetails.reimbursementBank
          };
        } else {
          this.populateForm(this.initialDetails);
        }
      },
      error: (err) => {
        console.error('Failed to fetch bank details from backend, using defaults', err);
        this.populateForm(this.initialDetails);
      }
    });
  }

  private initForm(): void {
    this.bankForm = this.fb.group({
      salaryBank: this.fb.group({
        payMode: [{ value: '', disabled: true }, Validators.required],
        bankName: [{ value: '', disabled: true }, Validators.required],
        branchName: [{ value: '', disabled: true }, Validators.required],
        ifscCode: [{ value: '', disabled: true }, [Validators.required, Validators.pattern('^[A-Z]{4}0[A-Z0-9]{6}$')]],
        accountNumber: [{ value: '', disabled: true }, [Validators.required, Validators.pattern('^[0-9]+$')]],
        confirmAccountNumber: [{ value: '', disabled: true }, Validators.required]
      }, { validators: mustMatchValidator('accountNumber', 'confirmAccountNumber') }),

      reimbursementBank: this.fb.group({
        sameAsSalary: [{ value: false, disabled: true }],
        payMode: [{ value: '', disabled: true }],
        bankName: [{ value: '', disabled: true }],
        branchName: [{ value: '', disabled: true }],
        ifscCode: [{ value: '', disabled: true }, Validators.pattern('^[A-Z]{4}0[A-Z0-9]{6}$')],
        accountNumber: [{ value: '', disabled: true }, Validators.pattern('^[0-9]+$')],
        confirmAccountNumber: [{ value: '', disabled: true }]
      }, { validators: mustMatchValidator('accountNumber', 'confirmAccountNumber') })
    });

    this.setupSubscriptions();
  }

  private setupSubscriptions(): void {
    // Sync sameAsSalary checkbox shifts
    const sameAsSalaryCtrl = this.bankForm.get('reimbursementBank.sameAsSalary');
    sameAsSalaryCtrl?.valueChanges.subscribe((checked: boolean) => {
      this.handleSameAsSalary(checked);
    });

    // Auto-update values in reimbursement when salary changes while sameAsSalary is active
    const salaryGroup = this.bankForm.get('salaryBank') as FormGroup;
    salaryGroup.valueChanges.subscribe((salaryVals) => {
      const isSameActive = this.bankForm.get('reimbursementBank.sameAsSalary')?.value;
      if (isSameActive) {
        this.mirrorSalaryValues(salaryVals);
      }
    });
  }

  private populateForm(data: any): void {
    this.bankForm.patchValue({
      salaryBank: {
        payMode: data.salaryBank.payMode,
        bankName: data.salaryBank.bankName,
        branchName: data.salaryBank.branchName,
        ifscCode: data.salaryBank.ifscCode,
        accountNumber: data.salaryBank.accountNumber,
        confirmAccountNumber: data.salaryBank.accountNumber
      },
      reimbursementBank: {
        sameAsSalary: data.reimbursementBank.sameAsSalary,
        payMode: data.reimbursementBank.payMode,
        bankName: data.reimbursementBank.bankName,
        branchName: data.reimbursementBank.branchName,
        ifscCode: data.reimbursementBank.ifscCode,
        accountNumber: data.reimbursementBank.accountNumber,
        confirmAccountNumber: data.reimbursementBank.accountNumber
      }
    });

    this.handleSameAsSalary(data.reimbursementBank.sameAsSalary);
  }

  private handleSameAsSalary(sameAsSalary: boolean): void {
    const reimbursementGroup = this.bankForm.get('reimbursementBank') as FormGroup;
    const fields = ['payMode', 'bankName', 'branchName', 'ifscCode', 'accountNumber', 'confirmAccountNumber'];

    if (sameAsSalary) {
      const salaryGroupValues = this.bankForm.get('salaryBank')?.value;
      this.mirrorSalaryValues(salaryGroupValues);

      fields.forEach(field => {
        const control = reimbursementGroup.get(field);
        control?.disable({ emitEvent: false });
        control?.clearValidators();
        control?.updateValueAndValidity({ emitEvent: false });
      });
    } else {
      fields.forEach(field => {
        const control = reimbursementGroup.get(field);
        
        if (this.isEditMode) {
          control?.enable({ emitEvent: false });
        }

        if (field === 'ifscCode') {
          control?.setValidators([Validators.required, Validators.pattern('^[A-Z]{4}0[A-Z0-9]{6}$')]);
        } else if (field === 'accountNumber') {
          control?.setValidators([Validators.required, Validators.pattern('^[0-9]+$')]);
        } else {
          control?.setValidators(Validators.required);
        }
        control?.updateValueAndValidity({ emitEvent: false });
      });
    }
  }

  private mirrorSalaryValues(salaryVals: any): void {
    const reimbursementGroup = this.bankForm.get('reimbursementBank') as FormGroup;
    reimbursementGroup.patchValue({
      payMode: salaryVals.payMode,
      bankName: salaryVals.bankName,
      branchName: salaryVals.branchName,
      ifscCode: salaryVals.ifscCode,
      accountNumber: salaryVals.accountNumber,
      confirmAccountNumber: salaryVals.confirmAccountNumber
    }, { emitEvent: false });
  }

  // --- Buttons Actions ---

  onEdit(): void {
    this.isEditMode = true;
    this.toggleEditStatus(true);
  }

  onCancel(): void {
    this.isEditMode = false;
    this.bankForm.reset();
    this.populateForm(this.initialDetails);
    this.toggleEditStatus(false);
  }

  onSave(): void {
    this.trimFormFields(this.bankForm);

    if (this.bankForm.invalid) {
      this.markFormFieldsTouched(this.bankForm);
      return;
    }

    this.isSaving = true;
    const rawFormValue = this.bankForm.getRawValue();

    this.userProfileService.updateMyBank(rawFormValue).subscribe({
      next: (data) => {
        this.isSaving = false;
        this.isEditMode = false;
        if (data) {
          this.populateForm(data);
          this.initialDetails = {
            salaryBank: data.salaryBank,
            reimbursementBank: data.reimbursementBank
          };
        }
        this.toggleEditStatus(false);
        alert('Bank Information updated successfully!');
      },
      error: (err) => {
        this.isSaving = false;
        console.error('Failed to save bank details', err);
        alert('Failed to save Bank Information. Please try again.');
      }
    });
  }

  private toggleEditStatus(enable: boolean): void {
    const salaryGroup = this.bankForm.get('salaryBank') as FormGroup;
    Object.keys(salaryGroup.controls).forEach(key => {
      enable ? salaryGroup.get(key)?.enable() : salaryGroup.get(key)?.disable();
    });

    const reimbursementGroup = this.bankForm.get('reimbursementBank') as FormGroup;
    enable ? reimbursementGroup.get('sameAsSalary')?.enable() : reimbursementGroup.get('sameAsSalary')?.disable();

    const sameAsSalary = reimbursementGroup.get('sameAsSalary')?.value;
    if (!sameAsSalary) {
      Object.keys(reimbursementGroup.controls).forEach(key => {
        if (key !== 'sameAsSalary') {
          enable ? reimbursementGroup.get(key)?.enable() : reimbursementGroup.get(key)?.disable();
        }
      });
    }
  }

  private trimFormFields(group: FormGroup): void {
    Object.keys(group.controls).forEach(key => {
      const ctrl = group.get(key);
      if (ctrl instanceof FormGroup) {
        this.trimFormFields(ctrl);
      } else if (ctrl instanceof AbstractControl && typeof ctrl.value === 'string') {
        ctrl.setValue(ctrl.value.trim(), { emitEvent: false });
      }
    });
  }

  private markFormFieldsTouched(group: FormGroup): void {
    Object.keys(group.controls).forEach(key => {
      const ctrl = group.get(key);
      if (ctrl instanceof FormGroup) {
        this.markFormFieldsTouched(ctrl);
      } else {
        ctrl?.markAsTouched();
        ctrl?.updateValueAndValidity();
      }
    });
  }

  // --- Helper Getters for validation bindings ---

  get salaryGroup(): FormGroup {
    return this.bankForm.get('salaryBank') as FormGroup;
  }

  get reimbursementGroup(): FormGroup {
    return this.bankForm.get('reimbursementBank') as FormGroup;
  }

  get confirmAccountNumberInvalid(): boolean {
    const ctrl = this.salaryGroup.get('confirmAccountNumber');
    return !!(ctrl?.touched && ctrl?.errors?.['required']);
  }

  get reimbursementConfirmInvalid(): boolean {
    const ctrl = this.reimbursementGroup.get('confirmAccountNumber');
    return !!(ctrl?.touched && ctrl?.errors?.['required']);
  }
}