import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HRViewComponent } from './hrview.component';

describe('HRViewComponent', () => {
  let component: HRViewComponent;
  let fixture: ComponentFixture<HRViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HRViewComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(HRViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
