import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Header } from '../../header/header';
import { AuthService } from '../../../services/userservices/auth.service';
import { Relatorio, RelatorioService } from '../../../services/relatorioservice/relatorio.service';

@Component({
  selector: 'app-relatorios',
  imports: [Header, FormsModule],
  templateUrl: './relatorios.html',
  styleUrl: './relatorios.css',
})
export class Relatorios implements OnInit {
  ordenacaoData = 'mais-recente';
  listarelatorios: Relatorio[] = [];
  carregando = false;
  erro = '';

  constructor(
    private authService: AuthService,
    private relatorioService: RelatorioService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.carregarRelatorios();
  }

  private obterIdsDaSessao(): { idUsuario: number; idAgencia: number } {
    const usuario = this.authService.getToken();
    return {
      idUsuario: usuario?.id || 0,
      idAgencia: usuario?.idAgencia || 0
    };
  }

  atualizarRelatorios(): void {
    const { idUsuario, idAgencia } = this.obterIdsDaSessao();

    if (!idUsuario || !idAgencia) {
      this.erro = 'Não foi possível identificar o usuário ou a agência.';
      this.cdr.detectChanges();
      return;
    }

    this.carregando = true;
    this.erro = '';
    this.cdr.detectChanges();

    this.relatorioService.gerarRelatorio(idUsuario, idAgencia).subscribe({
      next: () => this.buscarRelatoriosMaisRecentes(idUsuario),
      error: (erro) => {
        console.error('Erro ao gerar relatórios:', erro);
        this.erro = 'Não foi possível gerar novos relatórios.';
        this.carregando = false;
        this.cdr.detectChanges();
        this.buscarRelatoriosMaisRecentes(idUsuario);
      }
    });
  }

  private carregarRelatorios(): void {
    const { idUsuario } = this.obterIdsDaSessao();
    if (!idUsuario) {
      this.erro = 'Faça login novamente para visualizar os relatórios.';
      this.cdr.detectChanges();
      return;
    }

    this.atualizarRelatorios();
  }

  private buscarRelatoriosMaisRecentes(idUsuario: number): void {
    this.relatorioService.getRelatorios(idUsuario).subscribe({
      next: (relatorios) => {
        this.listarelatorios = Array.isArray(relatorios) ? [...relatorios] : [];
        this.carregando = false;
        this.cdr.detectChanges();
      },
      error: (erro) => {
        console.error('Erro ao buscar relatórios:', erro);
        this.erro = 'Não foi possível carregar os relatórios.';
        this.carregando = false;
        this.cdr.detectChanges();
      }
    });
  }

  get relatoriosFiltrados(): Relatorio[] {
    return [...this.listarelatorios].sort((a, b) => {
      const dataA = new Date(a.dataCriacao).getTime();
      const dataB = new Date(b.dataCriacao).getTime();
      const diferenca = dataA - dataB;

      if (this.ordenacaoData === 'mais-antigo') {
        return diferenca || a.idrelatorio - b.idrelatorio;
      }

      return -diferenca || b.idrelatorio - a.idrelatorio;
    });
  }

  formatarData(valor: string): string {
    if (!valor) return '';
    const data = new Date(valor);
    if (Number.isNaN(data.getTime())) return valor;

    return data.toLocaleDateString('pt-BR');
  }
}