import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeamsTsComponent } from './teams-ts.component';

describe('TeamsTsComponent', () => {
  let component: TeamsTsComponent;
  let fixture: ComponentFixture<TeamsTsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeamsTsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TeamsTsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
