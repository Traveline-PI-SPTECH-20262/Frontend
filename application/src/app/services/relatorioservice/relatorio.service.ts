import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import API_URL from '../../config';

export interface Relatorio {
  idrelatorio: number;
  titulo: string;
  mensagem: string;
  descricao: string;
  dataCriacao: string;
  usuario_idusuario: number;
}

@Injectable({ providedIn: 'root' })
export class RelatorioService {
  private endpoint = `${API_URL}:3000/relatorio`;

  constructor(private http: HttpClient) {}

  gerarRelatorio(idUsuario: number, idAgencia: number): Observable<any> {
    return this.http.post(`${this.endpoint}/gerar`, { idUsuario, idAgencia });
  }

  getRelatorios(idUsuario: number): Observable<Relatorio[]> {
    return this.http.get<Relatorio[]>(`${this.endpoint}/${idUsuario}`);
  }
}
