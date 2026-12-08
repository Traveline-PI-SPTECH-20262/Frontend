
import { Component, OnInit, ChangeDetectorRef, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Header } from '../../header/header';
import { PainelService } from '../../../services/painelservice/painel.service';
import { PerfilService } from '../../../services/perfilservice/perfil.service';
import { AuthService } from '../../../services/userservices/auth.service';
import { Modal } from '../../modal/modal';


import {
  ModalEditarPerfil,
  FormularioPerfil
} from '../../modal/modal-perfil/modal-perfil';

import {
  ModalEditarCargo,
  FormularioCargo
} from '../../modal/modal-cargo/modal-cargo';
import { ModalCriarCargo } from '../../modal/modal-criar-cargo/modal-criar-cargo';
import { ModalErro } from '../../modal/modal-erro/modal-erro';


@Component({
  selector: 'app-painel',
  imports: [Header, ModalEditarPerfil, ModalEditarCargo, ModalCriarCargo, ModalErro, Modal, FormsModule],
  templateUrl: './painel.html',
  styleUrl: './painel.css',
})
export class Painel implements OnInit {

  funcionarios: any[] = [];

  funcionarioSelecionado: any = {};

  // Filtros
  busca = '';
  cargoFiltro = '';

  normalizar(texto: string): string {
    return (texto || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  get funcionariosFiltrados(): any[] {
    const termo = this.normalizar(this.busca.trim());

    return this.funcionarios.filter((f) => {
      const nomeOk = !termo || this.normalizar(f.nome).includes(termo);
      const cargoOk = !this.cargoFiltro || f.cargo === this.cargoFiltro;

      return nomeOk && cargoOk;
    });
  }

  limparFiltros() {
    this.busca = '';
    this.cargoFiltro = '';
  }

  abrirGerenciarCargos() {
    if (!this.gerenciarCargosAberto) {
      this.gerenciarCargosAberto = true;
    } else {
      this.gerenciarCargosAberto = false;
    }
  }

  abrirCriarCargo() {
    this.formularioCargo = {
      idCargo: 0,
      cargo: '',
      criado_em: '',
      telas: []
    };

    this.criandoCargo = true;

    

  }


  editando = false;
  visualizando = false;
  excluindo = false;

  criando = false;
  salvando = false;
  deletandoFunc = false;
  deletandoCargo = false;
  mensagemDelecao = '';
  mensagemEdicao = '';
  mensagemCriacao = '';
  mensagemSucesso = '';
  modalSucessoAberto = false;
  tipoVisualizacao = '';
  idUsuario = 0;
  
  criandoCargo = false;
  editandoCargo = signal(false);
  gerenciarCargosAberto = false;
  cargoSelecionado: any = {};
  cargos: any[] = [{ idCargo: 0, cargo: '', criado_em: '', telas: [] }];
  excluindoCargo = false;

  idAgencia = 0;

  formulario: FormularioPerfil = {
    nome: '',
    cargo: '',
    email: ''
  };

  formularioCargo: FormularioCargo = {
    idCargo: 0,
    cargo: '',
    criado_em: '',
    telas: []
  };

  constructor(
    private painelService: PainelService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
    private perfilService: PerfilService
  ) {
    this.idUsuario = this.authService.getToken()?.id || 0;

  }

  formatarData(data: string): string {
    const dataObj = new Date(data);
    const dia = data.substring(8, 10);
    const mes = data.substring(5, 7);
    const ano = data.substring(0, 4);
    const horas = data.substring(11, 13);
    const minutos = data.substring(14, 16);
    return `${dia}/${mes}/${ano} às ${horas}:${minutos}`;
  }

  ngOnInit(): void {
    const idCargo = JSON.parse(localStorage.getItem('token') || '{}').usuario?.idCargo?.toString();

    if (!idCargo) {
      window.location.href = '/main/dashboard';
      return;
    }

    this.perfilService.getPermissoes(idCargo).subscribe({
      next: (permissoes) => {
        const telas = permissoes?.[0]?.telas;
        if (!telas?.split(', ').includes('Painel de Controle')) {
          window.location.href = '/main/dashboard';
          return;
        }

        this.carregarfuncionairos();
        this.carregarCargos();
      },
      error: () => {
        window.location.href = '/main/dashboard';
      }
    });
  }

  carregarfuncionairos(): void {
    const dadosSalvos = localStorage.getItem('token');
    this.idAgencia = 0;

    if (dadosSalvos) {
      try {
        const objetoSessao = JSON.parse(dadosSalvos);

        this.idAgencia = objetoSessao.usuario
          ? objetoSessao.usuario.idAgencia
          : objetoSessao.idAgencia;

      } catch (erro) {
        console.error(erro);
      }
    }

    if (!this.idAgencia) {
      console.error('ID da agência não encontrado');
      return;
    }

    this.painelService.getfunc(this.idAgencia).subscribe({
      next: (dados: any) => {
        this.funcionarios = dados[0];
        this.cdr.detectChanges();
      },
      error: (erro) => {
        console.error('Erro ao carregar funcionários:', erro);
      }
    });

  }

  carregarCargos() {
    this.painelService.buscarCargos(this.idAgencia).subscribe({
      next: (dados: any) => {
        this.cargos = dados;
        console.log('Cargos carregados:', this.cargos);
        this.cdr.detectChanges();
      },
      error: (erro) => {
        console.error('Erro ao carregar cargos:', erro);
      }
    });
  }


  abrirEdicao(item: any, tipo: string) {
    if (tipo === 'funcionario') {
      this.funcionarioSelecionado = item;

      this.formulario = {
        nome: item.nome,
        cargo: item.cargo,
        email: item.email,

      };
      this.editando = true;
    } else if (tipo === 'cargo') {
      this.cargoSelecionado = item;

      this.formularioCargo = {
        idCargo: item.idCargo,
        cargo: item.cargo,
        criado_em: item.criado_em,
        telas: [...item.telas]
      };
      this.editandoCargo.set(true);

    }

    this.mensagemEdicao = '';
  }

  abrirDeletar(item: any) {
    this.funcionarioSelecionado = item;

    this.formulario = {
      nome: item.nome,
      cargo: item.cargo,
      email: item.email,
    };

    this.mensagemDelecao = '';
    this.deletandoFunc = true;
  }

  salvarEdicao(dados: FormularioPerfil) {
    const idFuncionario = this.funcionarioSelecionado?.idusuario;
    if (!idFuncionario || this.salvando) return;

    this.salvando = true;
    this.mensagemEdicao = '';

    this.painelService.atualizarFuncionario(idFuncionario, dados).subscribe({
      next: (resposta) => {
        this.salvando = false;
        this.editando = false;
        this.mensagemEdicao = '';
        this.mensagemSucesso = resposta.message;
        this.modalSucessoAberto = true;

        this.funcionarios = this.funcionarios.map((funcionario) =>
          funcionario.idusuario === idFuncionario
            ? { ...funcionario, ...dados }
            : funcionario
        );
        this.funcionarioSelecionado = { ...this.funcionarioSelecionado, ...dados };

        this.cdr.detectChanges();
      },
      error: (erro) => {
        this.salvando = false;
        this.mensagemEdicao = erro.error?.message || 'Não foi possível atualizar o funcionário.';
        this.cdr.detectChanges();
      }
    });
  }

  salvarCriacao(dados: FormularioCargo) {
    if (this.salvando) return;

    this.salvando = true;
    this.mensagemCriacao = '';

    this.painelService.criarCargo(this.idAgencia, {
      cargo: dados.cargo,
      telas: dados.telas
    }).subscribe({
      next: (resposta) => {
        this.salvando = false;
        this.mensagemSucesso = resposta.message;
        this.modalSucessoAberto = true;
        this.criandoCargo = false;

        console.log('aqqqq')

        this.carregarCargos();
        this.cdr.detectChanges();
      },
      error: (erro) => {
        this.salvando = false;
        this.mensagemCriacao = erro.error?.message || 'Não foi possível criar o cargo.';
        this.cdr.detectChanges();
      }
    });
  }

  salvarEdicaoCargo(dados: FormularioCargo) {
    if (this.salvando) return;

    this.salvando = true;
    this.mensagemEdicao = '';

    this.painelService.atualizarCargo(dados.idCargo, {
      cargo: dados.cargo,
      telas: dados.telas
    }).subscribe({
      next: (resposta) => {
        this.salvando = false;
        this.mensagemEdicao = '';
        this.mensagemSucesso = resposta.message;
        this.modalSucessoAberto = true;
        this.editandoCargo.set(false);
        this.formularioCargo = { ...dados, telas: [...dados.telas] };
        this.cargoSelecionado = { ...this.cargoSelecionado, ...this.formularioCargo };
        this.cargos = this.cargos.map((cargo) =>
          cargo.idCargo === dados.idCargo ? { ...cargo, ...this.formularioCargo } : cargo
        );

        this.cdr.detectChanges();
        this.perfilService.notificarAtualizacaoNaNavbar();
      },
      error: (erro) => {
        this.salvando = false;
        this.mensagemEdicao = erro.error?.message || 'Não foi possível atualizar o cargo.';
        this.cdr.detectChanges();
      }
    });
  }

  fecharModalSucesso() {
    this.modalSucessoAberto = false;
    this.mensagemSucesso = '';
  }

  cancelarEdicao() {
    this.editando = false;
    this.editandoCargo.set(false);
  }

  cancelarCriacao() {
    if (this.salvando) return;

    this.criandoCargo = false;
    this.mensagemCriacao = '';
  }

  abrirVisualizacao(item: any, tipo: string) {
    this.tipoVisualizacao = tipo;

    if (tipo === 'funcionario') {
      this.funcionarioSelecionado = item;
    } else if (tipo === 'cargo') {
      this.cargoSelecionado = item;
    }
    this.visualizando = true;
  }

  fecharVisualizacao() {
    this.visualizando = false;
  }

  abrirExclusao(funcionario: any) {
    this.funcionarioSelecionado = funcionario;
    this.excluindo = true;
  }

  abrirExclusaoCargo(cargo: any) {
    this.cargoSelecionado = cargo;
    this.excluindoCargo = true;
  }



  confirmarExclusao() {
    const idFuncionario = this.funcionarioSelecionado.idusuario;

    this.painelService.excluirFuncionario(idFuncionario).subscribe({
      next: (resposta) => {
        this.mensagemDelecao = '';
        this.mensagemSucesso = resposta.message;
        this.modalSucessoAberto = true;
        this.excluindo = false;
        this.funcionarios = this.funcionarios.filter(
          funcionario => funcionario.idusuario !== idFuncionario
        );
        this.funcionarioSelecionado = {};
        this.cdr.detectChanges();
      },
      error: (erro) => {
        this.salvando = false;
        this.mensagemEdicao = erro.error?.message || 'Não foi possível atualizar o cargo.';
        this.cdr.detectChanges();
      }
    });
  }

  confirmarExclusaoCargo() {
    console.log('Excluir cargo:', this.cargoSelecionado.idCargo);

    this.painelService.excluirCargo(this.cargoSelecionado.idCargo).subscribe({
      next: (resposta) => {
        this.mensagemDelecao = '';
        this.mensagemSucesso = resposta.message;
        this.modalSucessoAberto = true;
        this.excluindoCargo = false;
        this.cargos = this.cargos.filter(cargo => cargo.idCargo !== this.cargoSelecionado.idCargo);
        this.cdr.detectChanges();
      },
      error: (erro) => {
        this.salvando = false;
        this.mensagemEdicao = erro.error?.message || 'Não foi possível excluir o cargo.';
        this.cdr.detectChanges();
      }
    });
    
  }




  cancelarExclusao() {
    this.excluindo = false;
    this.excluindoCargo = false;
  }

  alternarTela(tela: string, habilitada: boolean): void {
      const telas = new Set(this.formularioCargo.telas ?? []);

      if (habilitada) {
        telas.add(tela);
      } else {
        telas.delete(tela);
      }

      this.formularioCargo = { ...this.formularioCargo, telas: [...telas] };
    }
}
