import { Injectable } from '@angular/core';
import { Observable, of, delay } from 'rxjs';
import { Job } from '../models/job.model';
import { Application } from '../models/application.model';
import { MatchResult } from '../models/match.model';

@Injectable({ providedIn: 'root' })
export class StudentService {
    constructor() { }

    private studentProfile = {
        name: 'Sarah Mansour',
        title: 'Diplômé(e) en Génie Logiciel',
        bio: 'Passionnée par le développement web et mobile. À la recherche d\'une opportunité professionnelle.',
        email: 'sarah.mansour@email.tn',
        phone: '+216 22 123 456',
        location: 'Tunis, Tunisie',
        education: 'INSAT - Génie Logiciel',
        skills: ['Angular', 'TypeScript', 'Node.js', 'Firebase', 'UI/UX Design'],
        experience: [
            { company: 'Tech Startup', role: 'Stage Été', period: '2023 - 3 mois' }
        ]
    };

    getProfile(): Observable<any> {
        return of(this.studentProfile).pipe(delay(600));
    }

    updateProfile(data: any): Observable<any> {
        this.studentProfile = { ...this.studentProfile, ...data };
        return of({ success: true, profile: this.studentProfile }).pipe(delay(800));
    }

    private handleError(error: any) {
        console.error('Service Error:', error);
        throw error;
    }

    getDashboardStats(): Observable<any> {
        return of({
            jobsCount: 124,
            applicationsCount: 8,
            avgMatchScore: 82,
            localJobs: 15,
            topMatches: [
                { id: 101, title: 'Développeur Angular Senior', company: 'Innovatix TN', gouvernorat: 'Tunis', type: 'CDI', matchScore: 95, skills: ['Angular', 'TypeScript', 'RxJS'], salary: '2500 - 3500 DT' },
                { id: 102, title: 'Fullstack JavaScript Engineer', company: 'Global Soft', gouvernorat: 'Sousse', type: 'Remote', matchScore: 88, skills: ['Node.js', 'React', 'MongoDB'], salary: '2800 DT' },
                { id: 103, title: 'UI/UX Designer', company: 'Creative Agency', gouvernorat: 'Ariana', type: 'CDD', matchScore: 72, skills: ['Figma', 'Adobe XD', 'CSS'], salary: '1800 DT' }
            ]
        }).pipe(delay(800));
    }

    getJobs(filters?: any): Observable<Job[]> {
        let jobs: Job[] = [
            { id: 101, title: 'Développeur Angular Senior', company: 'Innovatix TN', gouvernorat: 'Tunis', type: 'CDI', matchScore: 95, skills: ['Angular', 'TypeScript', 'RxJS'], salary: '3500', createdAt: new Date().toISOString(), description: 'Poste senior...', distance: 2 },
            { id: 102, title: 'Fullstack JavaScript Engineer', company: 'Global Soft', gouvernorat: 'Sousse', type: 'Freelance', matchScore: 88, skills: ['Node.js', 'React', 'MongoDB'], salary: '2800', createdAt: new Date().toISOString(), description: 'Mission freelance...', distance: 140 },
            { id: 103, title: 'UI/UX Designer', company: 'Creative Agency', gouvernorat: 'Ariana', type: 'CDD', matchScore: 72, skills: ['Figma', 'Adobe XD', 'CSS'], salary: '1800', createdAt: new Date().toISOString(), description: 'CDD 6 mois...', distance: 8 },
            { id: 104, title: 'Data Scientist', company: 'DataMind', gouvernorat: 'Tunis', type: 'CDI', matchScore: 45, skills: ['Python', 'Pandas', 'ML'], salary: '4500', createdAt: new Date().toISOString(), description: 'Analyste data...', distance: 5 },
            { id: 105, title: 'Frontend Developer (Junior)', company: 'StartUp Hub', gouvernorat: 'Bizerte', type: 'Stage', matchScore: 68, skills: ['HTML', 'CSS', 'JS'], salary: '800', createdAt: new Date().toISOString(), description: 'Stage PFE...', distance: 65 },
            { id: 106, title: 'Développeur Mobile Flutter', company: 'MobileGo', gouvernorat: 'Tunis', type: 'CDI', matchScore: 92, skills: ['Flutter', 'Dart', 'Firebase'], salary: '3200', createdAt: new Date().toISOString(), description: 'Expert Flutter...', distance: 3 },
            { id: 107, title: 'Cloud Architect', company: 'CloudNet', gouvernorat: 'Ben Arous', type: 'CDI', matchScore: 75, skills: ['AWS', 'Docker', 'Kubernetes'], salary: '5500', createdAt: new Date().toISOString(), description: 'Architecture cloud...', distance: 15 },
            { id: 108, title: 'Product Manager', company: 'BizFlow', gouvernorat: 'Sfax', type: 'CDI', matchScore: 60, skills: ['Agile', 'Scrum', 'Jira'], salary: '4000', createdAt: new Date().toISOString(), description: 'Gestion produit...', distance: 270 }
        ];

        if (filters) {
            if (filters.gouvernorat) {
                jobs = jobs.filter(j => j.gouvernorat === filters.gouvernorat);
            }
            if (filters.type) {
                jobs = jobs.filter(j => j.type === filters.type);
            }
            if (filters.salaryMin) {
                jobs = jobs.filter(j => parseFloat(j.salary || '0') >= parseFloat(filters.salaryMin));
            }
            if (filters.keywords) {
                const kw = filters.keywords.toLowerCase();
                jobs = jobs.filter(j =>
                    j.title.toLowerCase().includes(kw) ||
                    j.skills.some(s => s.toLowerCase().includes(kw)) ||
                    j.company.toLowerCase().includes(kw)
                );
            }
        }

        return of(jobs).pipe(delay(500));
    }

    getJob(id: number): Observable<Job> {
        return of({ id, title: 'Offre Démo', company: 'Entreprise X', gouvernorat: 'Tunis', type: 'CDI', createdAt: new Date().toISOString(), skills: ['Skill A', 'Skill B'], description: 'Description détaillée de l offre démo.' } as Job).pipe(delay(300));
    }

    applyToJob(jobId: number): Observable<any> {
        return of({ status: 'success' }).pipe(delay(500));
    }

    getApplications(): Observable<Application[]> {
        const apps: Application[] = [
            { id: 1, jobId: 1, studentId: 1, status: 'pending', appliedAt: new Date().toISOString(), job: { id: 1, title: 'Développeur Angular', company: 'TechSolutions', gouvernorat: 'Tunis', type: 'CDI', createdAt: '', skills: [], description: '' } }
        ];
        return of(apps).pipe(delay(500));
    }

    getMatches(): Observable<MatchResult[]> {
        return of([]).pipe(delay(500));
    }
}
