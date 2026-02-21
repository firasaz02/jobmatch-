import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ToastrService } from 'ngx-toastr';
import { RecruiterService } from '../../../core/services/recruiter.service';
import { Job } from '../../../core/models/job.model';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';

@Component({
  selector: 'app-my-jobs',
  standalone: true,
  imports: [CommonModule, RouterLink, LoaderComponent],
  template: `
    <div class="jm-page-header">
      <div class="jm-header-info">
        <h1>Mes Offres Publiées</h1>
        <p>Gérez vos annonces et suivez les candidatures en temps réel ({{ jobs.length }} actives).</p>
      </div>
      <div class="jm-header-actions">
        <a routerLink="/recruiter/post-job" class="jm-btn jm-btn-primary">
          <i class="bi bi-plus-lg"></i> Publier une offre
        </a>
      </div>
    </div>

    <div *ngIf="loading" class="jm-loading-container">
      <app-loader message="Synchronisation de vos offres..."></app-loader>
    </div>

    <div *ngIf="!loading && jobs.length > 0" class="jm-card jm-table-card">
      <div class="jm-table-wrapper">
        <table class="jm-table">
          <thead>
            <tr>
              <th>Offre & Type</th>
              <th>Publication</th>
              <th>Localisation</th>
              <th>Statut</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let job of jobs">
              <td>
                <div class="jm-td-job">
                  <div class="jm-job-icon"><i class="bi bi-briefcase"></i></div>
                  <div class="jm-job-details">
                    <div class="jm-job-title">{{ job.title }}</div>
                    <div class="jm-job-type">{{ job.type }}</div>
                  </div>
                </div>
              </td>
              <td>
                <div class="jm-td-date">
                  <i class="bi bi-calendar4-event"></i>
                  <span>{{ job.createdAt | date:'dd MMM yyyy' }}</span>
                </div>
              </td>
              <td>
                <div class="jm-td-location">
                  <i class="bi bi-geo-alt"></i>
                  <span>{{ job.gouvernorat }}</span>
                </div>
              </td>
              <td>
                <span class="jm-status-badge active">Public</span>
              </td>
              <td>
                <div class="jm-table-actions justify-end">
                  <a [routerLink]="['/recruiter/candidates', job.id]" class="jm-btn jm-btn-outline jm-btn-sm">
                    <i class="bi bi-people"></i> Candidats
                  </a>
                  <a [routerLink]="['/recruiter/post-job', job.id]" class="jm-btn-icon" title="Modifier">
                    <i class="bi bi-pencil"></i>
                  </a>
                  <button (click)="deleteJob(job.id)" class="jm-btn-icon danger" title="Supprimer">
                    <i class="bi bi-trash"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div *ngIf="!loading && jobs.length === 0" class="jm-empty-state-card">
      <div class="jm-card jm-empty-inner">
        <div class="jm-empty-icon mb-4"><i class="bi bi-clipboard-plus"></i></div>
        <h2>Prêt à recruter ?</h2>
        <p>Vous n'avez pas encore d'offres en ligne. Commencez par publier votre premier besoin.</p>
        <a routerLink="/recruiter/post-job" class="jm-btn jm-btn-primary mt-4">
          Lancer une campagne
        </a>
      </div>
    </div>
  `,
  styles: [`
    .jm-page-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 32px; }
    .jm-header-info h1 { font-size: 2rem; margin-bottom: 4px; }
    .jm-header-info p { color: var(--text-muted); }
    
    .jm-loading-container { padding: 100px 0; }
    
    .jm-table-card { padding: 0; overflow: hidden; }
    .jm-table-wrapper { overflow-x: auto; }
    .jm-table { width: 100%; border-collapse: collapse; text-align: left; }
    .jm-table th { padding: 20px 24px; background: var(--bg-main); color: var(--text-muted); font-size: 0.85rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; border-bottom: 1px solid var(--border-color); }
    .jm-table td { padding: 24px; border-bottom: 1px solid var(--border-color); vertical-align: middle; }
    .jm-table tr:last-child td { border-bottom: none; }
    .jm-table tr:hover td { background: var(--bg-main); }
    
    .jm-td-job { display: flex; align-items: center; gap: 16px; }
    .jm-job-icon { width: 44px; height: 44px; border-radius: 12px; background: var(--primary-light); color: var(--primary); display: flex; align-items: center; justify-content: center; font-size: 1.2rem; }
    .jm-job-title { font-weight: 800; color: var(--text-main); font-size: 1rem; margin-bottom: 2px; }
    .jm-job-type { font-size: 0.8rem; color: var(--primary); font-weight: 700; text-transform: uppercase; }
    
    .jm-td-date, .jm-td-location { display: flex; align-items: center; gap: 8px; font-size: 0.9rem; color: var(--text-muted); }
    .jm-td-date i, .jm-td-location i { color: var(--primary); }
    
    .jm-status-badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: 800; }
    .jm-status-badge.active { background: #ecfdf5; color: #10b981; border: 1px solid #10b981; }
    .jm-status-badge.active::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: #10b981; }
    
    .jm-table-actions { display: flex; gap: 12px; align-items: center; }
    .justify-end { justify-content: flex-end; }
    .text-right { text-align: right; }
    
    .jm-empty-state-card { padding: 60px 0; text-align: center; }
    .jm-empty-inner { max-width: 500px; margin: 0 auto; padding: 60px 40px; }
    .jm-empty-icon { font-size: 4rem; color: var(--text-muted); opacity: 0.4; }
    
    .mt-4 { margin-top: 24px; }
  `]
})
export class MyJobsComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  jobs: Job[] = [];
  loading = true;

  constructor(
    private recruiterService: RecruiterService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.loadJobs();
  }

  loadJobs(): void {
    this.loading = true;
    this.recruiterService.getMyJobs()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (jobs) => {
          this.jobs = jobs;
          this.loading = false;
        },
        error: () => (this.loading = false)
      });
  }

  deleteJob(id: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette offre ?')) {
      this.recruiterService.deleteJob(id)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            this.jobs = this.jobs.filter(j => j.id !== id);
            this.toastr.success('L\'offre a été supprimée avec succès.');
          },
          error: () => this.toastr.error('Erreur lors de la suppression de l\'offre.')
        });
    }
  }
}
