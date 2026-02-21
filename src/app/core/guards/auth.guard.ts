import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
    const auth = inject(AuthService);
    const router = inject(Router);

    console.log('AuthGuard checking... IsLoggedIn:', auth.isLoggedIn());

    if (!auth.isLoggedIn()) {
        console.log('AuthGuard: Not logged in, redirecting to login');
        router.navigate(['/auth/login']);
        return false;
    }
    return true;
};
