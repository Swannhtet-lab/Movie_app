import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MoveSearch } from './move-search';

describe('MoveSearch', () => {
  let component: MoveSearch;
  let fixture: ComponentFixture<MoveSearch>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MoveSearch]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MoveSearch);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
