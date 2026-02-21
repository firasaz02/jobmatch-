import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Job } from '../../../core/models/job.model';
import { StudentService } from '../../../core/services/student.service';
import { JobCardComponent } from '../../../shared/components/job-card/job-card.component';
import { StatChartComponent } from '../../../shared/components/stat-chart/stat-chart.component';
import { ChartData, ChartOptions } from 'chart.js';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, JobCardComponent, StatChartComponent],
  template: `
    <div class="jm-page-header jm-glass">
      <div class="jm-header-info">
        <h1>Dashboard <span class="text-gradient">Diplômé</span></h1>
        <p>Bienvenue Sarah, voici vos recommandations personnalisées.</p>
      </div>
      <div class="jm-header-actions">
        <button class="jm-btn jm-btn-primary">
          <i class="bi bi-cloud-upload"></i> CV Mis à jour
        </button>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="jm-row mb-4">
      <div class="jm-col jm-col-4">
        <div class="jm-card jm-glass h-100 p-4 text-center">
          <h4 class="mb-4 fw-800">Score Matching</h4>
          <app-stat-chart type="doughnut" [data]="scoreData" [options]="doughnutOptions" height="200px"></app-stat-chart>
          <div class="mt-4">
            <span class="badge jm-badge-primary">Profil à 85% complet</span>
          </div>
        </div>
      </div>
      <div class="jm-col jm-col-8">
        <div class="jm-card jm-glass h-100 p-4">
          <div class="d-flex justify-content-between align-items-center mb-4">
            <h4 class="m-0 fw-800">Activité Hebdomadaire</h4>
            <div class="jm-chart-legend">
              <span class="leg-item"><i class="bi bi-circle-fill vues"></i> Vues Profil</span>
              <span class="leg-item"><i class="bi bi-circle-fill apps"></i> Candidatures</span>
            </div>
          </div>
          <app-stat-chart type="line" [data]="activityData" [options]="lineOptions" height="280px"></app-stat-chart>
        </div>
      </div>
    </div>

    <!-- Student KPI Stats -->
    <div class="jm-stats-row mb-4">
      <div class="jm-stat-item jm-glass">
        <div class="jm-stat-circle p-light"><i class="bi bi-briefcase"></i></div>
        <div class="jm-stat-data">
          <span class="val">{{ stats.jobsCount }}</span>
          <span class="lab">Offres compatibles</span>
        </div>
      </div>
      <div class="jm-stat-item jm-glass">
        <div class="jm-stat-circle s-light"><i class="bi bi-send-check"></i></div>
        <div class="jm-stat-data">
          <span class="val">{{ stats.applicationsCount }}</span>
          <span class="lab">Candidatures</span>
        </div>
      </div>
      <div class="jm-stat-item jm-glass">
        <div class="jm-stat-circle i-light"><i class="bi bi-percent"></i></div>
        <div class="jm-stat-data">
          <span class="val">{{ stats.avgMatchScore }}%</span>
          <span class="lab">Score moyen Match</span>
        </div>
      </div>
    </div>

    <div class="jm-dashboard-grid">
      <!-- Main Content: Job List -->
      <div class="jm-main-section">
        <div class="jm-section-title d-flex justify-content-between align-items-center mb-3">
          <h2>Recommandations <span class="badge-ai">IA Match</span></h2>
          <select class="jm-select">
            <option>Pertinence</option>
            <option>Plus récent</option>
            <option>Score élevé</option>
          </select>
        </div>

        <div *ngIf="loading" class="jm-loading">
          <div class="jm-spinner"></div>
          <p>Intelligence Artificielle en action...</p>
        </div>

        <div *ngIf="!loading" class="jm-job-list">
          <app-job-card *ngFor="let job of topMatches" [job]="job"></app-job-card>
          
          <div class="jm-view-more mt-4">
            <button class="jm-btn jm-btn-outline w-100" routerLink="/student/jobs">
              Explorer toutes les opportunités <i class="bi bi-arrow-right"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- Side Content: Tips & Profile -->
      <div class="jm-side-section">
        <div class="jm-card jm-glass mb-4">
          <div class="jm-ai-tip">
            <div class="tip-icon"><i class="bi bi-stars"></i></div>
            <div class="tip-body">
              <h4>Conseil JobMatch</h4>
              <p>Ajoutez "Angular Testing" à vos compétences pour augmenter votre score de matching de 15%.</p>
            </div>
          </div>
        </div>

        <div class="jm-card jm-card-premium">
          <h3>Localisation</h3>
          <p class="text-muted small mb-3">Postes disponibles près de vous (Tunis)</p>
          <div class="jm-location-stat">
            <div class="loc-val">{{ stats.localJobs }}</div>
            <div class="loc-lab">Offres à moins de 20km</div>
          </div>
          <button class="jm-btn jm-btn-primary w-100 mt-3">
            Voir sur la carte
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .jm-page-header { display: flex; justify-content: space-between; align-items: center; padding: 40px; border-radius: 30px; margin-bottom: 32px; box-shadow: 0 20px 40px rgba(0,0,0,0.05); border: 1px solid rgba(255,255,255,0.6); background: linear-gradient(135deg, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.4) 100%); backdrop-filter: blur(20px); }
    .jm-header-info h1 { font-size: 2.5rem; margin-bottom: 6px; font-weight: 800; }
    .text-gradient { background: var(--grad-primary); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    
    .jm-stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
    .jm-stat-item { display: flex; align-items: center; gap: 20px; padding: 28px; border-radius: 24px; transition: transform 0.3s; }
    .jm-stat-item:hover { transform: translateY(-5px); }
    .jm-stat-circle { width: 60px; height: 60px; border-radius: 18px; display: flex; align-items: center; justify-content: center; font-size: 1.6rem; box-shadow: 0 8px 16px rgba(0,0,0,0.05); }
    .jm-stat-circle.p-light { background: var(--primary-light); color: var(--primary); }
    .jm-stat-circle.s-light { background: var(--secondary-light); color: var(--secondary); }
    .jm-stat-circle.i-light { background: #f0f9ff; color: #0ea5e9; }
    .jm-stat-data { display: flex; flex-direction: column; }
    .jm-stat-data .val { font-size: 1.8rem; font-weight: 800; line-height: 1; margin-bottom: 6px; }
    .jm-stat-data .lab { color: var(--text-muted); font-size: 0.85rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; }

    .jm-chart-legend { display: flex; gap: 16px; }
    .leg-item { font-size: 0.75rem; font-weight: 800; color: var(--text-muted); display: flex; align-items: center; gap: 6px; }
    .leg-item i { font-size: 0.5rem; }
    .leg-item i.vues { color: #0ea5e9; }
    .leg-item i.apps { color: #f43f5e; }

    .jm-dashboard-grid { display: grid; grid-template-columns: 1fr 360px; gap: 32px; align-items: start; }
    .jm-section-title h2 { font-size: 1.5rem; font-weight: 800; }
    .fw-800 { font-weight: 800; }
    .badge-ai { font-size: 0.65rem; background: var(--grad-primary); color: white; padding: 4px 10px; border-radius: 20px; vertical-align: middle; margin-left: 8px; text-transform: uppercase; }
    
    .jm-select { padding: 8px 16px; border-radius: 10px; border: 1px solid var(--border-color); font-weight: 700; font-size: 0.85rem; color: var(--text-main); outline: none; }
    
    .jm-ai-tip { display: flex; gap: 20px; padding: 10px; }
    .tip-icon { width: 44px; height: 44px; border-radius: 12px; background: #fffbeb; color: #f59e0b; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; flex-shrink: 0; }
    .tip-body h4 { font-size: 1.05rem; font-weight: 800; margin-bottom: 4px; }
    .tip-body p { font-size: 0.9rem; color: var(--text-muted); font-weight: 500; line-height: 1.5; }

    .jm-location-stat { background: var(--bg-main); padding: 24px; border-radius: 16px; text-align: center; border: 1px dashed var(--border-color); }
    .loc-val { font-size: 2.2rem; font-weight: 800; color: var(--primary); }
    .loc-lab { font-size: 0.8rem; font-weight: 700; color: var(--text-muted); }

    .jm-card-premium { background: var(--grad-primary); color: white; border-radius: 28px; padding: 32px; border: none; }
    .jm-card-premium h3 { color: white; margin-bottom: 12px; }
    
    .jm-loading { text-align: center; padding: 100px 0; color: var(--text-muted); font-weight: 700; }
    
    .h-100 { height: 100%; }
    .p-4 { padding: 24px; }
    .mt-4 { margin-top: 1.5rem; }
    
    @media (max-width: 1024px) {
      .jm-dashboard-grid { grid-template-columns: 1fr; }
      .jm-stats-row { grid-template-columns: 1fr; }
      .jm-row { flex-direction: column; }
    }
  `]
})
export class StudentDashboardComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  stats = {
    jobsCount: 0,
    applicationsCount: 0,
    avgMatchScore: 0,
    localJobs: 0
  };
  topMatches: Job[] = [];
  loading = false;

  // Charts Data
  scoreData: ChartData<'doughnut'> = {
    labels: ['Completed', 'Missing'],
    datasets: [{ data: [85, 15], backgroundColor: ['#4f46e5', '#e2e8f0'], hoverBackgroundColor: ['#4338ca', '#cbd5e1'], borderWidth: 0 }]
  };
  doughnutOptions: ChartOptions<'doughnut'> = {
    cutout: '75%',
    plugins: { legend: { display: false }, tooltip: { enabled: false } }
  };

  lineOptions: ChartOptions<'line'> = {
    plugins: { legend: { display: false } },
  };

  activityData: ChartData<'line'> = {
    labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
    datasets: [
      {
        label: 'Vues Profil',
        data: [12, 19, 3, 10, 8, 15, 22],
        borderColor: '#0ea5e9',
        backgroundColor: 'rgba(14, 165, 233, 0.15)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: '#fff',
        pointBorderWidth: 2
      },
      {
        label: 'Candidatures',
        data: [1, 2, 1, 3, 2, 4, 3],
        borderColor: '#f43f5e',
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: '#fff',
        pointBorderWidth: 2
      }
    ]
  };

  constructor(private studentService: StudentService) { }

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.loading = true;
    this.studentService.getDashboardStats()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data: any) => {
          this.stats = {
            jobsCount: data.jobsCount ?? 0,
            applicationsCount: data.applicationsCount ?? 0,
            avgMatchScore: data.avgMatchScore ?? 0,
            localJobs: data.localJobs ?? 0
          };
          this.topMatches = data.topMatches ?? [];

          // Update charts with real data if available
          if (data.avgMatchScore) {
            this.scoreData = {
              ...this.scoreData,
              datasets: [{ data: [data.avgMatchScore, 100 - data.avgMatchScore], backgroundColor: ['#4f46e5', '#e2e8f0'], borderWidth: 0 }]
            };
          }

          this.loading = false;
        },
        error: () => { this.loading = false; }
      });
  }
}
