import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { PersonalInformationService } from 'src/app/core/services/Onboarding-Hr/personal-information.service';
import { BasicInformationService } from 'src/app/core/services/Onboarding-Hr/basic-information.service';
import { AuthService } from 'src/app/core/services/authservice/auth.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-personal-information',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule
  ],
  templateUrl: './personal-information.component.html',
  styleUrl: './personal-information.component.scss'
})
export class PersonalInformationComponent implements OnInit {

  employeeId = 0;

  personalInformationForm: FormGroup;
  isEditMode = false;
  successMessage = '';
  errorMessage = '';

  profilePhotoPreview: string | ArrayBuffer | null = null;

  selectedProfilePhoto: File | null = null;

  employeeName = '';
  companyName = '';
  employeeCode = '';
  department = '';

  employeeInitials = '';
  private lastLoadedFormValue: Record<string, any> = {
    panNumber: '',
    aadhaarNumber: '',
    passportNumber: '',
    passportExpiryDate: '',
    drivingLicenseNumber: '',
    drivingLicenseExpiryDate: '',
    personalEmail: '',
    emergencyContactName: '',
    isdCode: '+91',
    emergencyContactNumber: '',
    relationship: '',
    currentAddress: '',
    currentCountry: '',
    currentState: ''
  };

  profilePhotoErrorMessage = '';

   
  signaturePreview: string | ArrayBuffer | null = null;
 

  selectedSignatureFile: File | null = null;
  signatureErrorMessage = '';
  showSignatureActions = false;

  todayDate = '';

  countryStateMap: { [country: string]: string[] } = {

  India: [
    'Andhra Pradesh',
    'Arunachal Pradesh',
    'Assam',
    'Bihar',
    'Chhattisgarh',
    'Goa',
    'Gujarat',
    'Haryana',
    'Himachal Pradesh',
    'Jharkhand',
    'Karnataka',
    'Kerala',
    'Madhya Pradesh',
    'Maharashtra',
    'Manipur',
    'Meghalaya',
    'Mizoram',
    'Nagaland',
    'Odisha',
    'Punjab',
    'Rajasthan',
    'Sikkim',
    'Tamil Nadu',
    'Telangana',
    'Tripura',
    'Uttar Pradesh',
    'Uttarakhand',
    'West Bengal'
  ],

  Australia: [
    'Australian Capital Territory',
    'New South Wales',
    'Northern Territory',
    'Queensland',
    'South Australia',
    'Tasmania',
    'Victoria',
    'Western Australia'
  ],

  'United States': [
    'Alabama',
    'Alaska',
    'Arizona',
    'Arkansas',
    'California',
    'Colorado',
    'Connecticut',
    'Delaware',
    'Florida',
    'Georgia',
    'Hawaii',
    'Idaho',
    'Illinois',
    'Indiana',
    'Iowa',
    'Kansas',
    'Kentucky',
    'Louisiana',
    'Maine',
    'Maryland',
    'Massachusetts',
    'Michigan',
    'Minnesota',
    'Mississippi',
    'Missouri',
    'Montana',
    'Nebraska',
    'Nevada',
    'New Hampshire',
    'New Jersey',
    'New Mexico',
    'New York',
    'North Carolina',
    'North Dakota',
    'Ohio',
    'Oklahoma',
    'Oregon',
    'Pennsylvania',
    'Rhode Island',
    'South Carolina',
    'South Dakota',
    'Tennessee',
    'Texas',
    'Utah',
    'Vermont',
    'Virginia',
    'Washington',
    'West Virginia',
    'Wisconsin',
    'Wyoming'
  ],

  'United Kingdom': [
    'England',
    'Scotland',
    'Wales',
    'Northern Ireland'
  ],

  Iran: [
    'Alborz',
    'Ardabil',
    'Bushehr',
    'Chaharmahal and Bakhtiari',
    'East Azerbaijan',
    'Fars',
    'Gilan',
    'Golestan',
    'Hamadan',
    'Hormozgan',
    'Ilam',
    'Isfahan',
    'Kerman',
    'Kermanshah',
    'Khuzestan',
    'Kohgiluyeh and Boyer-Ahmad',
    'Kurdistan',
    'Lorestan',
    'Markazi',
    'Mazandaran',
    'North Khorasan',
    'Qazvin',
    'Qom',
    'Razavi Khorasan',
    'Semnan',
    'Sistan and Baluchestan',
    'South Khorasan',
    'Tehran',
    'West Azerbaijan',
    'Yazd',
    'Zanjan'
  ]

};

countries: string[] = Object.keys(this.countryStateMap);

states: string[] = [];

