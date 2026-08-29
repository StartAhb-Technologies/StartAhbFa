
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LeaveSubNavComponent } from './leave-sub-nav.component';

describe('LeaveSubNavComponent', () => {
  let component: LeaveSubNavComponent;
  let fixture: ComponentFixture<LeaveSubNavComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LeaveSubNavComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(LeaveSubNavComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

