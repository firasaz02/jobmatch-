import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ToastrService } from 'ngx-toastr';
import { StudentService } from '../../../core/services/student.service';
import { Job } from '../../../core/models/job.model';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';

@Component({
  selector: 'app-job-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, LoaderComponent],
  templateUrl: './job-detail.component.html',
  styleUrls: ['./job-detail.component.css']
})
export class JobDetailComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  job: Job | null = null;
  loading = true;
  applying = false;

  constructor(
    private route: ActivatedRoute,
    private studentService: StudentService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.loadJob(+id);
    } else {
      this.loading = false;
    }
  }

  loadJob(id: number): void {
    this.loading = true;
    this.studentService.getJob(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (job) => {
          this.job = job;
          this.loading = false;
        },
        error: () => (this.loading = false)
      });
  }

  apply(): void {
    if (!this.job) return;

    if (!confirm('Voulez-vous vraiment postuler à cette offre ? une fois envoyé, vous ne pourrez plus modifier votre candidature.')) {
      return;
    }

    this.applying = true;
    this.studentService.applyToJob(this.job.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.toastr.success('Votre candidature a été envoyée avec succès !');
          this.applying = false;
        },
        error: () => {
          this.toastr.error('Erreur lors de l\'envoi de la candidature.');
          this.applying = false;
        }
      });
  }
}
