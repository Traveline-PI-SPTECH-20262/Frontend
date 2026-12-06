
import {
  Component,
  EventEmitter,
  Input,
  Output
} from '@angular/core';


import { FormsModule } from '@angular/forms';
import { Modal } from '../modal';

export interface FormularioCargo {
  idCargo: number;
  cargo: string;
  criado_em: string;
  telas: string[];
}


@Component({
  selector: 'app-modal-criar-cargo',
  imports: [FormsModule, Modal],
  templateUrl: './modal-criar-cargo.html',
  styleUrl: './modal-criar-cargo.css',
})
export class ModalCriarCargo {

  @Input() aberto = false;
  @Input() salvando = false;
  @Input() mensagemCriacao = '';

  @Input() formulario: FormularioCargo = {
    idCargo: 0,
    cargo: '',
    criado_em: '',
    telas: [],
  };

  @Output() cancelar = new EventEmitter<void>();
  @Output() salvar = new EventEmitter<FormularioCargo>();

  cancelarCriacao(): void {
    this.cancelar.emit();
  }

  salvarCriacao(): void {
    if (this.salvando) {
      return;
    }

    this.salvar.emit({ ...this.formulario });
  }
  
  alternarTela(tela: string, habilitada: boolean): void {
    const telas = new Set(this.formulario.telas ?? []);
    if (habilitada) {
      telas.add(tela);
    } else {
      telas.delete(tela);
    }
    this.formulario.telas = Array.from(telas);
  }

}
