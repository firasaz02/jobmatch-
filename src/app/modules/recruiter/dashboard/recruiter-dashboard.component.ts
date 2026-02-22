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
  templateUrl: './recruiter-dashboard.component.html',
  styleUrls: ['./recruiter-dashboard.component.css']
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
