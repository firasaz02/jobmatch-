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
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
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
