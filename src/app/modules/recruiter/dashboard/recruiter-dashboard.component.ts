import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { RecruiterService } from '../../../core/services/recruiter.service';
import { StatChartComponent } from '../../../shared/components/stat-chart/stat-chart.component';
import { ChartData, ChartOptions } from 'chart.js';

@Component({
  selector: 'app-recruiter-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, StatChartComponent],
  template: `
    <div class="jm-page-header jm-glass">
      <div class="jm-header-info">
        <h1>Dashboard <span class="text-gradient">Recruteur</span></h1>
        <p>Bienvenue chez TechCo, voici l'analyse de vos talents.</p>
      </div>
      <div class="jm-header-actions">
        <a routerLink="/recruiter/post-job" class="jm-btn jm-btn-primary">
          <i class="bi bi-plus-lg"></i> Publier une offre
        </a>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="jm-row mb-4">
      <div class="jm-col jm-col-6">
        <div class="jm-card jm-glass h-100 p-4">
          <div class="d-flex justify-content-between align-items-center mb-4">
            <h4 class="m-0 fw-800">Pipeline Candidats</h4>
            <span class="jm-badge jm-badge-primary">Temps Réel</span>
          </div>
          <app-stat-chart type="bar" [data]="pipelineData" [options]="barOptions" height="300px"></app-stat-chart>
        </div>
      </div>
      <div class="jm-col jm-col-6">
        <div class="jm-card jm-glass h-100 p-4">
          <div class="d-flex justify-content-between align-items-center mb-4">
            <h4 class="m-0 fw-800">Activité Hebdomadaire</h4>
            <div class="jm-chart-legend">
              <span class="leg-item"><i class="bi bi-circle-fill vues"></i> Vues</span>
              <span class="leg-item"><i class="bi bi-circle-fill apps"></i> Candidatures</span>
            </div>
          </div>
          <app-stat-chart type="line" [data]="activityData" [options]="lineOptions" height="300px"></app-stat-chart>
        </div>
      </div>
    </div>

    <!-- Recruiter KPI Stats -->
    <div class="jm-stats-row mb-4">
      <div class="jm-stat-item jm-glass">
        <div class="jm-stat-circle s-light"><i class="bi bi-briefcase-fill"></i></div>
        <div class="jm-stat-data">
          <span class="val">{{ stats.jobsPosted }}</span>
          <span class="lab">Offres Actives</span>
        </div>
      </div>
      <div class="jm-stat-item jm-glass">
        <div class="jm-stat-circle p-light"><i class="bi bi-people-fill"></i></div>
        <div class="jm-stat-data">
          <span class="val">{{ stats.totalCandidates }}</span>
          <span class="lab">Candidats IA Match</span>
        </div>
      </div>
      <div class="jm-stat-item jm-glass">
        <div class="jm-stat-circle a-light"><i class="bi bi-graph-up-arrow"></i></div>
        <div class="jm-stat-data">
          <span class="val">{{ stats.avgMatchScore }}%</span>
          <span class="lab">Qualité Moyenne</span>
        </div>
      </div>
    </div>

    <div class="jm-dashboard-grid">
      <!-- Activity Feed -->
      <div class="jm-main-section">
        <div class="jm-card jm-glass">
          <div class="jm-section-header d-flex justify-content-between align-items-center mb-4">
            <h3 class="fw-800 m-0">Activité Récente</h3>
            <a routerLink="/recruiter/my-jobs" class="jm-link">Gestion complète <i class="bi bi-chevron-right"></i></a>
          </div>
          
          <div *ngIf="loading" class="jm-loading">
            <div class="jm-spinner"></div>
            <span>Synchronisation des données...</span>
          </div>

          <div *ngIf="!loading" class="jm-activity-list">
            <div *ngFor="let activity of recentActivity" class="jm-activity-item">
              <div class="jm-activity-icon" [style.background-color]="'var(--' + (activity.color || 'primary') + '-light)'" 
                   [style.color]="'var(--' + (activity.color || 'primary') + ')'">
                <i [className]="activity.icon"></i>
              </div>
              <div class="jm-activity-info">
                <div class="jm-activity-title">{{ activity.title }}</div>
                <div class="jm-activity-subtitle">{{ activity.subtitle }}</div>
              </div>
              <div class="jm-activity-time">{{ activity.time }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Tools Sidebar -->
      <div class="jm-side-section">
        <div class="jm-card jm-glass mb-4">
          <h4 class="fw-800 mb-3">Outils Recruteur</h4>
          <div class="jm-action-list">
            <a routerLink="/recruiter/post-job" class="jm-action-item">
              <div class="action-icon"><i class="bi bi-plus-circle"></i></div>
              <span>Nouvelle offre</span>
            </a>
            <a routerLink="/recruiter/my-jobs" class="jm-action-item">
              <div class="action-icon"><i class="bi bi-kanban"></i></div>
              <span>Workflow Candidats</span>
            </a>
            <a routerLink="/recruiter/company-profile" class="jm-action-item">
              <div class="action-icon"><i class="bi bi-stars"></i></div>
              <span>Marque Employeur</span>
            </a>
          </div>
        </div>

        <div class="jm-card jm-card-premium">
          <div class="jm-premium-tag">PREMIUM</div>
          <h3>Plan Recruteur Pro</h3>
          <p class="small opacity-75">Accédez aux profils diplômés les plus pertinents avec l'IA avancée.</p>
          <button class="jm-btn jm-btn-primary w-100 mt-3">Optimiser maintenant</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .jm-page-header { display: flex; justify-content: space-between; align-items: center; padding: 40px; border-radius: 30px; margin-bottom: 32px; box-shadow: 0 20px 40px rgba(0,0,0,0.05); border: 1px solid rgba(255,255,255,0.6); background: linear-gradient(135deg, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.4) 100%); backdrop-filter: blur(20px); }
    .jm-header-info h1 { font-size: 2.5rem; margin-bottom: 6px; font-weight: 800; letter-spacing: -0.04em; }
    .text-gradient { background: var(--grad-primary); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    
    .jm-row { display: flex; gap: 24px; }
    .jm-col { flex: 1; }
    .jm-col-6 { flex: 0 0 calc(50% - 12px); max-width: calc(50% - 12px); }

    .jm-stats-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
    .jm-stat-item { display: flex; align-items: center; gap: 20px; padding: 28px; border-radius: 24px; transition: transform 0.3s; }
    .jm-stat-item:hover { transform: translateY(-5px); }
    .jm-stat-circle { width: 60px; height: 60px; border-radius: 18px; display: flex; align-items: center; justify-content: center; font-size: 1.6rem; box-shadow: 0 8px 16px rgba(0,0,0,0.05); }
    .jm-stat-circle.p-light { background: var(--primary-light); color: var(--primary); }
    .jm-stat-circle.s-light { background: var(--secondary-light); color: var(--secondary); }
    .jm-stat-circle.a-light { background: #f0f9ff; color: #0ea5e9; }
    .jm-stat-data { display: flex; flex-direction: column; }
    .jm-stat-data .val { font-size: 1.8rem; font-weight: 800; line-height: 1; margin-bottom: 6px; }
    .jm-stat-data .lab { color: var(--text-muted); font-size: 0.85rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; }

    .jm-chart-legend { display: flex; gap: 16px; }
    .leg-item { font-size: 0.75rem; font-weight: 800; color: var(--text-muted); display: flex; align-items: center; gap: 6px; }
    .leg-item i { font-size: 0.5rem; }
    .leg-item i.vues { color: #0ea5e9; }
    .leg-item i.apps { color: #f43f5e; }

    .jm-dashboard-grid { display: grid; grid-template-columns: 1fr 360px; gap: 32px; align-items: start; }
    .fw-800 { font-weight: 800; }
    .jm-link { color: var(--primary); font-weight: 800; text-decoration: none; font-size: 0.9rem; transition: all 0.2s; display: inline-flex; align-items: center; gap: 6px; }
    .jm-link:hover { transform: translateX(5px); color: var(--primary-hover); }
    
    .jm-activity-item { display: flex; align-items: center; padding: 20px 0; border-bottom: 1px solid rgba(226, 232, 240, 0.6); transition: all 0.3s; border-radius: 16px; margin: 0 -8px; padding: 16px 8px; }
    .jm-activity-item:hover { background: rgba(255, 255, 255, 0.6); box-shadow: 0 4px 12px rgba(0,0,0,0.02); }
    .jm-activity-item:last-child { border-bottom: none; }
    .jm-activity-icon { width: 48px; height: 48px; border-radius: 14px; display: flex; align-items: center; justify-content: center; margin-right: 16px; font-size: 1.3rem; flex-shrink: 0; }
    .jm-activity-title { font-weight: 800; font-size: 1rem; margin-bottom: 2px; color: var(--text-main); }
    .jm-activity-subtitle { color: var(--text-muted); font-size: 0.85rem; font-weight: 500; }
    .jm-activity-time { font-size: 0.8rem; color: #94a3b8; font-weight: 700; }
    
    .jm-action-item { display: flex; align-items: center; gap: 16px; padding: 16px; text-decoration: none; color: var(--text-main); border-radius: 16px; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); border: 1px solid transparent; background: rgba(248, 250, 252, 0.5); }
    .jm-action-item:hover { background: white; border-color: var(--primary-light); transform: scale(1.02) translateX(8px); box-shadow: 0 10px 20px rgba(79, 70, 229, 0.08); color: var(--primary); }
    .action-icon { width: 40px; height: 40px; border-radius: 12px; background: white; color: var(--text-muted); display: flex; align-items: center; justify-content: center; font-size: 1.2rem; border: 1px solid var(--border-color); }
    .jm-action-item:hover .action-icon { background: var(--primary-light); color: var(--primary); border-color: transparent; }
    
    .jm-premium-tag { display: inline-block; padding: 6px 14px; background: rgba(255,255,255,0.3); border-radius: 100px; font-size: 0.7rem; font-weight: 800; margin-bottom: 16px; letter-spacing: 0.05em; }
    .jm-card-premium { background: var(--grad-primary); color: white; border-radius: 28px; padding: 32px; border: none; }
    .jm-card-premium h3 { color: white; }
    
    .h-100 { height: 100%; }
    .p-4 { padding: 24px; }

    @media (max-width: 1200px) {
      .jm-dashboard-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class RecruiterDashboardComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  stats = {
    jobsPosted: 0,
    totalCandidates: 0,
    avgMatchScore: 0,
    pendingReviews: 0
  };
  recentActivity: any[] = [];
  loading = false;

  // Charts Data
  pipelineData: ChartData<'bar'> = {
    labels: ['Nouveau', 'Vu', 'Entretien', 'Offre', 'Refusé'],
    datasets: [
      {
        label: 'Candidats',
        data: [12, 19, 8, 3, 5],
        backgroundColor: (ctx) => {
          const colors = ['#0ea5e9', '#6366f1', '#8b5cf6', '#d946ef', '#cbd5e1'];
          return colors[ctx.dataIndex];
        },
        borderRadius: 12,
        barThickness: 32,
      }
    ]
  };

  barOptions: ChartOptions<'bar'> = {
    indexAxis: 'y',
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { display: false } },
      y: { grid: { display: false }, border: { display: false } }
    }
  };

  activityData: ChartData<'line'> = {
    labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
    datasets: [
      {
        label: 'Vues',
        data: [65, 59, 80, 81, 72, 45, 90],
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
        data: [28, 48, 40, 19, 36, 27, 45],
        borderColor: '#f43f5e',
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: '#fff',
        pointBorderWidth: 2
      }
    ]
  };

  lineOptions: ChartOptions<'line'> = {
    plugins: { legend: { display: false } }, // Custom legend used in template
  };

  constructor(private recruiterService: RecruiterService) { }

  ngOnInit(): void {
    this.loadDashboard();
  }

  /** Fixed: was hardcoded mock data. Now calls real API. */
  loadDashboard(): void {
    this.loading = true;
    this.recruiterService.getDashboard()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data: any) => {
          this.stats = {
            jobsPosted: data.jobsPosted ?? 0,
            totalCandidates: data.totalCandidates ?? 0,
            avgMatchScore: data.avgMatchScore ?? 0,
            pendingReviews: data.pendingReviews ?? 0
          };
          this.recentActivity = data.recentActivity ?? [];
          this.loading = false;
        },
        error: () => { this.loading = false; }
      });
  }
}
