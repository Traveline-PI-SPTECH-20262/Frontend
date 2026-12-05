import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import API_URL from '../../config';

@Injectable({
  providedIn: 'root'
})
export class RegisterService {
  private endpoint: string = `${API_URL}:3000/user/register`;

  constructor(private http: HttpClient) {}

  getCargos(): Observable<{ idCargo: number, cargo: string }[]> {
    return this.http.get<{ idCargo: number, cargo: string }[]>(`${API_URL}:3000/user/cargos`);
  }

  registerUser(userData: any): Observable<any> {
    const headers = { 'Content-Type': 'application/json' };
    return this.http.post(this.endpoint, userData, { headers });
  }

  procurarAgencia(agenciaData: any): Observable<any> {
    const headers = { 'Content-Type': 'application/json' };
    return this.http.post(`${API_URL}:3000/user/procurar-agencia`, agenciaData, { headers });
  }
}