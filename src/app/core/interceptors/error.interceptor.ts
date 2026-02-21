import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject, Injector } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../services/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
    const toastr = inject(ToastrService);
    const injector = inject(Injector);

    return next(req).pipe(
        catchError((err: HttpErrorResponse) => {
            const auth = injector.get(AuthService);

            if (err.status === 401) {
                auth.logout();
                toastr.error('Session expirée, reconnectez-vous');
            } else if (err.status === 403) {
                toastr.error('Accès refusé');
            } else {
                toastr.error(err.error?.message || 'Erreur serveur');
            }
            return throwError(() => err);
        })
    );
};
