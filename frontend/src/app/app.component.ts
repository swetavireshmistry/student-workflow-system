import { Component, effect, inject, signal } from '@angular/core';
import { ApiService } from './api.service';
import { PersonaService } from './persona.service';
import { PersonaSwitcherComponent } from './persona-switcher.component';
import { CreateApplicationFormComponent } from './create-application-form.component';
import { ApplicationListComponent } from './application-list.component';
import { ApplicationDetailComponent } from './application-detail.component';
import type { ApplicationDTO } from './types';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    PersonaSwitcherComponent,
    CreateApplicationFormComponent,
    ApplicationListComponent,
    ApplicationDetailComponent,
  ],
  template: `
    <div class="min-h-screen">
      <header class="border-b bg-white">
        <div class="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between">
          <h1 class="text-xl font-semibold">Student Application Workflow</h1>
          <app-persona-switcher />
        </div>
      </header>

      @if (error()) {
        <div class="mx-auto max-w-7xl px-6 mt-4">
          <div class="rounded border border-red-300 bg-red-50 text-red-800 px-3 py-2 text-sm">
            {{ error() }}
          </div>
        </div>
      }

      <main class="mx-auto max-w-7xl px-6 py-6 grid grid-cols-12 gap-6">
        <section class="col-span-4 space-y-6">
          <app-create-application-form (created)="refresh()" />
          <app-application-list
            [apps]="apps()"
            [selectedId]="selectedId()"
            (select)="selectedId.set($event)"
            (refresh)="refresh()"
          />
        </section>
        <section class="col-span-8">
          @if (selectedId(); as id) {
            <app-application-detail [applicationId]="id" (changed)="refresh()" />
          } @else {
            <div class="rounded border bg-white p-8 text-center text-slate-500">
              Select an application to view details
            </div>
          }
        </section>
      </main>
    </div>
  `,
})
export class AppComponent {
  private readonly api = inject(ApiService);
  private readonly persona = inject(PersonaService);

  readonly apps = signal<ApplicationDTO[]>([]);
  readonly selectedId = signal<string | null>(null);
  readonly error = signal<string | null>(null);

  constructor() {
    effect(
      () => {
        this.persona.current();
        void this.refresh();
      },
      { allowSignalWrites: true },
    );
  }

  async refresh(): Promise<void> {
    try {
      this.error.set(null);
      const list = await this.api.listApplications();
      this.apps.set(list);
    } catch (e) {
      this.error.set(extractMessage(e));
    }
  }
}

function extractMessage(e: unknown): string {
  if (e && typeof e === 'object' && 'error' in e) {
    const errObj = (e as { error?: { error?: { message?: string } } }).error?.error;
    if (errObj?.message) return errObj.message;
  }
  return e instanceof Error ? e.message : 'Request failed';
}
