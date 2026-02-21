import { Component, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

import { Job } from '../../../core/models/job.model';
import { StudentService } from '../../../core/services/student.service';
import { JobCardComponent } from '../../../shared/components/job-card/job-card.component';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';

@Component({
  selector: 'app-jobs-list',
  standalone: true,
  imports: [CommonModule, FormsModule, JobCardComponent, LoaderComponent],
  template: `
    <div class="jm-page-header jm-glass">
      <div class="jm-header-info">
        <h1>Explorer les <span class="text-gradient">Opportunités</span></h1>
        <p>Trouvez le poste qui correspond parfaitement à vos ambitions.</p>
      </div>
      <div class="jm-header-actions">
        <button class="jm-btn jm-btn-primary" (click)="loadMatches()">
          <i class="bi bi-stars"></i> Matching IA
        </button>
      </div>
    </div>

    <!-- Search & Filter Bar -->
    <div class="jm-filter-bar jm-glass mb-4 p-3">
      <div class="row g-3 align-items-center">
        <div class="col-lg-4">
          <div class="jm-input-group">
            <i class="bi bi-search"></i>
            <input type="text" class="jm-input" [(ngModel)]="filters.keywords" 
                   placeholder="Poste, compétence ou entreprise..." (keyup.enter)="applyFilters()">
          </div>
        </div>
        <div class="col-lg-2">
          <div class="jm-input-group">
            <i class="bi bi-geo-alt"></i>
            <select class="jm-select" [(ngModel)]="filters.gouvernorat" (change)="applyFilters()">
              <option value="">Tous Lieux</option>
              <option value="Tunis">Tunis</option>
              <option value="Ariana">Ariana</option>
              <option value="Sousse">Sousse</option>
              <option value="Sfax">Sfax</option>
            </select>
          </div>
        </div>
        <div class="col-lg-2">
          <div class="jm-input-group">
            <i class="bi bi-briefcase"></i>
            <select class="jm-select" [(ngModel)]="filters.type" (change)="applyFilters()">
              <option value="">Type Contrat</option>
              <option value="CDI">CDI</option>
              <option value="CDD">CDD</option>
              <option value="Stage">Stage</option>
            </select>
          </div>
        </div>
        <div class="col-lg-2">
          <div class="jm-input-group">
            <i class="bi bi-currency-dollar"></i>
            <input type="number" class="jm-input" [(ngModel)]="filters.salaryMin" 
                   placeholder="Salaire Min" (keyup.enter)="applyFilters()">
          </div>
        </div>
        <div class="col-lg-2">
          <div class="d-flex gap-2">
            <button class="jm-btn jm-btn-secondary w-100" (click)="applyFilters()">
              Filtrer
            </button>
            <button class="jm-btn jm-btn-icon jm-glass" (click)="resetFilters()" title="Réinitialiser">
              <i class="bi bi-arrow-clockwise"></i>
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="jm-results-header d-flex justify-content-between align-items-center mb-4 px-2">
      <div class="jm-count text-muted">
        <strong>{{ jobs.length }}</strong> offres disponibles
      </div>
      <div class="jm-sort d-flex align-items-center gap-3">
        <span class="small fw-700 text-muted">Trier par :</span>
        <select class="jm-select-minimal" [(ngModel)]="sortBy" (change)="sortJobs()">
          <option value="latest">Plus récentes</option>
          <option value="match">Meilleur Match</option>
          <option value="proximity">Plus proche</option>
        </select>
      </div>
    </div>

    <!-- Jobs Grid -->
    <div class="jm-job-container">
      <ng-container *ngIf="!loading; else loader">
        <div class="jm-job-list" *ngIf="jobs.length; else noJobs">
          <app-job-card *ngFor="let job of jobs" [job]="job"></app-job-card>
        </div>
      </ng-container>

      <ng-template #loader>
        <div class="jm-loading-content">
          <app-loader message="Recherche des meilleures opportunités..."></app-loader>
        </div>
      </ng-template>

      <ng-template #noJobs>
        <div class="jm-empty-state jm-glass p-5 text-center">
          <div class="empty-icon mb-4"><i class="bi bi-search"></i></div>
          <h3>Aucun résultat trouvé</h3>
          <p class="text-muted mb-4">Essayez de modifier vos filtres ou vos mots-clés.</p>
          <button class="jm-btn jm-btn-primary" (click)="resetFilters()">
            Réinitialiser tout
          </button>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .jm-page-header { display: flex; justify-content: space-between; align-items: center; padding: 40px; border-radius: 30px; margin-bottom: 24px; box-shadow: 0 20px 40px rgba(0,0,0,0.05); border: 1px solid rgba(255,255,255,0.6); background: linear-gradient(135deg, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.4) 100%); backdrop-filter: blur(20px); }
    .jm-header-info h1 { font-size: 2.2rem; margin-bottom: 6px; font-weight: 800; letter-spacing: -0.04em; }
    .text-gradient { background: var(--grad-primary); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    
    .jm-filter-bar { border-radius: 24px; border: 1px solid rgba(255,255,255,0.5); box-shadow: 0 10px 30px rgba(0,0,0,0.03); }
    .jm-input-group { position: relative; display: flex; align-items: center; }
    .jm-input-group i { position: absolute; left: 16px; color: var(--text-muted); font-size: 1.1rem; pointer-events: none; }
    .jm-input, .jm-select { width: 100%; padding: 12px 16px 12px 46px; border-radius: 14px; border: 1px solid var(--border-color); background: rgba(255,255,255,0.7); font-weight: 600; font-size: 0.9rem; transition: all 0.2s; outline: none; }
    .jm-input:focus, .jm-select:focus { border-color: var(--primary); box-shadow: 0 0 0 4px var(--primary-light); background: white; }
    
    .jm-select-minimal { border: none; background: transparent; font-weight: 800; color: var(--primary); cursor: pointer; padding-right: 20px; outline: none; }
    .fw-700 { font-weight: 700; }
    
    .jm-job-list { display: flex; flex-direction: column; gap: 4px; }
    
    .jm-empty-state { border-radius: 30px; }
    .empty-icon { width: 80px; height: 80px; border-radius: 24px; background: var(--primary-light); color: var(--primary); display: flex; align-items: center; justify-content: center; font-size: 2.5rem; margin: 0 auto; }
    .jm-loading-content { padding: 100px 0; }
    
    .jm-btn-icon { width: 48px; height: 48px; border-radius: 14px; display: flex; align-items: center; justify-content: center; color: var(--text-muted); border: 1px solid var(--border-color); font-size: 1.2rem; transition: all 0.2s; }
    .jm-btn-icon:hover { color: var(--primary); background: var(--primary-light); border-color: transparent; transform: rotate(45deg); }
  `]
})
export class JobsListComponent {
  private readonly destroyRef = inject(DestroyRef);