  relationships: string[] = [
    'Father',
    'Mother',
    'Brother',
    'Sister',
    'Spouse',
    'Son',
    'Daughter',
    'Uncle',
    'Aunt',
    'Cousin',
    'Grandfather',
    'Grandmother',
    'Nephew',
    'Niece',
    'Friend'
  ];

  isdCodes: string[] = [
    
    '+91',
    '+61',
    '+1',
    '+44',
    '+81',
    '+86',
    '+49',
    '+33',
    '+971',
    '+55',
    '+7',
    '+27'
  ];

  phoneLengthByIsd: { [key: string]: number } = {
  '+91': 10,
  '+61': 9,
  '+1': 10,
  '+44': 11,
  '+81': 10,
  '+86': 11,
  '+49': 11,
  '+33': 9,
  '+971': 9,
  '+55': 11,
  '+7': 10,
  '+27': 9
};

  constructor(
  private formBuilder: FormBuilder,
  private personalInformationService: PersonalInformationService,
  private basicInformationService: BasicInformationService,
  private authService: AuthService
) {
    this.employeeId = Number(this.authService.getId()) || 0;
    this.employeeName = localStorage.getItem('loggedInUsername') || '';

    const today = new Date();

    this.todayDate = today.toISOString().split('T')[0];

    this.personalInformationForm = this.formBuilder.group({

      panNumber: [
        '',
        [
          Validators.required,
          Validators.pattern(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/)
        ]
      ],

      aadhaarNumber: [
        '',
        [
          Validators.required,
          Validators.pattern(/^[0-9]{12}$/)
        ]
      ],

      passportNumber: [''],

      passportExpiryDate: [''],

      drivingLicenseNumber: [''],

      drivingLicenseExpiryDate: [''],

      personalEmail: [
        '',
        [
          Validators.required,
          Validators.email
        ]
      ],

      emergencyContactName: [
        '',
        Validators.required
      ],

      isdCode: [
        '+91',
        Validators.required
      ],

      emergencyContactNumber: [
        '',
        [
          Validators.required,
          Validators.pattern(/^[0-9]{10}$/)
        ]
      ],

      relationship: [
        '',
        Validators.required
      ],

      currentAddress: [
        '',
        Validators.required
      ],

      currentCountry: [
        '',
        Validators.required
      ],

      currentState: [
        '',
        Validators.required
      ]

    });

    

    this.personalInformationForm.disable();

    this.generateEmployeeInitials();
  }

