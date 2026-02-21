import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Prevents logged-in users from accessing auth pages (login, register).
 * Redirects them directly to their role-based dashboard.
 */
export const guestGuard: CanActivateFn = () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    if (auth.isLoggedIn()) {
        const role = auth.getRole();
        if (role) {
            router.navigate([`/${role}`]);
            return false;
        } else {
            // Logged in but no role? Something is wrong, clear session
            auth.logout();
            return true;
        }
    }
    return true;
};
