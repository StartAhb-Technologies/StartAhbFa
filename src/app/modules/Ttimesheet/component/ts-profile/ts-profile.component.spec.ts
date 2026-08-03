import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TsProfileComponent } from './ts-profile.component';

describe('TsProfileComponent', () => {
  let component: TsProfileComponent;
  let fixture: ComponentFixture<TsProfileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TsProfileComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(TsProfileComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
