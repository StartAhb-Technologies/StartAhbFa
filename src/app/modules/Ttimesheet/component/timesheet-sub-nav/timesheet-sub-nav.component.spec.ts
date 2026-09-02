import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TimesheetSubNavComponent } from './timesheet-sub-nav.component';

describe('TimesheetSubNavComponent', () => {
  let component: TimesheetSubNavComponent;
  let fixture: ComponentFixture<TimesheetSubNavComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TimesheetSubNavComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TimesheetSubNavComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

