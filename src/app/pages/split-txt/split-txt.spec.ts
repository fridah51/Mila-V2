import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SplitTxt } from './split-txt';

describe('SplitTxt', () => {
  let component: SplitTxt;
  let fixture: ComponentFixture<SplitTxt>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SplitTxt],
    }).compileComponents();

    fixture = TestBed.createComponent(SplitTxt);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
