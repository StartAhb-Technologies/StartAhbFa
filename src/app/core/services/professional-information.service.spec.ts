import { TestBed } from '@angular/core/testing';

import { ProfessionalInformationService } from './professional-information.service';

describe('ProfessionalInformationService', () => {
  let service: ProfessionalInformationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProfessionalInformationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
