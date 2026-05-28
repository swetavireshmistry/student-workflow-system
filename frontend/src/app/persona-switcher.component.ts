import { Component, inject } from '@angular/core';
import { PersonaService, PERSONAS } from './persona.service';
import type { Role } from './types';

@Component({
  selector: 'app-persona-switcher',
  standalone: true,
  template: `
    <div class="flex items-center gap-2">
      <span class="text-sm text-slate-500">Acting as:</span>
      <select
        [value]="persona.current().id"
        (change)="onChange($event)"
        class="rounded border px-3 py-1.5 text-sm bg-white"
      >
        @for (p of personas; track p.id) {
          <option [value]="p.id">{{ p.name }} ({{ p.role }})</option>
        }
      </select>
      <span class="px-2 py-1 rounded text-xs font-medium" [class]="roleColor(persona.current().role)">
        {{ persona.current().role }}
      </span>
    </div>
  `,
})
export class PersonaSwitcherComponent {
  readonly persona = inject(PersonaService);
  readonly personas = PERSONAS;

  onChange(e: Event): void {
    const id = (e.target as HTMLSelectElement).value;
    this.persona.set(id);
  }

  roleColor(role: Role): string {
    switch (role) {
      case 'AGENT':
        return 'bg-blue-100 text-blue-800';
      case 'QA_OFFICER':
        return 'bg-purple-100 text-purple-800';
      case 'ADMISSION_OFFICER':
        return 'bg-emerald-100 text-emerald-800';
      case 'COUNSELLOR':
        return 'bg-amber-100 text-amber-800';
    }
  }
}
