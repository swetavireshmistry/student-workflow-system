import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, map } from 'rxjs';
import type { ApplicationDTO, AvailableAction, AvailableTransition } from './types';

interface Envelope<T> {
  data: T;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = '/api';

  listApplications(): Promise<ApplicationDTO[]> {
    return firstValueFrom(
      this.http
        .get<Envelope<ApplicationDTO[]>>(`${this.base}/applications`)
        .pipe(map((r) => r.data)),
    );
  }

  getApplication(id: string): Promise<ApplicationDTO> {
    return firstValueFrom(
      this.http
        .get<Envelope<ApplicationDTO>>(`${this.base}/applications/${id}`)
        .pipe(map((r) => r.data)),
    );
  }

  createApplication(body: unknown): Promise<ApplicationDTO> {
    return firstValueFrom(
      this.http
        .post<Envelope<ApplicationDTO>>(`${this.base}/applications`, body)
        .pipe(map((r) => r.data)),
    );
  }

  transition(id: string, body: unknown): Promise<ApplicationDTO> {
    return firstValueFrom(
      this.http
        .post<Envelope<ApplicationDTO>>(`${this.base}/applications/${id}/transition`, body)
        .pipe(map((r) => r.data)),
    );
  }

  applyAction(id: string, body: unknown): Promise<ApplicationDTO> {
    return firstValueFrom(
      this.http
        .post<Envelope<ApplicationDTO>>(`${this.base}/applications/${id}/actions`, body)
        .pipe(map((r) => r.data)),
    );
  }

  addNote(id: string, body: unknown): Promise<ApplicationDTO> {
    return firstValueFrom(
      this.http
        .post<Envelope<ApplicationDTO>>(`${this.base}/applications/${id}/notes`, body)
        .pipe(map((r) => r.data)),
    );
  }

  uploadDocument(id: string, body: unknown): Promise<ApplicationDTO> {
    return firstValueFrom(
      this.http
        .post<Envelope<ApplicationDTO>>(`${this.base}/applications/${id}/documents`, body)
        .pipe(map((r) => r.data)),
    );
  }

  available(id: string): Promise<{ transitions: AvailableTransition[]; actions: AvailableAction[] }> {
    return firstValueFrom(
      this.http
        .get<Envelope<{ transitions: AvailableTransition[]; actions: AvailableAction[] }>>(
          `${this.base}/applications/${id}/available-actions`,
        )
        .pipe(map((r) => r.data)),
    );
  }

  assess(id: string): Promise<ApplicationDTO> {
    return firstValueFrom(
      this.http
        .post<Envelope<ApplicationDTO>>(`${this.base}/applications/${id}/assess`, {})
        .pipe(map((r) => r.data)),
    );
  }
}
