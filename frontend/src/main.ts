import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { AppComponent } from './app/app.component';
import { personaInterceptor } from './app/persona.interceptor';

bootstrapApplication(AppComponent, {
  providers: [provideHttpClient(withInterceptors([personaInterceptor]))],
}).catch((err) => console.error(err));