  jobs: Job[] = [];
  filters = {
    gouvernorat: '',
    type: '',
    salaryMin: '',
    keywords: ''
  };
  sortBy: 'latest' | 'match' | 'proximity' = 'latest';
  loading = false;

  constructor(private studentService: StudentService) {
    this.loadJobs();
  }

  loadJobs(): void {
    this.loading = true;
    this.studentService.getJobs()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (jobs) => {
          this.jobs = jobs;
          this.sortJobs();
          this.loading = false;
        },
        error: () => { this.loading = false; }
      });
  }

  loadMatches(): void {
    this.loading = true;
    this.sortBy = 'match';
    this.studentService.getJobs() // In mock, we update matchScore manually or rely on service
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (jobs) => {
          this.jobs = jobs;
          this.sortJobs();
          this.loading = false;
        },
        error: () => { this.loading = false; }
      });
  }

  applyFilters(): void {
    this.loading = true;
    this.studentService.getJobs(this.filters)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (jobs) => {
          this.jobs = jobs;
          this.sortJobs();
          this.loading = false;
        },
        error: () => { this.loading = false; }
      });
  }

  sortJobs(): void {
    if (this.sortBy === 'latest') {
      this.jobs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (this.sortBy === 'match') {
      this.jobs.sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
    } else if (this.sortBy === 'proximity') {
      this.jobs.sort((a, b) => (a.distance || 0) - (b.distance || 0));
    }
  }

  resetFilters(): void {
    this.filters = { gouvernorat: '', type: '', salaryMin: '', keywords: '' };
    this.sortBy = 'latest';
    this.loadJobs();
  }
}
