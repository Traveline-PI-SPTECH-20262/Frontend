import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import API_URL from '../../config';
import { FormularioPerfil } from '../../components/modal/modal-perfil/modal-perfil';

@Injectable({
    providedIn: 'root',
    })
    export class PainelService {
    private endpoint: string = `${API_URL}:3000/painel`;

    constructor(private http: HttpClient) {}
    
    getfunc(idAgencia: Number): Observable<any> {
        return this.http.get(`${this.endpoint}/${idAgencia}`);
    }

    buscarCargos(idAgencia: Number): Observable<any> {
        return this.http.get(`${this.endpoint}/cargos/${idAgencia}`);
    }

    // dar uma olhada

    atualizarCargo(idCargo: number, dados: { cargo: string; telas: string[] }): Observable<{ message: string }> {
        return this.http.put<{ message: string }>(`${this.endpoint}/cargos/${idCargo}`, dados);
    }

    excluirFuncionario(idFuncionario: number): Observable<{ message: string }> {
        return this.http.delete<{ message: string }>(`${this.endpoint}/funcionarios/${idFuncionario}`);
    }

    excluirCargo(idCargo: number): Observable<{ message: string }> {
        return this.http.delete<{ message: string }>(`${this.endpoint}/cargos/${idCargo}`);
    }

    atualizarFuncionario(idFuncionario: number, dados: { nome: string; cargo: string; email: string }): Observable<{ message: string }> {
        return this.http.put<{ message: string }>(`${this.endpoint}/funcionarios/${idFuncionario}`, dados);
    }

    criarCargo(idAgencia: number, dados: { cargo: string; telas: string[] }): Observable<{ message: string }> {
        return this.http.post<{ message: string }>(`${this.endpoint}/cargos`, { ...dados, idAgencia });
    }

}
