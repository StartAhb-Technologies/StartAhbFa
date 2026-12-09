import { Component, OnInit , OnDestroy} from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { CommonModule } from '@angular/common';
import { SocialProfileService } from 'src/app/core/services/Onboarding-Hr/social-profile.service';
import { FormBuilder, FormGroup, ReactiveFormsModule,FormArray,Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { BasicInformationService } from 'src/app/core/services/Onboarding-Hr/basic-information.service';
import { ProfessionalInformationService } from 'src/app/core/services/Onboarding-Hr/professional-information.service';
import { MatIconModule } from '@angular/material/icon';
import { WorkExperienceResponse } from 'src/app/models/HR_Models/professional-information.model';
import { HobbiesRequest } from 'src/app/models/HR_Models/social-profile.model';
import { SocialProfileRequest } from 'src/app/models/HR_Models/social-profile.model';
import { AuthService } from 'src/app/core/services/authservice/auth.service';
@Component({
  selector: 'app-social-profile',
  standalone: true,
  imports: [CommonModule,ReactiveFormsModule,MatIconModule],
  templateUrl: './social-profile.component.html',
  styleUrls: ['./social-profile.component.scss']
})
export class SocialProfileComponent implements OnInit
{
  aboutId: number | null = null;
  socialprofileForm !: FormGroup;
  basicFormGroup !: FormGroup;
  workExperienceForm !: FormGroup;
  totalExpForm !: FormGroup;
  Education !: FormGroup;
  workExperience : FormArray = this.fb.array([]);
  expInfoArray : FormArray = this.fb.array([]);
  Hobbies : FormArray = this.fb.array([]);
  experiences : WorkExperienceResponse[]=[];
  existingWorkExperiences : WorkExperienceResponse[]=[];
  private subscriptions : Subscription = new Subscription();
  actualEmployeeId : string | null = null;
  employeeData : {
    profile? : string,
    signature? : string,
    name? : string,
    company? : string,
    id ? : number
  }={};
  isHoveringProfile : boolean = false;
  isHoveringSignature : boolean = false;
  isLoading : boolean = false;
  isDeleting : boolean = false;
  isEditing : boolean = false;
  isSaving : boolean = false;
  hasPhoto : boolean = false;
  hasSignature : boolean = false;
  isFresher : boolean = false;
  constructor(
    private fb : FormBuilder,
    private professionalService : ProfessionalInformationService,
    private basicInformationService : BasicInformationService,
    private socialProfileService : SocialProfileService,
    private authService : AuthService
  ){
    this.actualEmployeeId = this.authService.getId()?? null;
  }
  ngOnInit():void{
    this.intialiseForm();
    this.LoadData();
  }
  LoadData() : void{
     this.loadBasicInformation();
    this.loadAbout();
    this.loadHobbies();
    this.loadTotalExperience();
    this.loadEducation();
    this.loadWorkExperience();
  }
  intialiseForm() : void{
    this.socialprofileForm=this.fb.group({
      name : [''],
      company : [''],
      id : [''],
      basic : this.fb.group({
          prefix : [''],
          first : [''],
          middle : [''],
          last : ['']
        }),
      about : [''],
      workExperience : this.fb.group({
        totalExp : this.fb.group({
          totalyears: [''],
          totalmonths : ['']
        }),
        experiences : this.fb.array([
          this.fb.group({
             company : [''],
             designation : [''],
             fromDate : [''],
             toDate : [''],
             noOfMonths :['']
          }),

        ])
      }),
      education : this.fb.group({
        college : [''],
        qualification : [''],
        status : [''],
        year : ['']
      }),
      hobbies : this.fb.array([
        this.fb.group({
            id : [null],
            name : ['']
        })
      ])
    })
    this.basicFormGroup = this.socialprofileForm.get('basic') as FormGroup;
    this.workExperienceForm = this.socialprofileForm.get('workExperience') as FormGroup;
    this.totalExpForm = this.workExperienceForm.get('totalExp') as FormGroup;
    this.Education = this.socialprofileForm.get('education') as FormGroup;
    this.expInfoArray = this.workExperienceForm.get('experiences') as FormArray;
    this.Hobbies = this.socialprofileForm.get('hobbies') as FormArray;
  }
  togglephoto(): void {
       this.employeeData.profile 
      ? this.removeProfilePhoto() 
      : this.triggerProfileUpload();
  }
  triggerProfileUpload(): void {
      const fileInput = document.getElementById('profilePhotoInput') as HTMLInputElement;
      if (fileInput) {
        fileInput.click();
      }
  }
  removeProfilePhoto(): void {
      if (!confirm('Are you sure you want to remove your profile photo?')) return;
      this.isDeleting = true;
      const sub = this.professionalService.deleteEmployeeCardPhoto(Number(this.actualEmployeeId)).subscribe({
      next: () => {
          this.hasPhoto = false;
          this.employeeData.profile = '';
          this.isDeleting = false;
      },
      error: () => {
          this.isDeleting = false;
          alert('⚠️ Failed to remove photo');
      }
    });
    this.subscriptions.add(sub);
  }
  onProfilePhotoUpload(event: Event): void {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files.length > 0) {
    const file = input.files[0];
    
    if (!file.type.startsWith('image/')) {
      alert('⚠️ Please select an image file.');
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      alert('⚠️ File size should be less than 5MB.');
      return;
    }
    
    this.isSaving = true;
    
    const sub = this.professionalService.uploadPhoto(Number(this.actualEmployeeId), file).subscribe({
      next: (response) => {
        this.hasPhoto = response.photo || false;
        this.isSaving = false;
      },
      error: (error) => {
        this.isSaving = false;
        alert('⚠️ Failed to upload photo');
      }
    });
    this.subscriptions.add(sub);
  }
  input.value = '';
  }
  toggleSignature(): void {
      this.employeeData.signature 
      ? this.removeSignature() 
      : this.triggerSignatureUpload();
  }
  removeSignature(): void {
    if (!confirm('Are you sure you want to remove your signature?')) return;
    this.isDeleting = true;
    const sub = this.professionalService.deleteEmployeeCardSignature(Number(this.actualEmployeeId)).subscribe({
    next: (response) => {
        this.hasSignature = false;
        this.employeeData.signature = '';
        this.isDeleting = false;
    },
    error: (error) => {
        this.isDeleting = false;
        alert('⚠️ Failed to remove signature');
    }
  });
    this.subscriptions.add(sub);
  }
  triggerSignatureUpload(): void {
      const fileInput = document.getElementById('signatureInput') as HTMLInputElement;
      if (fileInput) {
        fileInput.click();
      }
  }
  onSignatureUpload(event: Event): void {
  const input = event.target as HTMLInputElement;
  if (input.files && input.files.length > 0) {
    const file = input.files[0];
    
    if (!file.type.startsWith('image/')) {
      alert('⚠️ Please select an image file.');
      return;
    }
    
    if (file.size > 2 * 1024 * 1024) {
      alert('⚠️ File size should be less than 2MB.');
      return;
    }
    
    this.isSaving = true;
    
    const sub = this.professionalService.uploadSignature(Number(this.actualEmployeeId), file).subscribe({
      next: (response) => {
        this.hasSignature = response.signature || false;
        this.isSaving = false;
      },
      error: (error) => {
        this.isSaving = false;
        alert('⚠️ Failed to upload signature');
      }
    });
    this.subscriptions.add(sub);
  }
  }
  setHover(state: boolean): void {
      this.isHoveringProfile = state;
  }
  setSignatureHover(state: boolean): void {
    this.isHoveringSignature = state;
  }
  loadBasicInformation(){
    this.isLoading = true;
    this.subscriptions.add(
      this.basicInformationService.getMyEmployee().subscribe({
        next : (data) =>{
          this.basicFormGroup.patchValue({
            prefix : data.prefix || '',
            first : data.firstName || '',
            middle : data.middleName || '',
            last : data.lastName || ''
          })
          const fullName = `${data.firstName ?? ''} ${data.lastName ?? ''}`.trim();
          this.employeeData = {
            name: fullName || (localStorage.getItem('loggedInUsername') ?? ''),
            company: data.companyName ?? '',
            id: data.id ?? (Number(this.actualEmployeeId) || undefined)
          }; 
          
          // Also update the form controls for name, company, id
          this.socialprofileForm.patchValue({
            name: this.employeeData.name,
            company: this.employeeData.company,
            id: this.employeeData.id
          });
          
          this.isLoading = false;
          
          if (!this.isEditing) {
            this.socialprofileForm.disable();
          }
        },
        error : (error)=>{
          this.isLoading = false;
          console.log("Error while loading Basic Information",error);
        }
      })
    )
  }
  loadAbout(){
      this.isLoading = true;
      this.subscriptions.add(
        this.socialProfileService.getAbout(Number(this.actualEmployeeId)).subscribe({
          next : (data)=>{
            this.socialprofileForm.patchValue({
              about : data.about || ''
            })
            this.aboutId = data.id ?? null;
              // if (this.isEditing){
              //   this.socialprofileForm.enable();
              // }
            this.isLoading = false;
          },
          error : (error)=>{
            this.isLoading = false;
            console.log("Error while loading About Section", error);
          }
        })
      )
  }
  loadHobbies() {
  this.isLoading = true;
  this.subscriptions.add(
    this.socialProfileService.getHobbies(Number(this.actualEmployeeId)).subscribe({
      next: (data) => {
        const hobbiesArray = this.socialprofileForm.get('hobbies') as FormArray;
        
        // Clear existing array
        hobbiesArray.clear();
        
        // Only add hobbies from API
        if (data && data.length > 0) {
          data.forEach((hobby: any) => {
            const name = hobby?.name || hobby?.hobby || hobby?.title || 
                        (typeof hobby === 'string' ? hobby : '');
            const id = hobby?.id || hobby?.hobbyId || null; 
            if (name) {
              hobbiesArray.push(
                this.fb.group({
                  id : [{value : id , disabled : true}],
                  name: [{value :name, disabled : true}]
                })
              );
            }
          });
        }
        
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Error:', error);
        this.isLoading = false;
      }
    })
  );
  }
  loadTotalExperience(){
      this.isLoading = true;
      this.subscriptions.add(
        this.professionalService.getTotalExperience().subscribe({
          next : (data)=>{
            this.totalExpForm.patchValue({
              totalyears : data.years || 0,
              totalmonths : data.months || 0
            })
            this.isLoading  = false;
          },
          error : (error) => {
            this.isLoading = false;
            console.log("Error while loading experience Section", error);
          }
        })
      )
  }
  loadEducation(){
      this.isLoading = true;
      this.subscriptions.add(
        this.professionalService.getEmployeeEducation(Number(this.actualEmployeeId)).subscribe({
          next : (data) =>{
             this.Education.patchValue({
              college : data.college || '',
              qualification : data.degree || '',
              status : data.status || '',
              year : data.year || ''
            })
            this.isLoading = false;
          },
          error : (error)=>{
            this.isLoading = false;
            console.log("Error while fetching Education Field",error);
          }
         
        })
      )
  }
  loadWorkExperience() {
    this.isLoading = true;
    this.subscriptions.add(
      this.professionalService.getAllWorkExperiences(Number(this.actualEmployeeId)).subscribe({
        next: (experiences: WorkExperienceResponse[]) => {
          this.experiences = experiences;
          this.existingWorkExperiences = experiences;
          
          // Clear existing form array
          this.clearWorkExperience();
          
          if (experiences && experiences.length > 0) {
            // Has experience - not a fresher
            this.isFresher = false;
            this.populateWorkExperiences();
          } else {
            // No experience - fresher
            this.isFresher = true;
            const newGroup = this.createWorkExperience();
            newGroup.disable();
            this.expInfoArray.push(newGroup);
          }
          this.isLoading = false;
        },
        error: (error) => {
          this.isLoading = false;
          console.error('Error while fetching WorkExperiences', error);
        }
      })
    );
  }
  createHobby() : FormGroup {
    return this.fb.group({
      name : ['',Validators.required]
    })
  }
  addHobby(): void {
    if (!this.isEditing) return;
    // Don't stack blanks
    const last = this.Hobbies.at(this.Hobbies.length - 1);
  if (last && !last.get('name')?.value?.trim()) {
    last.get('name')?.markAsTouched();
    return;
  }

  const newGroup = this.createHobby();       // { id: [null], name: ['', Validators.required] }
  newGroup.get('name')?.enable({ emitEvent: false });
  this.Hobbies.push(newGroup);
  }
  editHobby(index : number ) : void {

  }
  deleteHobby(index: number): void {
    if (this.Hobbies.length>1){
        const control = this.Hobbies.at(index);
        const hobbyId = control.get('id')?.value;
        if (hobbyId) {
          this.isDeleting = true;
      
    const sub =  this.socialProfileService.deleteHobby(hobbyId)
        .subscribe({
          next: () => {
            this.Hobbies.removeAt(index);
            this.isDeleting = false;
            if (!this.isEditing) {
            this.enableEditing();
          }
          },
          error: (error) => {
            console.error(`❌ Error deleting hobby:`, error);
            this.isDeleting = false;
          }
        
        });
        this.subscriptions.add(sub);
    } else {
      // If it's a new hobby (no ID), just remove from form
      this.Hobbies.removeAt(index);
    }
  }
  }
  private populateWorkExperiences() {
  this.experiences.forEach(exp => {
    const group = this.createWorkExperience();
    
    group.patchValue({
      company: exp.previousCompany || exp.previousCompany || '',
      designation: exp.previousDesignation || exp.previousDesignation || '',
      fromDate: exp.fromDate || '',
      toDate: exp.toDate || '',
      noOfMonths: exp.noOfMonths || 0
    });
    
    group.disable();
    this.expInfoArray.push(group);
  });
  }
  private clearWorkExperience() {
    while (this.expInfoArray.length) {
      this.expInfoArray.removeAt(0);
    }
  }
  private createWorkExperience(): FormGroup {
    return this.fb.group({
      company: ['', Validators.required],
      designation: ['', Validators.required],
      fromDate: ['', Validators.required],
      toDate: [''],
      noOfMonths: [{ value: 0, disabled: true }] // Disabled as it's auto-calculated
    });
  }
  getExpFormGroup(index: number): FormGroup {
    return this.expInfoArray.at(index) as FormGroup;
  }
  get college() { return this.Education.get('college'); }
  get qualification() { return this.Education.get('qualification'); }
  get status() { return this.Education.get('status'); }
  get year() { return this.Education.get('year'); }
  
  getHobbyInfo(index: number) {
    return this.Hobbies.at(index) as FormGroup;
  }
  getHobbyName(index: number) {
    return this.getHobbyInfo(index).get('name');
  }
  toggleEditSave(): void {
  // Enter edit mode
  if (!this.isEditing) {
    this.enableEditing();
    return;
  }

  // Currently editing → save
  this.saveAbout();
  this.saveHobbies();   // ← saveHobbies handles disableEditing + reload on success
  }
  disableEditing() {
    this.isEditing = false;
    
    // Disable all forms
    this.disableAllForms();
  }
  private disableAllForms() {
    // Disable specific form controls
    this.socialprofileForm.get('about')?.disable({ emitEvent: false });
    this.socialprofileForm.get('hobbies')?.disable({ emitEvent: false });
    
    // Disable basic info
    this.basicFormGroup.disable({ emitEvent: false });
    
    // Disable education
    this.Education.disable({ emitEvent: false });
    
    // Disable work experiences
    this.expInfoArray.controls.forEach(control => {
      control.disable({ emitEvent: false });
    });
    
    // Disable work experience form
    this.workExperienceForm.disable({ emitEvent: false });
    
    // Disable total exp form
    this.totalExpForm.disable({ emitEvent: false });
  }
  enableEditing(){
      this.isEditing = true;
      this.socialprofileForm.get('about')?.enable({emitEvent : false});
      this.socialprofileForm.get('hobbies')?.enable({emitEvent : false});
      this.Hobbies.controls.forEach(ctrl => {
    ctrl.get('name')?.enable({ emitEvent: false });
  });
  }
  saveHobbies(): void {
  if (!this.isEditing) return;

  // 1. Validate
  const hasInvalid = this.Hobbies.controls.some(ctrl => {
    const name = ctrl.get('name');
    return name?.invalid && name?.touched;
  });
  if (hasInvalid) {
    this.Hobbies.controls.forEach(c => c.get('name')?.markAsTouched());
    return;
  }

  // 2. Only NEW hobbies (no id yet)
  const newHobbies = this.Hobbies.getRawValue()
    .filter((h: any) => !h.id && h.name && h.name.trim().length > 0);

  // 3. Nothing new → just exit edit mode
  if (newHobbies.length === 0) {
    this.isSaving = false;
    this.isEditing = false;
    this.disableAllForms();
    return;
  }

  this.isSaving = true;

  let completed = 0;
  const total = newHobbies.length;

  newHobbies.forEach((hobby: any) => {
    const request: HobbiesRequest = {
      userId: Number(this.actualEmployeeId),
      hobby: hobby.name.trim()
    };

    const sub = this.socialProfileService.addHobbies(request).subscribe({
      next: () => {
        completed++;
        if (completed === total) {
          this.isSaving = false;
          this.isEditing = false;
          this.disableAllForms();
          this.loadHobbies();
        }
      },
      error: (error) => {
        console.error('❌ addHobbies failed:', error);
        completed++;
        if (completed === total) {
          this.isSaving = false;
          this.isEditing = false;
          this.loadHobbies();          // reload anyway to stay in sync
          alert('⚠️ Failed to save some hobbies');
        }
      }
    });

    this.subscriptions.add(sub);
  });
  }
  saveAbout(): void {
  if (!this.isEditing) return;

  const aboutValue = (this.socialprofileForm.get('about')?.value || '').trim();
  if (!aboutValue) return;

  if (!this.aboutId) {
    console.warn('saveAbout: no aboutId — did loadAbout run?');
    return;
  }

  const request: SocialProfileRequest = {
    userId: Number(this.actualEmployeeId),
    about: aboutValue
  };

  this.isSaving = true;

  const sub = this.socialProfileService.updateAbout(this.aboutId, request).subscribe({
    next: () => {
      this.isSaving = false;
      this.loadAbout();
    },
    error: (err) => {
      console.error('❌ updateAbout failed:', err.status, err.error);
      this.isSaving = false;
      alert(`⚠️ Failed to save About (${err.status})`);
    }
  });

  this.subscriptions.add(sub);
  }
  ngOnDestroy(): void {
      this.subscriptions.unsubscribe();
  }
}