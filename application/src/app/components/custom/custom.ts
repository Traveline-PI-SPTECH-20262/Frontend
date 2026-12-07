import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { ConfiguracoesService, Tema, KpiVisibilidade } from '../../services/services/configuracoes';
import { PerfilService } from '../../services/perfilservice/perfil.service';
import { AuthService } from '../../services/userservices/auth.service';

@Component({
  selector: 'app-custom',
  standalone: true,
  imports: [],
  templateUrl: './custom.html',
  styleUrl: './custom.css'
})
export class CustomComponent implements OnChanges {
  @Input() aberto: boolean = false;
  @Output() fechar = new EventEmitter<void>();

  temaSelecionado: Tema = 'claro';
  salvando = false;
  carregando = false;
  preferenciasCarregadas = false;
  erroNotificacao = '';
  kpisSelecionados: KpiVisibilidade = {
    evolucaoDemanda: true, mercadosDestaque: true, participacaoMercados: true,
    sazonalidadeTuristica: true, preferenciaTransporte: true, distribuicaoGeografica: true
  };

  notificacoesAtivas: boolean = true;  
  frequenciaNotificacao: string = 'diaria';

  constructor(
    public configuracoes: ConfiguracoesService,
    private authService: AuthService,
    private perfilService: PerfilService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnChanges(changes: SimpleChanges) {
    if (changes['aberto'] && this.aberto) this.carregarRascunho();
  }

  carregarRascunho() {
    const usuario = this.authService.getToken();
    this.erroNotificacao = '';
    if (!usuario?.id) {
      this.erroNotificacao = 'Usuário não identificado.';
      return;
    }
    this.preferenciasCarregadas = false;
    this.carregando = true;
    this.perfilService.getPreferencias(usuario.id).subscribe({
      next: (dados) => {
        this.preferenciasCarregadas = true;
        this.temaSelecionado = 'escuro';
        if (dados.temaClaro) this.temaSelecionado = 'claro';
        this.kpisSelecionados = {
          evolucaoDemanda: Boolean(dados.evolucaoDemanda),
          mercadosDestaque: Boolean(dados.mercadosDestaque),
          participacaoMercados: Boolean(dados.participacaoMercados),
          sazonalidadeTuristica: Boolean(dados.sazonalidadeTuristica),
          preferenciaTransporte: Boolean(dados.preferenciaTransporte),
          distribuicaoGeografica: Boolean(dados.distribuicaoGeografica)
        };
        this.notificacoesAtivas = Boolean(dados.receberEmail);
        this.carregando = false;
        this.cdr.detectChanges();
      },
      error: (erro) => {
        console.error('Erro ao carregar preferências:', erro);
        this.erroNotificacao = 'Não foi possível carregar as configurações.';
        this.carregando = false;
        this.cdr.detectChanges();
      }
    });

this.temaSelecionado = this.configuracoes.tema;

this.kpisSelecionados = {
    ...this.configuracoes.kpis
};

const dados = localStorage.getItem('preferencias');

if (dados) {
    const resposta = JSON.parse(dados);
    const preferencias = resposta.preferencias;

    if (preferencias) {
        this.notificacoesAtivas =
            Boolean(preferencias.notificacoesAtivas);

        this.frequenciaNotificacao =
            preferencias.frequencia || 'diaria';
    }
}
  }

  selecionarTema(tema: Tema) { this.temaSelecionado = tema; }
  alterarKpi(chave: keyof KpiVisibilidade, event: Event) {
    this.kpisSelecionados[chave] = (event.target as HTMLInputElement).checked;
  }

  salvar() {
    const usuario = this.authService.getToken();
    if (!usuario?.id) {
      this.erroNotificacao = 'Usuário não identificado.';
      return;
    }
    if (this.carregando || this.salvando || !this.preferenciasCarregadas) return;
    this.salvando = true;
    this.erroNotificacao = '';
    this.perfilService.salvarPreferencias(
      usuario.id, this.temaSelecionado === 'claro', this.kpisSelecionados
    ).subscribe({
      next: () => {
        this.configuracoes.salvarPreferencias(this.temaSelecionado, this.kpisSelecionados);
        this.authService.salvarPreferencias(JSON.stringify({
          preferencias: {
            temaClaro: this.temaSelecionado === 'claro',
            ...this.kpisSelecionados
          }
        }));
        this.salvando = false;
        this.fechar.emit();
        this.cdr.detectChanges();
      },
      error: (erro) => {
        console.error('Erro ao salvar preferências:', erro);
        this.erroNotificacao = 'Não foi possível salvar as configurações.';
        this.salvando = false;
        this.cdr.detectChanges();
      }
    });

    this.perfilService.salvarNotificacoes(
    usuario.id,
    this.notificacoesAtivas
).subscribe({
    next: () => {
        this.configuracoes.salvarPreferencias(
            this.temaSelecionado,
            this.kpisSelecionados
        );

        localStorage.setItem(
            'preferencias',
            JSON.stringify({
                preferencias: {
                    notificacoesAtivas: this.notificacoesAtivas,
                    frequencia: this.frequenciaNotificacao
                }
            })
        );

        this.salvando = false;

        this.fechar.emit();
    },

    error: (erro) => {
        console.error('Erro ao salvar notificações:', erro);

        this.erroNotificacao =
            'Não foi possível salvar as configurações.';

        this.salvando = false;
    }
});
  }

  alterarNotificacoes(event: Event) {
    const checkbox = event.target as HTMLInputElement;
    this.notificacoesAtivas = checkbox.checked;

    
}

alterarFrequencia(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.frequenciaNotificacao = select.value;
}

  cancelar() { this.fechar.emit(); }
}


