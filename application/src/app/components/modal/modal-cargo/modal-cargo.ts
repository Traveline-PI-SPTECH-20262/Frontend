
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
  selector: 'app-modal-editar-cargo',
  standalone: true,
  imports: [FormsModule, Modal],
  templateUrl: './modal-cargo.html',
  styleUrl: './modal-cargo.css',
})
export class ModalEditarCargo {



    @Input() aberto = false;
    @Input() salvando = false;
    @Input() mensagemEdicao = '';
  
  @Input() formulario: FormularioCargo = {
    idCargo: 0,
    cargo: '',
    criado_em: '',
    telas: [],
  };
  
    @Output() cancelar = new EventEmitter<void>();
    @Output() salvar = new EventEmitter<FormularioCargo>();
  
    cancelarEdicao(): void {
      this.cancelar.emit();
    }
  
    salvarEdicao(): void {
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

      this.formulario = { ...this.formulario, telas: [...telas] };
    }
}
