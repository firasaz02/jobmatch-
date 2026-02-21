import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AdminService } from '../../../core/services/admin.service';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { StatChartComponent } from '../../../shared/components/stat-chart/stat-chart.component';
import { ChartData, ChartOptions } from 'chart.js';

@Component({
  selector: 'app-stats',
  standalone: true,
  imports: [CommonModule, LoaderComponent, StatChartComponent],
  template: `
    <div class="page-header mb-4">
      <h2><i class="bi bi-graph-up me-2"></i>Statistiques de la plateforme</h2>
      <p class="text-muted">Vue d'ensemble des performances et de l'activité du site</p>
    </div>

    <div *ngIf="loading" class="py-5">
      <app-loader message="Calcul des statistiques..."></app-loader>
    </div>

    <div *ngIf="!loading && stats" class="stats-grid">
      <div class="row g-4 mb-4">
        <!-- Main Stats -->
        <div class="col-md-6 col-xl-3">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-body">
              <div class="d-flex align-items-center mb-3">
                <div class="icon-shape bg-primary text-white rounded-3 p-3 me-3">
                  <i class="bi bi-people fs-3"></i>
                </div>
                <div>
                  <h6 class="text-muted mb-0">Utilisateurs</h6>
                  <h3 class="fw-bold mb-0">{{ stats.users }}</h3>
                </div>
              </div>
              <div class="progress" style="height: 4px;">
                <div class="progress-bar bg-primary" role="progressbar" [style.width]="'70%'"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="col-md-6 col-xl-3">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-body">
              <div class="d-flex align-items-center mb-3">
                <div class="icon-shape bg-success text-white rounded-3 p-3 me-3">
                  <i class="bi bi-briefcase fs-3"></i>
                </div>
                <div>
                  <h6 class="text-muted mb-0">Offres</h6>
                  <h3 class="fw-bold mb-0">{{ stats.jobs }}</h3>
                </div>
              </div>
              <div class="progress" style="height: 4px;">
                <div class="progress-bar bg-success" role="progressbar" [style.width]="'55%'"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="col-md-6 col-xl-3">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-body">
              <div class="d-flex align-items-center mb-3">
                <div class="icon-shape bg-info text-white rounded-3 p-3 me-3">
                  <i class="bi bi-file-earmark-check fs-3"></i>
                </div>
                <div>
                  <h6 class="text-muted mb-0">Candidatures</h6>
                  <h3 class="fw-bold mb-0">{{ stats.applications }}</h3>
                </div>
              </div>
              <div class="progress" style="height: 4px;">
                <div class="progress-bar bg-info" role="progressbar" [style.width]="'85%'"></div>
              </div>
            </div>
          </div>
        </div>

        <div class="col-md-6 col-xl-3">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-body">
              <div class="d-flex align-items-center mb-3">
                <div class="icon-shape bg-warning text-white rounded-3 p-3 me-3">
                  <i class="bi bi-cpu fs-3"></i>
                </div>
                <div>
                  <h6 class="text-muted mb-0">Matchings AI</h6>
                  <h3 class="fw-bold mb-0">{{ stats.matches }}</h3>
                </div>
              </div>
              <div class="progress" style="height: 4px;">
                <div class="progress-bar bg-warning" role="progressbar" [style.width]="'40%'"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Charts Section -->
      <div class="row g-4">
        <div class="col-lg-8">
          <div class="card border-0 shadow-sm p-4">
            <div class="d-flex justify-content-between align-items-center mb-4">
              <h5 class="fw-bold mb-0">Évolution de la plateforme</h5>
              <div class="d-flex gap-3">
                <span class="small fw-bold text-muted"><i class="bi bi-circle-fill text-primary me-1" style="font-size: 0.6rem"></i> Utilisateurs</span>
                <span class="small fw-bold text-muted"><i class="bi bi-circle-fill text-info me-1" style="font-size: 0.6rem"></i> Offres</span>
              </div>
            </div>
            <app-stat-chart type="line" [data]="growthData" [options]="lineOptions" height="350px"></app-stat-chart>
          </div>
        </div>
        <div class="col-lg-4">
          <div class="card border-0 shadow-sm p-4">
            <h5 class="fw-bold mb-4">Répartition des Candidats</h5>
            <app-stat-chart type="doughnut" [data]="userDistData" [options]="doughnutOptions" height="300px"></app-stat-chart>
          </div>
        </div>
        <div class="col-lg-12">
          <div class="card border-0 shadow-sm p-4">
            <h5 class="fw-bold mb-4">Performance des Offres par Catégorie</h5>
            <app-stat-chart type="bar" [data]="categoryData" [options]="barOptions" height="300px"></app-stat-chart>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .icon-shape {
      width: 60px;
      height: 60px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  `]
})
export class StatsComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  stats: any = null;
  loading = true;

  // Charts Config
  lineOptions: ChartOptions<'line'> = {
    plugins: { legend: { display: false } },
  };

  doughnutOptions: ChartOptions<'doughnut'> = {
    cutout: '70%',
    plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, font: { weight: 600 } } } }
  };

  barOptions: ChartOptions<'bar'> = {
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false } },
      y: { beginAtZero: true }
    }
  };

  growthData: ChartData<'line'> = {
    labels: ['Jan', 'Fev', 'Mar', 'Avr', 'Mai', 'Juin'],
    datasets: [
      {
        label: 'Utilisateurs',
        data: [65, 120, 180, 240, 310, 450],
        borderColor: '#4f46e5',
        backgroundColor: 'rgba(79, 70, 229, 0.1)',
        fill: true,
        tension: 0.4
      },
      {
        label: 'Offres',
        data: [35, 70, 100, 160, 200, 280],
        borderColor: '#0ea5e9',
        tension: 0.4
      }
    ]
  };

  userDistData: ChartData<'doughnut'> = {
    labels: ['Candidats', 'Recruteurs', 'Entreprises'],
    datasets: [{
      data: [450, 85, 45],
      backgroundColor: ['#4f46e5', '#0ea5e9', '#f43f5e'],
      borderWidth: 0
    }]
  };

  categoryData: ChartData<'bar'> = {
    labels: ['IT', 'Design', 'Marketing', 'Finance', 'Ventes'],
    datasets: [{
      label: 'Offres',
      data: [120, 85, 45, 30, 60],
      backgroundColor: (ctx) => {
        const colors = ['#4f46e5', '#6366f1', '#8b5cf6', '#d946ef', '#f43f5e'];
        return colors[ctx.dataIndex];
      },
      borderRadius: 8
    }]
  };

  constructor(private adminService: AdminService) { }

  ngOnInit(): void {
    this.loadStats();
  }

  loadStats(): void {
    this.loading = true;
    this.adminService.getDashboard()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.stats = data;
          this.loading = false;
        },
        error: () => (this.loading = false)
      });
  }
}
