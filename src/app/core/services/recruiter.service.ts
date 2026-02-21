import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { Job } from '../models/job.model';

@Injectable({ providedIn: 'root' })
export class RecruiterService {
    constructor() { }

    getDashboard(): Observable<any> {
        return of({
            jobsPosted: 12,
            totalCandidates: 458,
            avgMatchScore: 76,
            pendingReviews: 14,
            recentActivity: [
                { title: 'Nouvelle Candidature', subtitle: 'Ahmed Ben Ali pour "Dev Angular"', time: '10 min', color: 'primary', icon: 'bi bi-person-plus' },
                { title: 'Match IA Élevé', subtitle: '98% match trouvé pour "Data Scientist"', time: '2h', color: 'warning', icon: 'bi bi-lightning' },
                { title: 'Entretien Planifié', subtitle: 'Sarah pour demain à 14:00', time: '5h', color: 'success', icon: 'bi bi-calendar-event' },
                { title: 'Offre expirant bientôt', subtitle: 'Designer UI/UX (3 jours restants)', time: '1j', color: 'info', icon: 'bi bi-clock' }
            ]
        }).pipe(delay(800));
    }

    createJob(job: any): Observable<any> {
        return of({ message: 'Success' }).pipe(delay(500));
    }

    updateJob(id: number, job: any): Observable<any> {
        return of({ message: 'Success' }).pipe(delay(500));
    }

    deleteJob(id: number): Observable<any> {
        return of({ message: 'Success' }).pipe(delay(500));
    }

    getMyJobs(): Observable<Job[]> {
        const jobs: Job[] = [
            { id: 201, title: 'Développeur Angular Senior', company: 'Ma Société', gouvernorat: 'Tunis', type: 'CDI', createdAt: new Date().toISOString(), skills: ['Angular', 'TypeScript', 'RxJS'], description: 'Expertise requise en Angular 17+.' },
            { id: 202, title: 'Designer UI/UX', company: 'Ma Société', gouvernorat: 'Sfax', type: 'Freelance', createdAt: new Date().toISOString(), skills: ['Figma', 'Adobe XD'], description: 'Conception d interfaces mobiles.' }
        ] as Job[];
        return of(jobs).pipe(delay(500));
    }

    getJob(id: string | number): Observable<Job> {
        return of({ id: +id, title: 'Poste Édité', company: 'Ma Société', gouvernorat: 'Tunis', type: 'CDI', createdAt: new Date().toISOString(), skills: [], description: '' } as Job).pipe(delay(300));
    }

    getCandidates(jobId: number): Observable<any[]> {
        const candidates = [
            {
                id: 1,
                name: 'Ahmed Mansouri',
                email: 'ahmed.m@email.tn',
                status: 'pending',
                semanticScore: 0.94,
                proximityLabel: 'Même gouvernorat',
                matchedKeywords: ['Angular', 'TypeScript', 'RxJS'],
                missingSkills: ['Ionic'],
                appliedAt: new Date().toISOString(),
                job: { title: 'Développeur Angular Senior' }
            },
            {
                id: 2,
                name: 'Sonia Ben Salem',
                email: 'sonia.bs@email.com',
                status: 'viewed',
                semanticScore: 0.78,
                proximityLabel: 'À proximité',
                matchedKeywords: ['Angular', 'RxJS'],
                missingSkills: ['TypeScript Advanced'],
                appliedAt: new Date().toISOString(),
                job: { title: 'Développeur Angular Senior' }
            },
            {
                id: 3,
                name: 'Walid Ghorbel',
                email: 'walid.gh@test.tn',
                status: 'rejected',
                semanticScore: 0.42,
                proximityLabel: 'Tunis',
                matchedKeywords: ['JavaScript'],
                missingSkills: ['Angular', 'TypeScript'],
                appliedAt: new Date().toISOString(),
                job: { title: 'Développeur Angular Senior' }
            }
        ];
        return of(candidates).pipe(delay(600));
    }

    updateApplicationStatus(id: number, status: string): Observable<any> {
        return of({ success: true, id, status }).pipe(delay(400));
    }

    private companyProfile = {
        name: 'Ma Société / TechCo',
        industry: 'Technologies de l Information',
        location: 'Tunis, Tunisie',
        description: 'TechCo est un leader dans les solutions Cloud et IA en Tunisie.',
        website: 'https://techco.tn',
        employees: '50-200',
        founded: '2015'
    };

    getProfile(): Observable<any> {
        return of(this.companyProfile).pipe(delay(600));
    }

    updateProfile(data: any): Observable<any> {
        this.companyProfile = { ...this.companyProfile, ...data };
        return of({ success: true, profile: this.companyProfile }).pipe(delay(800));
    }

    private handleError(error: any) {
        console.error('Service Error:', error);
        throw error;
    }
}
