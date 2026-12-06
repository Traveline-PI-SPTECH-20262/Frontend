import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalCriarCargo } from './modal-criar-cargo';

describe('ModalCriarCargo', () => {
  let component: ModalCriarCargo;
  let fixture: ComponentFixture<ModalCriarCargo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalCriarCargo],
    }).compileComponents();

    fixture = TestBed.createComponent(ModalCriarCargo);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
