import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../../core/services/admin.service';
import { StatChartComponent } from '../../../shared/components/stat-chart/stat-chart.component';
import { ChartData, ChartOptions } from 'chart.js';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, StatChartComponent],
  template: `
    <div class="jm-page-header">
      <div class="jm-header-info">
        <h1>Panneau <span class="text-gradient">Admin</span></h1>
        <p>Aperçu global de la plateforme JobMatch AI.</p>
      </div>
      <div class="jm-header-actions">
        <button class="jm-btn jm-btn-outline">
          <i class="bi bi-download"></i> Rapport Global
        </button>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="jm-row mb-4">
      <div class="jm-col jm-col-8">
        <div class="jm-card jm-glass h-100 p-4">
          <div class="d-flex justify-content-between align-items-center mb-4">
            <h4 class="m-0 fw-800">Croissance de la Plateforme</h4>
            <div class="jm-chart-legend">
              <span class="leg-item"><i class="bi bi-circle-fill users"></i> Utilisateurs</span>
              <span class="leg-item"><i class="bi bi-circle-fill jobs"></i> Offres</span>
            </div>
          </div>
          <app-stat-chart type="line" [data]="growthData" [options]="lineOptions" height="300px"></app-stat-chart>
        </div>
      </div>
      <div class="jm-col jm-col-4">
        <div class="jm-card jm-glass h-100 p-4">
          <h4 class="mb-4 fw-800">Répartition Utilisateurs</h4>
          <app-stat-chart type="doughnut" [data]="userDistData" [options]="doughnutOptions" height="250px"></app-stat-chart>
        </div>
      </div>
    </div>

    <!-- KPI Grid -->
    <div class="jm-stats-grid mb-4">
      <div class="jm-stat-card jm-glass">
        <div class="jm-stat-icon p-light"><i class="bi bi-people"></i></div>
        <div class="jm-stat-content">
          <div class="jm-stat-value">{{ stats.users }}</div>
          <div class="jm-stat-label">Utilisateurs</div>
        </div>
      </div>
      <div class="jm-stat-card jm-glass">
        <div class="jm-stat-icon s-light"><i class="bi bi-briefcase"></i></div>
        <div class="jm-stat-content">
          <div class="jm-stat-value">{{ stats.jobs }}</div>
          <div class="jm-stat-label">Offres actives</div>
        </div>
      </div>
      <div class="jm-stat-card jm-glass">
        <div class="jm-stat-icon a-light"><i class="bi bi-file-earmark-text"></i></div>
        <div class="jm-stat-content">
          <div class="jm-stat-value">{{ stats.applications }}</div>
          <div class="jm-stat-label">Candidatures</div>
        </div>
      </div>
      <div class="jm-stat-card jm-glass">
        <div class="jm-stat-icon i-light"><i class="bi bi-cpu"></i></div>
        <div class="jm-stat-content">
          <div class="jm-stat-value">{{ stats.matches }}</div>
          <div class="jm-stat-label">Matchs IA</div>
        </div>
      </div>
    </div>

    <div class="jm-dashboard-content">
      <!-- Activity Section -->
      <div class="jm-main-section">
        <div class="jm-card jm-glass no-padding">
          <div class="jm-section-header px-4 pt-4">
            <h3>Flux d'Activité Système</h3>
            <a routerLink="/admin/users" class="jm-link">Audit complet</a>
          </div>
          
          <div *ngIf="loading" class="jm-loading">
            <div class="jm-spinner"></div>
            <span>Analyse des logs système...</span>
          </div>

          <div *ngIf="!loading" class="jm-activity-list mt-2">
            <div *ngFor="let activity of recentActivity" class="jm-activity-item px-4">
              <div class="jm-activity-icon" [style.background-color]="'var(--' + (activity.color || 'primary') + '-light)'" 
                   [style.color]="'var(--' + (activity.color || 'primary') + ')'">
                <i [className]="activity.icon"></i>
              </div>
              <div class="jm-activity-info">
                <div class="jm-activity-title">{{ activity.action }}</div>
                <div class="jm-activity-subtitle">{{ activity.details }}</div>
              </div>
              <div class="jm-activity-time">{{ activity.time }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Controls -->
      <div class="jm-side-section">
        <div class="jm-card jm-glass mb-4">
          <h3>Contrôles</h3>
          <div class="jm-action-list">
            <a routerLink="/admin/users" class="jm-action-item">
              <i class="bi bi-shield-lock"></i>
              <span>Gestion des privilèges</span>
            </a>
            <a routerLink="/admin/jobs" class="jm-action-item">
              <i class="bi bi-check2-all"></i>
              <span>Modération contenu</span>
            </a>
            <a routerLink="/admin/stats" class="jm-action-item">
              <i class="bi bi-graph-up-arrow"></i>
              <span>Analytique</span>
            </a>
          </div>
        </div>

        <div class="jm-card jm-card-premium">
          <div class="jm-premium-icon"><i class="bi bi-hdd-network"></i></div>
          <h3>État du Serveur</h3>
          <div class="jm-server-info mt-3">
            <div class="jm-stat-mini">
              <div class="mini-label"><span>CPU</span><span>12%</span></div>
              <div class="jm-progress"><div class="jm-bar" style="width: 12%"></div></div>
            </div>
            <div class="jm-stat-mini mt-3">
              <div class="mini-label"><span>RAM</span><span>45%</span></div>
              <div class="jm-progress"><div class="jm-bar" style="width: 45%"></div></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .jm-page-header { display: flex; justify-content: space-between; align-items: center; padding: 40px; border-radius: 30px; margin-bottom: 32px; box-shadow: 0 20px 40px rgba(0,0,0,0.05); border: 1px solid rgba(255,255,255,0.6); background: linear-gradient(135deg, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0.4) 100%); backdrop-filter: blur(20px); }
    .jm-header-info h1 { font-size: 2.5rem; margin-bottom: 6px; font-weight: 800; }
    .text-gradient { background: var(--grad-primary); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    
    .jm-row { display: flex; gap: 24px; }
    .jm-col { flex: 1; }
    .jm-col-8 { flex: 0 0 calc(66.66% - 12px); max-width: calc(66.66% - 12px); }
    .jm-col-4 { flex: 0 0 calc(33.33% - 12px); max-width: calc(33.33% - 12px); }

    .jm-stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; }
    .jm-stat-card { display: flex; align-items: center; gap: 20px; padding: 28px; border-radius: 24px; transition: transform 0.3s; }
    .jm-stat-card:hover { transform: translateY(-5px); }
    .jm-stat-icon { width: 60px; height: 60px; border-radius: 18px; display: flex; align-items: center; justify-content: center; font-size: 1.6rem; flex-shrink: 0; box-shadow: 0 8px 16px rgba(0,0,0,0.05); }
    .jm-stat-icon.p-light { background: var(--primary-light); color: var(--primary); }
    .jm-stat-icon.s-light { background: var(--secondary-light); color: var(--secondary); }
    .jm-stat-icon.a-light { background: #fff1f2; color: #f43f5e; }
    .jm-stat-icon.i-light { background: #f0f9ff; color: #0ea5e9; }
    .jm-stat-value { font-size: 1.8rem; font-weight: 800; line-height: 1; margin-bottom: 6px; }
    .jm-stat-label { color: var(--text-muted); font-size: 0.85rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; }

    .jm-chart-legend { display: flex; gap: 16px; }
    .leg-item { font-size: 0.75rem; font-weight: 800; color: var(--text-muted); display: flex; align-items: center; gap: 6px; }
    .leg-item i { font-size: 0.5rem; }
    .leg-item i.users { color: #6366f1; }
    .leg-item i.jobs { color: #0ea5e9; }
    
    .jm-dashboard-content { display: grid; grid-template-columns: 1fr 360px; gap: 32px; align-items: start; }
    .jm-section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
    .jm-section-header h3 { font-size: 1.25rem; font-weight: 800; }
    .fw-800 { font-weight: 800; }
    .jm-link { color: var(--primary); font-weight: 800; text-decoration: none; font-size: 0.85rem; }
    
    .jm-activity-item { display: flex; align-items: center; padding: 20px 0; border-bottom: 1px solid rgba(226, 232, 240, 0.6); transition: all 0.3s; margin: 0 -8px; padding: 16px 24px; }
    .jm-activity-item:hover { background: rgba(255, 255, 255, 0.6); }
    .jm-activity-icon { width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; margin-right: 16px; font-size: 1.2rem; flex-shrink: 0; }
    .jm-activity-title { font-weight: 800; font-size: 0.95rem; margin-bottom: 2px; }
    .jm-activity-time { font-size: 0.8rem; color: var(--text-muted); font-weight: 700; background: white; padding: 4px 10px; border-radius: 20px; border: 1px solid var(--border-color); }
    
    .jm-action-item { display: flex; align-items: center; gap: 14px; padding: 16px; text-decoration: none; color: var(--text-main); border-radius: 16px; transition: all 0.3s; font-weight: 700; font-size: 0.9rem; background: rgba(248, 250, 252, 0.5); }
    .jm-action-item:hover { background: white; color: var(--primary); transform: translateX(8px); box-shadow: 0 4px 12px rgba(0,0,0,0.05); }
    .jm-action-item i { font-size: 1.25rem; color: var(--text-muted); transition: color 0.3s; }
    .jm-action-item:hover i { color: var(--primary); }
    
    .jm-card-premium { background: var(--grad-primary); color: white; border-radius: 28px; padding: 32px; border: none; }
    .jm-premium-icon { font-size: 3rem; color: rgba(255,255,255,0.4); margin-bottom: 16px; }
    .mini-label { display: flex; justify-content: space-between; margin-bottom: 6px; opacity: 0.8; }
    .jm-progress { height: 8px; background: rgba(255,255,255,0.2); border-radius: 100px; overflow: hidden; }
    .jm-bar { height: 100%; background: white; border-radius: 100px; }
    
    .h-100 { height: 100%; }
    .p-4 { padding: 24px; }

    @media (max-width: 1200px) {
      .jm-stats-grid { grid-template-columns: repeat(2, 1fr); }
      .jm-dashboard-content { grid-template-columns: 1fr; }
      .jm-row { flex-direction: column; }
      .jm-col-8, .jm-col-4 { flex: 0 0 100%; max-width: 100%; }
    }
  `]
})
export class AdminDashboardComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  /** Fixed: was hardcoded mock data — now filled from real API */
  stats = { users: 0, jobs: 0, applications: 0, matches: 0 };
  recentActivity: any[] = [];
  loading = false;

  lineOptions: ChartOptions<'line'> = {
    plugins: { legend: { display: false } },
  };

  // Charts Data
  growthData: ChartData<'line'> = {
    labels: ['Jan', 'Fev', 'Mar', 'Avr', 'Mai', 'Juin'],
    datasets: [
      {
        label: 'Utilisateurs',
        data: [65, 120, 180, 240, 310, 450],
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99, 102, 241, 0.15)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: '#fff'
      },
      {
        label: 'Offres',
        data: [15, 30, 45, 60, 90, 120],
        borderColor: '#0ea5e9',
        tension: 0.4,
        pointRadius: 4,
        pointBackgroundColor: '#fff'
      }
    ]
  };

  userDistData: ChartData<'doughnut'> = {
    labels: ['Diplômés', 'Recruteurs', 'Admins'],
    datasets: [{ data: [300, 50, 5], backgroundColor: ['#0ea5e9', '#f43f5e', '#64748b'], borderWidth: 0 }]
  };
  doughnutOptions: ChartOptions<'doughnut'> = {
    cutout: '70%',
    plugins: { legend: { position: 'right', labels: { usePointStyle: true, font: { weight: 600 } } } }
  }

  constructor(private adminService: AdminService) { }

  ngOnInit(): void {
    this.loading = true;
    this.adminService.getDashboard()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data: any) => {
          this.stats = {
            users: data.users ?? 0,
            jobs: data.jobs ?? 0,
            applications: data.applications ?? 0,
            matches: data.matches ?? 0
          };
          this.recentActivity = data.recentActivity ?? [];
          this.loading = false;
        },
        error: () => { this.loading = false; }
      });
  }
}
