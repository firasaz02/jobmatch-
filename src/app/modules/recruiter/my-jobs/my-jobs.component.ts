import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ToastrService } from 'ngx-toastr';
import { RecruiterService } from '../../../core/services/recruiter.service';
import { Job } from '../../../core/models/job.model';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';

@Component({
  selector: 'app-my-jobs',
  standalone: true,
  imports: [CommonModule, RouterLink, LoaderComponent],
  templateUrl: './my-jobs.component.html',
  styleUrls: ['./my-jobs.component.css']
})
export class MyJobsComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  jobs: Job[] = [];
  loading = true;

  constructor(
    private recruiterService: RecruiterService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.loadJobs();
  }

  loadJobs(): void {
    this.loading = true;
    this.recruiterService.getMyJobs()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (jobs) => {
          this.jobs = jobs;
          this.loading = false;
        },
        error: () => (this.loading = false)
      });
  }

  deleteJob(id: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette offre ?')) {
      this.recruiterService.deleteJob(id)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            this.jobs = this.jobs.filter(j => j.id !== id);
            this.toastr.success('L\'offre a été supprimée avec succès.');
          },
          error: () => this.toastr.error('Erreur lors de la suppression de l\'offre.')
        });
    }
  }
}
