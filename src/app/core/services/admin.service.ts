import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AdminService {
    constructor() { }

    getDashboard(): Observable<any> {
        return of({
            users: 1540,
            jobs: 124,
            applications: 890,
            matches: 3420,
            recentActivity: [
                { action: 'Nouvel Utilisateur', details: 'Ali Mansour (Diplômé)', time: '5 min', color: 'primary', icon: 'bi bi-person-plus' },
                { action: 'Offre Approuvée', details: 'Développeur Java - TechCo', time: '1 h', color: 'success', icon: 'bi bi-check-circle' },
                { action: 'Analyse IA Terminée', details: 'Matching effectué pour 45 offres', time: '2 h', color: 'warning', icon: 'bi bi-cpu' },
                { action: 'Alerte Système', details: 'Pic de trafic détecté (Sousse)', time: '5 h', color: 'info', icon: 'bi bi-activity' }
            ]
        }).pipe(delay(800));
    }

    getUsers(): Observable<any[]> {
        const users = [
            { id: 1, name: 'Ahmed Diplômé', email: 'ahmed@test.com', role: 'student', createdAt: '2024-01-15', status: 'active', gouvernorat: 'Tunis' },
            { id: 2, name: 'Sami Recruiter', email: 'sami@test.com', role: 'recruiter', createdAt: '2024-01-20', status: 'active', gouvernorat: 'Sfax' },
            { id: 3, name: 'Imen Admin', email: 'admin@jobmatch.tn', role: 'admin', createdAt: '2023-12-05', status: 'active', gouvernorat: 'Ariana' },
            { id: 4, name: 'Faten HR', email: 'faten@globsoft.com', role: 'recruiter', createdAt: '2024-02-10', status: 'active', gouvernorat: 'Bizerte' },
            { id: 5, name: 'Yassine Dev', email: 'yassine@gmail.com', role: 'student', createdAt: '2024-02-12', status: 'suspended', gouvernorat: 'Sousse' }
        ];
        return of(users).pipe(delay(500));
    }

    banUser(userId: number): Observable<any> {
        return of({ status: 'success' }).pipe(delay(300));
    }

    getPendingJobs(): Observable<any[]> {
        const jobs = [
            { id: 10, title: 'Expert Python / Django', company: 'StartUp X', createdAt: new Date().toISOString(), status: 'pending', gouvernorat: 'Tunis', skills: ['Python', 'Django', 'PostgreSQL'], description: 'Nous recherchons un expert backend pour notre plateforme de streaming.' },
            { id: 11, title: 'DevOps Engineer', company: 'CloudWorks', createdAt: new Date().toISOString(), status: 'pending', gouvernorat: 'Sfax', skills: ['Docker', 'Kubernetes', 'AWS'], description: 'Migration cloud et mise en place CI/CD.' },
            { id: 12, title: 'Mobile Developer (Flutter)', company: 'AppNation', createdAt: new Date().toISOString(), status: 'pending', gouvernorat: 'Sousse', skills: ['Flutter', 'Dart', 'Firebase'], description: 'Développement d une application mobile cross-platform.' }
        ];
        return of(jobs).pipe(delay(500));
    }

    approveJob(jobId: number): Observable<any> {
        return of({ status: 'approved' }).pipe(delay(300));
    }

    rejectJob(jobId: number): Observable<any> {
        return of({ status: 'rejected' }).pipe(delay(300));
    }
}
