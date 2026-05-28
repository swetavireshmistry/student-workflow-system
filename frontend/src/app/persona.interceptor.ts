import { inject } from '@angular/core';
import type { HttpInterceptorFn } from '@angular/common/http';
import { PersonaService } from './persona.service';

export const personaInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith('/api')) return next(req);
  const persona = inject(PersonaService).current();
  const headers: Record<string, string> = {
    'x-user-id': persona.id,
    'x-user-role': persona.role,
  };
  if (persona.name) headers['x-user-name'] = persona.name;
  return next(req.clone({ setHeaders: headers }));
};
