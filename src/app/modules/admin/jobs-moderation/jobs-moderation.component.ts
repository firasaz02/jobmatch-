import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../../core/services/admin.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-jobs-moderation',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="jm-page-header">
      <div class="jm-header-info">
        <h1>Modération des Offres</h1>
        <p>Validez les nouvelles opportunités avant leur publication ({{ pendingJobs.length }} en attente).</p>
      </div>
      <div class="jm-header-actions">
        <button class="jm-btn jm-btn-outline" (click)="loadPendingJobs()">
          <i class="bi bi-arrow-clockwise"></i> Actualiser
        </button>
      </div>
    </div>

    <div *ngIf="loading" class="jm-loading">
      <div class="jm-spinner large"></div>
      <span>Analyse des offres entrantes...</span>
    </div>

    <div *ngIf="!loading && pendingJobs.length === 0" class="jm-empty-state">
      <div class="jm-empty-icon success shadow-none"><i class="bi bi-check-all"></i></div>
      <h2>Tout est en ordre !</h2>
      <p>Aucune offre en attente de validation pour le moment.</p>
    </div>

    <div class="jm-moderation-grid" *ngIf="!loading">
      <div class="jm-card jm-mod-card" *ngFor="let job of pendingJobs">
        <div class="jm-mod-header">
          <div class="jm-company-icon">
            <i class="bi bi-building"></i>
          </div>
          <div class="jm-mod-title-info">
            <h3>{{ job.title }}</h3>
            <span class="jm-company-name">{{ job.company }}</span>
          </div>
          <span class="jm-badge-pending">En attente</span>
        </div>

        <div class="jm-mod-body">
          <div class="jm-mod-meta">
            <span><i class="bi bi-geo-alt"></i> {{ job.gouvernorat }}</span>
            <span><i class="bi bi-calendar3"></i> {{ job.createdAt | date:'shortDate' }}</span>
          </div>
          <div class="jm-mod-skills">
            <span *ngFor="let skill of job.skills">{{ skill }}</span>
          </div>
          <p class="jm-mod-desc">{{ job.description }}</p>
        </div>

        <div class="jm-mod-footer">
          <button class="jm-btn jm-btn-outline danger w-100" (click)="rejectJob(job.id)">
            <i class="bi bi-x-lg"></i> Rejeter
          </button>
          <button class="jm-btn jm-btn-primary w-100" (click)="approveJob(job.id)">
            <i class="bi bi-check-lg"></i> Approuver
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .jm-page-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 32px; }
    .jm-header-info h1 { font-size: 2rem; margin-bottom: 4px; }
    .jm-header-info p { color: var(--text-muted); }
    
    .jm-loading { display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 100px 0; gap: 20px; color: var(--text-muted); }
    .jm-empty-state { text-align: center; padding: 100px 0; max-width: 400px; margin: 0 auto; }
    .jm-empty-icon.success { width: 80px; height: 80px; border-radius: 50%; background: #ecfdf5; color: #10b981; display: flex; align-items: center; justify-content: center; font-size: 3rem; margin: 0 auto 24px; }
    
    .jm-moderation-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(400px, 1fr)); gap: 24px; }
    .jm-mod-card { padding: 0; display: flex; flex-direction: column; transition: transform 0.2s, box-shadow 0.2s; }
    .jm-mod-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-md); }
    
    .jm-mod-header { padding: 24px; display: flex; align-items: flex-start; gap: 16px; border-bottom: 1px solid var(--border-color); }
    .jm-company-icon { width: 48px; height: 48px; border-radius: 12px; background: var(--bg-main); color: var(--text-muted); display: flex; align-items: center; justify-content: center; font-size: 1.5rem; flex-shrink: 0; }
    .jm-mod-title-info { flex: 1; }
    .jm-mod-title-info h3 { font-size: 1.1rem; margin-bottom: 4px; color: var(--text-main); }
    .jm-company-name { color: var(--primary); font-weight: 700; font-size: 0.85rem; }
    .jm-badge-pending { padding: 4px 10px; border-radius: 6px; background: var(--warning-light); color: var(--warning); font-size: 0.7rem; font-weight: 800; text-transform: uppercase; }
    
    .jm-mod-body { padding: 24px; flex: 1; }
    .jm-mod-meta { display: flex; gap: 16px; margin-bottom: 16px; font-size: 0.85rem; color: var(--text-muted); }
    .jm-mod-meta i { color: var(--primary); }
    .jm-mod-skills { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 16px; }
    .jm-mod-skills span { padding: 4px 10px; border-radius: 6px; background: var(--bg-main); color: var(--text-muted); font-size: 0.75rem; font-weight: 600; border: 1px solid var(--border-color); }
    .jm-mod-desc { font-size: 0.9rem; color: var(--text-muted); line-height: 1.6; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
    
    .jm-mod-footer { padding: 24px; background: var(--bg-main); display: flex; gap: 12px; border-top: 1px solid var(--border-color); }
    .jm-btn.danger { border-color: #fee2e2; color: #ef4444; }
    .jm-btn.danger:hover { background: #fee2e2; }
    
    @media (max-width: 500px) {
      .jm-moderation-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class JobsModerationComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  pendingJobs: any[] = [];
  loading = false;

  constructor(
    private adminService: AdminService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.loadPendingJobs();
  }

  /** Fixed: was hardcoded mock data. Now calls real API. */
  loadPendingJobs(): void {
    this.loading = true;
    this.adminService.getPendingJobs()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (jobs) => {
          this.pendingJobs = jobs;
          this.loading = false;
        },
        error: () => { this.loading = false; }
      });
  }

  approveJob(jobId: number): void {
    this.adminService.approveJob(jobId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.pendingJobs = this.pendingJobs.filter(j => j.id !== jobId);
          this.toastr.success('Offre approuvée');
        },
        error: () => this.toastr.error('Erreur lors de l\'approbation')
      });
  }

  rejectJob(jobId: number): void {
    this.adminService.rejectJob(jobId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.pendingJobs = this.pendingJobs.filter(j => j.id !== jobId);
          this.toastr.warning('Offre rejetée');
        },
        error: () => this.toastr.error('Erreur lors du rejet')
      });
  }
}
