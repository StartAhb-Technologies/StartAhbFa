import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  BasicInformationComponent
} from './basic-information.component';

import {
  BasicInformationService
} from '../../../../../core/services/Onboarding-Hr/basic-information.service';

import {
  HttpClientTestingModule
} from '@angular/common/http/testing';


describe(
  'BasicInformationComponent',

  () => {

    let component:
      BasicInformationComponent;

    let fixture:
      ComponentFixture<BasicInformationComponent>;


    beforeEach(
      async () => {

        await TestBed.configureTestingModule({

          imports: [

            BasicInformationComponent,

            HttpClientTestingModule

          ],

          providers: [

            BasicInformationService

          ]

        }).compileComponents();


        fixture =
          TestBed.createComponent(
            BasicInformationComponent
          );


        component =
          fixture.componentInstance;


        fixture.detectChanges();

      }
    );


    it(
      'should create',

      () => {

        expect(component)
          .toBeTruthy();

      }

    );


    it(
      'should enter edit mode',

      () => {

        component.editProfile();

        expect(component.isEditMode)
          .toBeTrue();

      }

    );


    it(
      'should enter signature edit mode',

      () => {

        component.isEditMode = true;

        component.editSignature();

        expect(component.isSignatureEditMode)
          .toBeTrue();

      }

    );


    it(
      'should cancel signature edit',

      () => {

        component.isEditMode = true;

        component.employee.signature =
          'test-signature';

        component.editSignature();

        component.employee.signature =
          'changed-signature';

        component.cancelSignatureEdit();

        expect(component.employee.signature)
          .toBe('test-signature');

        expect(component.isSignatureEditMode)
          .toBeFalse();

      }

    );

  }

);