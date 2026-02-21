import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { StudentService } from '../../../core/services/student.service';
import { Application } from '../../../core/models/application.model';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';

@Component({
  selector: 'app-applications',
  standalone: true,
  imports: [CommonModule, RouterLink, LoaderComponent],
  template: `
    <div class="mb-4 jm-fade-in">
      <a routerLink="/student/dashboard" class="jm-btn-back">
        <i class="bi bi-arrow-left"></i> Retour au Dashboard
      </a>
    </div>

    <div class="jm-page-header jm-glass mb-4">
      <div class="jm-header-info">
        <h1><i class="bi bi-file-earmark-check text-primary me-2"></i>Mes Candidatures</h1>
        <p>Suivez en temps réel l'évolution de vos demandes auprès des recruteurs.</p>
      </div>
    </div>

    <div *ngIf="loading" class="py-5">
      <app-loader message="Récupération de vos candidatures..."></app-loader>
    </div>

    <div *ngIf="!loading && applications.length > 0" class="row g-4 jm-fade-in">
      <div class="col-12" *ngFor="let app of applications">
        <div class="jm-card jm-glass p-1">
          <div class="d-flex align-items-center p-3 p-md-4">
            <!-- Icon/Status Indicator -->
            <div class="jm-app-status-icon me-4" [ngClass]="'jm-status-' + app.status">
              <i [ngClass]="getStatusIcon(app.status)"></i>
            </div>

            <!-- Main Info -->
            <div class="flex-grow-1">
              <div class="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-1">
                <h3 class="jm-app-title mb-0">{{ app.job?.title }}</h3>
                <span class="jm-status-badge" [ngClass]="'jm-badge-' + app.status">
                  {{ getStatusLabel(app.status) }}
                </span>
              </div>
              <div class="jm-app-meta d-flex flex-wrap gap-3 mb-3">
                <span><i class="bi bi-building"></i> {{ app.job?.company }}</span>
                <span><i class="bi bi-geo-alt"></i> {{ app.job?.gouvernorat }}</span>
                <span><i class="bi bi-calendar3"></i> Postulé le {{ app.appliedAt | date:'dd MMM' }}</span>
              </div>
              
              <div class="d-flex justify-content-end">
                <a [routerLink]="['/student/jobs', app.jobId]" class="jm-btn jm-btn-outline jm-btn-sm">
                  Voir l'offre originale <i class="bi bi-arrow-right ms-1"></i>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div *ngIf="!loading && applications.length === 0" class="jm-empty-state py-5">
      <div class="jm-glass p-5 rounded-5">
        <i class="bi bi-inbox jm-display-icon"></i>
        <h3>Aucune candidature</h3>
        <p class="text-muted mb-4 text-center mx-auto" style="max-width: 400px;">
          Vous n'avez pas encore envoyé de candidatures. Commencez à explorer les opportunités de carrière dès maintenant !
        </p>
        <a routerLink="/student/jobs" class="jm-btn jm-btn-primary px-5">
          Trouver un job
        </a>
      </div>
    </div>
  `,
  styles: [`
    .jm-btn-back { display: inline-flex; align-items: center; gap: 8px; color: var(--text-muted); text-decoration: none; font-weight: 700; font-size: 0.9rem; transition: all 0.2s; }
    .jm-btn-back:hover { color: var(--primary); transform: translateX(-4px); }
    
    .jm-app-status-icon { width: 64px; height: 64px; border-radius: 20px; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; flex-shrink: 0; }
    
    .jm-status-pending { background: rgba(108, 117, 125, 0.1); color: #6b7280; }
    .jm-status-viewed { background: rgba(14, 165, 233, 0.1); color: #0ea5e9; }
    .jm-status-accepted { background: rgba(16, 185, 129, 0.1); color: #10b981; }
    .jm-status-rejected { background: rgba(244, 63, 94, 0.1); color: #f43f5e; }
    
    .jm-app-title { font-size: 1.25rem; font-weight: 800; color: var(--text-main); letter-spacing: -0.02em; }
    
    .jm-status-badge { padding: 4px 12px; border-radius: 100px; font-size: 0.75rem; font-weight: 850; text-uppercase: uppercase; letter-spacing: 0.05em; border: 1px solid transparent; }
    
    .jm-badge-pending { background: rgba(0,0,0,0.05); color: #6b7280; }
    .jm-badge-viewed { background: rgba(14, 165, 233, 0.05); color: #0ea5e9; border-color: rgba(14, 165, 233, 0.2); }
    .jm-badge-accepted { background: rgba(16, 185, 129, 0.05); color: #10b981; border-color: rgba(16, 185, 129, 0.2); }
    .jm-badge-rejected { background: rgba(244, 63, 94, 0.05); color: #f43f5e; border-color: rgba(244, 63, 94, 0.2); }
    
    .jm-app-meta { font-size: 0.85rem; font-weight: 600; color: var(--text-muted); }
    .jm-app-meta i { color: var(--primary); }
    
    .jm-display-icon { font-size: 4rem; color: #cbd5e1; margin-bottom: 20px; display: block; }
  `]
})
export class ApplicationsComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  applications: Application[] = [];
  loading = true;

  constructor(private studentService: StudentService) { }

  ngOnInit(): void {
    this.loadApplications();
  }

  loadApplications(): void {
    this.loading = true;
    this.studentService.getApplications()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (apps) => {
          this.applications = apps;
          this.loading = false;
        },
        error: () => (this.loading = false)
      });
  }

  getStatusClass(status: string): string {
    return `bg-${status}`;
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'pending': return 'bi-hourglass-split';
      case 'viewed': return 'bi-eye';
      case 'accepted': return 'bi-check-circle';
      case 'rejected': return 'bi-x-circle';
      default: return 'bi-question-circle';
    }
  }

  getBadgeClass(status: string): string {
    switch (status) {
      case 'pending': return 'bg-secondary';
      case 'viewed': return 'bg-info text-dark';
      case 'accepted': return 'bg-success';
      case 'rejected': return 'bg-danger';
      default: return 'bg-secondary';
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'pending': return 'En attente';
      case 'viewed': return 'Consultée';
      case 'accepted': return 'Acceptée';
      case 'rejected': return 'Refusée';
      default: return status;
    }
  }
}
