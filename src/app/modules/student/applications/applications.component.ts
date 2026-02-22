import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { StudentService } from '../../../core/services/student.service';
import { Application } from '../../../core/models/application.model';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';

@Component({
  selector: 'app-applications',
  standalone: true,
  imports: [CommonModule, RouterLink, LoaderComponent],
  templateUrl: './applications.component.html',
  styleUrls: ['./applications.component.css']
})
export class ApplicationsComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  applications: Application[] = [];
  loading = true;

  constructor(private studentService: StudentService) { }

  ngOnInit(): void {
    this.loadApplications();
  }

  loadApplications(): void {
    this.loading = true;
    this.studentService.getApplications()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (apps) => {
          this.applications = apps;
          this.loading = false;
        },
        error: () => (this.loading = false)
      });
  }

  getStatusClass(status: string): string {
    return `bg-${status}`;
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'pending': return 'bi-hourglass-split';
      case 'viewed': return 'bi-eye';
      case 'accepted': return 'bi-check-circle';
      case 'rejected': return 'bi-x-circle';
      default: return 'bi-question-circle';
    }
  }

  getBadgeClass(status: string): string {
    switch (status) {
      case 'pending': return 'bg-secondary';
      case 'viewed': return 'bg-info text-dark';
      case 'accepted': return 'bg-success';
      case 'rejected': return 'bg-danger';
      default: return 'bg-secondary';
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'pending': return 'En attente';
      case 'viewed': return 'Consultée';
      case 'accepted': return 'Acceptée';
      case 'rejected': return 'Refusée';
      default: return status;
    }
  }
}
