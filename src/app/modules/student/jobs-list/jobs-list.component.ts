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
  templateUrl: './jobs-list.component.html',
  styleUrls: ['./jobs-list.component.css']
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
