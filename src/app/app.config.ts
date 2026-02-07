import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { USER_SERVICE } from './services/user-service.token';
import { UserSignalService } from './services/user-signal.service';
// import { UserRxjsService } from './services/user-rxjs.service'; // Uncomment to switch

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    { provide: USER_SERVICE, useClass: UserSignalService }
  ]
};
