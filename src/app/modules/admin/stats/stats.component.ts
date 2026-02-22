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
  templateUrl: './stats.component.html',
  styleUrls: ['./stats.component.css']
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
