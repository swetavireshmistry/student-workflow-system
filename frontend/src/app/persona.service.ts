import { Injectable, signal } from '@angular/core';
import type { Persona } from './types';

export const PERSONAS: Persona[] = [
  { id: 'agent-1', role: 'AGENT', name: 'Alice Agent' },
  { id: 'qa-1', role: 'QA_OFFICER', name: 'Quinn QA' },
  { id: 'adm-1', role: 'ADMISSION_OFFICER', name: 'Oscar Officer' },
  { id: 'cou-1', role: 'COUNSELLOR', name: 'Carla Counsellor' },
];

@Injectable({ providedIn: 'root' })
export class PersonaService {
  readonly current = signal<Persona>(PERSONAS[0]);

  set(id: string): void {
    const found = PERSONAS.find((p) => p.id === id);
    if (found) this.current.set(found);
  }
}
