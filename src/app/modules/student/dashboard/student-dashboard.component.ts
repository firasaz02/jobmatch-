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
  templateUrl: './student-dashboard.component.html',
  styleUrls: ['./student-dashboard.component.css']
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
