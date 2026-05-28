import { Component, EventEmitter, Output, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiService } from './api.service';
import { PersonaService } from './persona.service';

@Component({
  selector: 'app-create-application-form',
  standalone: true,
  imports: [FormsModule],
  template: `
    <form (submit)="submit($event)" class="rounded border bg-white p-4 space-y-3">
      <h2 class="font-semibold">Create application</h2>
      @if (disabled()) {
        <p class="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1">
          Only AGENTs can create applications.
        </p>
      }
      <label class="block text-sm">
        <span class="text-slate-600">Student name</span>
        <input
          [(ngModel)]="studentName"
          name="studentName"
          [disabled]="disabled()"
          class="mt-1 block w-full rounded border px-2 py-1 disabled:bg-slate-100"
        />
      </label>
      <label class="block text-sm">
        <span class="text-slate-600">Student email</span>
        <input
          [(ngModel)]="studentEmail"
          name="studentEmail"
          type="email"
          [disabled]="disabled()"
          class="mt-1 block w-full rounded border px-2 py-1 disabled:bg-slate-100"
        />
      </label>
      <label class="block text-sm">
        <span class="text-slate-600">Course</span>
        <input
          [(ngModel)]="course"
          name="course"
          [disabled]="disabled()"
          class="mt-1 block w-full rounded border px-2 py-1 disabled:bg-slate-100"
        />
      </label>
      <label class="block text-sm">
        <span class="text-slate-600">University</span>
        <input
          [(ngModel)]="university"
          name="university"
          [disabled]="disabled()"
          class="mt-1 block w-full rounded border px-2 py-1 disabled:bg-slate-100"
        />
      </label>
      <label class="block text-sm">
        <span class="text-slate-600">IELTS</span>
        <input
          [(ngModel)]="ielts"
          name="ielts"
          type="number"
          [disabled]="disabled()"
          class="mt-1 block w-full rounded border px-2 py-1 disabled:bg-slate-100"
        />
      </label>
      @if (err) {
        <div class="text-xs text-red-700">{{ err }}</div>
      }
      <button
        type="submit"
        [disabled]="disabled() || busy || !studentName || !studentEmail"
        class="w-full rounded bg-slate-900 text-white py-1.5 text-sm disabled:opacity-50"
      >
        {{ busy ? 'Creating…' : 'Create' }}
      </button>
    </form>
  `,
})
export class CreateApplicationFormComponent {
  @Output() created = new EventEmitter<void>();

  private readonly api = inject(ApiService);
  private readonly personaService = inject(PersonaService);

  studentName = '';
  studentEmail = '';
  course = 'MSc Computer Science';
  university = 'University of Manchester';
  ielts = '7.0';
  busy = false;
  err: string | null = null;

  readonly disabled = computed(() => this.personaService.current().role !== 'AGENT');

  async submit(e: Event): Promise<void> {
    e.preventDefault();
    this.busy = true;
    this.err = null;
    try {
      await this.api.createApplication({
        studentName: this.studentName,
        studentEmail: this.studentEmail,
        ieltsScore: Number(this.ielts),
        course: {
          name: this.course,
          university: this.university,
          requirements: {
            minIelts: 6.5,
            requiredDocs: ['PASSPORT', 'TRANSCRIPT', 'IELTS'],
          },
        },
      });
      this.studentName = '';
      this.studentEmail = '';
      this.created.emit();
    } catch (e) {
      this.err = extractMessage(e);
    } finally {
      this.busy = false;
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
