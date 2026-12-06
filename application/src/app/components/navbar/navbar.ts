import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../../services/userservices/auth.service';
import { UsuarioModel } from '../../models/usuario.model';
import { PerfilService } from '../../services/perfilservice/perfil.service';
import { ChangeDetectorRef } from '@angular/core';

enum Pagina {
  Dashboard = 'dashboard',
  Painel = 'painel'
}

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  constructor(private router: Router, private perfilService: PerfilService, private cdr: ChangeDetectorRef) {
    this.carregarPermissoes();

    this.perfilService.recarregarNavbar.subscribe(() => {
      this.carregarPermissoes();
    });
  }
  token: UsuarioModel | null = AuthService.prototype.getToken();
  tipoUsuario: string | null = this.token?.cargo || null;
  idCargo: string | null = localStorage.getItem('token')?.substring(119, 120) || null;
  listaPermissoes: string[] = [];

  Logout(): void {
    AuthService.prototype.logout();
    this.router.navigate(['/sign']);
  }

  carregarPermissoes() {
    if (!this.idCargo) {
      console.error('ID do cargo não definido.');
      return;
    }

    this.perfilService.getPermissoes(this.idCargo).subscribe({
      next: (permissoes) => {
        if (permissoes[0].telas === null) {
          console.warn('Nenhuma permissão encontrada para o cargo:', this.idCargo);
        }

        const telas = permissoes[0].telas;
        this.listaPermissoes = telas.split(', ');
        this.cdr.detectChanges();
        
        console.log('Permissões do usuáriAAAAAAAAAAo:', this.listaPermissoes);
      },
      error: (error) => {
        console.error('Erro ao carregar permissões:', error);
      }
    });
  }
}
