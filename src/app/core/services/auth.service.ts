import { Injectable, PLATFORM_ID, Inject, inject, Injector } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, of, tap, delay } from 'rxjs';
import { User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private readonly router = inject(Router);
    private readonly platformId = inject(PLATFORM_ID);

    private isBrowser: boolean;
    private currentUserSubject: BehaviorSubject<User | null>;
    currentUser$: Observable<User | null>;

    constructor() {
        console.log('AuthService initializing in SMART-BYPASS MOCK MODE...');
        this.isBrowser = isPlatformBrowser(this.platformId);

        // Default to logged-out state so login page appears first
        this.currentUserSubject = new BehaviorSubject<User | null>(null);
        this.currentUser$ = this.currentUserSubject.asObservable();
    }

    login(emailOrAny: string, password?: string): Observable<any> {
        let user: User;
        const input = emailOrAny.toLowerCase();

        if (input.includes('admin')) {
            user = {
                id: 3,
                name: 'System Admin',
                email: 'admin@jobmatch.tn',
                role: 'admin',
                avatar: 'https://i.pravatar.cc/150?u=admin',
                token: 'mock-jwt-token-adm'
            };
        } else if (input.includes('recruiter') || input.includes('rh')) {
            user = {
                id: 2,
                name: 'Responsable RH',
                email: 'rh@techco.tn',
                role: 'recruiter',
                avatar: 'https://i.pravatar.cc/150?u=recruiter',
                token: 'mock-jwt-token-rec'
            };
        } else {
            // Default to student for anything else
            user = {
                id: 1,
                name: 'Diplômé Test',
                email: emailOrAny.includes('@') ? emailOrAny : `${emailOrAny}@test.com`,
                role: 'student',
                avatar: 'https://i.pravatar.cc/150?u=student',
                token: 'mock-jwt-token-std'
            };
        }

        return of({ user, token: user.token }).pipe(
            delay(500),
            tap(res => this.currentUserSubject.next(res.user))
        );
    }

    register(data: any): Observable<any> {
        return of({ message: 'Success' }).pipe(delay(500));
    }

    logout(): void {
        this.currentUserSubject.next(null);
        this.router.navigate(['/auth/login']);
    }

    getToken(): string | null {
        return 'mock-jwt-token';
    }

    isLoggedIn(): boolean {
        return this.currentUserSubject.value !== null;
    }

    getRole(): string {
        return this.currentUserSubject.value?.role || '';
    }
}