 ngOnInit(): void {

  this.loadEmployeeHeader();
  if (this.employeeId) {
    this.loadPersonalInformation();
    this.loadEmployeeDocuments();
  }

}

loadEmployeeHeader(): void {
  this.basicInformationService.getMyEmployee().subscribe({
    next: (basic) => {
      const fullName = `${basic.firstName ?? ''} ${basic.lastName ?? ''}`.trim();
      if (fullName) {
        this.employeeName = fullName;
        this.generateEmployeeInitials();
      }
      this.companyName = basic.companyName ?? '';
      this.employeeCode = basic.employeeCode ?? '';
    },
    error: () => {
      this.generateEmployeeInitials();
    }
  });
}

loadPersonalInformation(): void {

  this.personalInformationService
    .getPersonalInformation(this.employeeId)
    .subscribe({

      next: (response) => {

  console.log('Personal Information:', response);
  
  this.states =
    this.countryStateMap[response.country] || [];

  const fullName = `${response.firstName ?? ''} ${response.lastName ?? ''}`.trim();
  if (fullName) {
    this.employeeName = fullName;
    this.generateEmployeeInitials();
  }

  const loadedValues = {
    panNumber: response.panNumber ?? '',
    aadhaarNumber: response.aadhaarNumber ?? '',
    passportNumber: response.passportNumber ?? '',
    passportExpiryDate: response.passportExpiryDate ?? '',
    drivingLicenseNumber: response.drivingLicenseNumber ?? '',
    drivingLicenseExpiryDate: response.drivingLicenseExpiryDate ?? '',
    personalEmail: response.personalEmail ?? '',
    emergencyContactName: response.emergencyContactName ?? '',
    isdCode: response.isdCode ?? '+91',
    emergencyContactNumber: response.emergencyContactNumber ?? '',
    relationship: response.relationship ?? '',
    currentAddress: response.currentAddress ?? '',
    currentCountry: response.country ?? '',
    currentState: response.state ?? ''
  };
  this.lastLoadedFormValue = loadedValues;
  this.personalInformationForm.patchValue(loadedValues);
},

      error: (error) => {

        console.error('Error loading personal information:', error);

      }

    });

}

loadEmployeeDocuments(): void {

  this.personalInformationService
    .getDocuments(this.employeeId)
    .subscribe({

      next: (response: any) => {

        console.log('Employee Documents:', response);

        const baseUrl = `${environment.baseUrl}/`;

        if (response.profilePhoto) {
          const cleanPath = response.profilePhoto.replace(/\\/g, '/').replace(/^\//, '');
          this.profilePhotoPreview = baseUrl + cleanPath;
        } else {
          this.profilePhotoPreview = null;
        }

        if (response.signature) {
          const cleanPath = response.signature.replace(/\\/g, '/').replace(/^\//, '');
          this.signaturePreview = baseUrl + cleanPath;
        } else {
          this.signaturePreview = null;
        }

      },

      error: (error) => {

        console.error('Failed to load documents', error);

      }

    });

}


  onProfilePhotoSelected(event: Event): void {

  const input = event.target as HTMLInputElement;

  if (!input.files || input.files.length === 0) {
    return;
  }

  const file = input.files[0];

  const allowedTypes = [
    'image/png',
    'image/jpeg',
    'image/jpg'
  ];

  if (!allowedTypes.includes(file.type)) {

    this.profilePhotoErrorMessage =
      'Only PNG, JPG and JPEG files are allowed.';

    input.value = '';

    return;
  }

  if (file.size > 2 * 1024 * 1024) {

    this.profilePhotoErrorMessage =
      'Profile image must be less than 2 MB.';

    input.value = '';

    return;
  }

  this.profilePhotoErrorMessage = '';

  this.selectedProfilePhoto = file;

  const reader = new FileReader();

  reader.onload = () => {

    this.profilePhotoPreview = reader.result;

  };

  reader.readAsDataURL(file);

  this.personalInformationService
  .uploadProfilePhoto(this.employeeId, file)
  .subscribe({

    next: (response) => {

      console.log('Profile photo uploaded successfully', response);

    },

    error: (error) => {

      console.error('Profile photo upload failed', error);

    }

  });

}

removeProfilePhoto(): void {

  this.personalInformationService
    .deleteProfilePhoto(this.employeeId)
    .subscribe({

      next: () => {

        console.log("Before:", this.profilePhotoPreview);

        this.profilePhotoPreview = null;
        this.selectedProfilePhoto = null;
        this.profilePhotoErrorMessage = '';

        this.isEditMode = false;

        console.log("After:", this.profilePhotoPreview);

      },

      error: (error) => {

        console.error('Profile photo delete failed', error);

      }

    });

}

generateEmployeeInitials(): void {

  const words = this.employeeName
    .trim()
    .split(/\s+/)
    .filter(word => word.length > 0);

  if (words.length === 0) {
    this.employeeInitials = '';
    return;
  }

  if (words.length === 1) {
    this.employeeInitials =
      words[0].substring(0, 2).toUpperCase();
    return;
  }

  this.employeeInitials =
    (
      words[0][0] +
      words[1][0]
    ).toUpperCase();

}


  enableEditMode(): void {
    this.isEditMode = true;
    this.successMessage = '';
    this.personalInformationForm.enable();
  }

  onSignatureSelected(event: Event): void {

  const input = event.target as HTMLInputElement;

  this.signatureErrorMessage = '';

  if (!input.files || input.files.length === 0) {
    return;
  }

  const file = input.files[0];

  const allowedFileTypes = [
    'image/png',
    'image/jpeg',
    'image/jpg'
  ];

  if (!allowedFileTypes.includes(file.type)) {

    this.signatureErrorMessage =
      'Only PNG, JPG and JPEG files are allowed.';

    input.value = '';

    return;
  }

  const maximumFileSize = 2 * 1024 * 1024;

  if (file.size > maximumFileSize) {

    this.signatureErrorMessage =
      'Signature image size must be less than 2 MB.';

    input.value = '';

    return;
  }

  this.selectedSignatureFile = file;

  const reader = new FileReader();

  reader.onload = () => {
    this.signaturePreview = reader.result;
  };

  reader.readAsDataURL(file);

  this.personalInformationService
  .uploadSignature(this.employeeId, file)
  .subscribe({

    next: (response) => {

      console.log('Signature uploaded successfully', response);

    },

    error: (error) => {

      console.error('Signature upload failed', error);

    }

  });

}

onCountryChange(event: Event): void {

  const selectElement = event.target as HTMLSelectElement;

  const selectedCountry = selectElement.value;

  console.log('Selected Country:', selectedCountry);

  this.states = this.countryStateMap[selectedCountry] || [];

  console.log('Available States:', this.states);

  this.personalInformationForm
    .get('currentState')
    ?.setValue('');
}

onIsdCodeChange(): void {

  const isdCode = this.personalInformationForm.get('isdCode')?.value;

  const phoneControl = this.personalInformationForm.get('emergencyContactNumber');

  const requiredLength = this.phoneLengthByIsd[isdCode] || 10;

  phoneControl?.setValidators([
    Validators.required,
    Validators.pattern(new RegExp(`^[0-9]{${requiredLength}}$`))
  ]);

  phoneControl?.updateValueAndValidity();
}

  cancelEdit(): void {
    this.isEditMode = false;
    this.successMessage = '';
    this.personalInformationForm.reset(this.lastLoadedFormValue);

    this.states =
      this.countryStateMap[
        this.personalInformationForm.get('currentCountry')?.value
      ] || [];

    this.personalInformationForm.disable();

    this.onIsdCodeChange();
  }

savePersonalInformation(): void {

  if (this.personalInformationForm.invalid) {

    this.personalInformationForm.markAllAsTouched();

    return;
  }

  const formValue = this.personalInformationForm.getRawValue();

  const requestBody = {

    panNumber: formValue.panNumber,
    aadhaarNumber: formValue.aadhaarNumber,
    passportNumber: formValue.passportNumber,
    passportExpiryDate: formValue.passportExpiryDate,

    drivingLicenseNumber: formValue.drivingLicenseNumber,
    drivingLicenseExpiryDate: formValue.drivingLicenseExpiryDate,

    personalEmail: formValue.personalEmail,

    emergencyContactName: formValue.emergencyContactName,
    emergencyContactNumber: formValue.emergencyContactNumber,
    relationship: formValue.relationship,
    isdCode: formValue.isdCode,

    currentAddress: formValue.currentAddress,

    country: formValue.currentCountry,
    state: formValue.currentState

  };

  this.successMessage = '';
  this.errorMessage = '';

  this.personalInformationService
    .updatePersonalInformation(this.employeeId, requestBody as any)
    .subscribe({

      next: (response) => {

        console.log('Updated Successfully', response);

        this.successMessage =
          'Personal information updated successfully.';

        this.isEditMode = false;

        this.personalInformationForm.disable();

      },

      error: (error) => {

        console.error('Update Failed', error);
        this.errorMessage = error?.error?.message || error?.message || 'Failed to update personal information. Please check your login session or backend service.';

      }

    });

}

removeSignature(): void {

  this.personalInformationService
    .deleteSignature(this.employeeId)
    .subscribe({

      next: () => {

        this.signaturePreview = null;

        this.selectedSignatureFile = null;

        this.signatureErrorMessage = '';

        console.log('Signature deleted successfully');

      },

      error: (error) => {

        console.error('Signature delete failed', error);

      }

    });

}

  get formControls() {
    return this.personalInformationForm.controls;
  }

  get isFormChanged(): boolean {
  return this.personalInformationForm.dirty;
}

}