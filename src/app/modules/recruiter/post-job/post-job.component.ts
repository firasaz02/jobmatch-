import { Component, OnInit, DestroyRef, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { RecruiterService } from '../../../core/services/recruiter.service';

@Component({
  selector: 'app-post-job',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './post-job.component.html',
  styleUrls: ['./post-job.component.css']
})
export class PostJobComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);

  jobForm!: FormGroup;
  submitting = false;
  editing = false;
  jobId?: number;

  get skillsArray(): FormArray {
    return this.jobForm.get('skills') as FormArray;
  }

  constructor(
    private fb: FormBuilder,
    private recruiterService: RecruiterService,
    private route: ActivatedRoute,
    private router: Router,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.jobForm = this.fb.group({
      title: ['', Validators.required],
      description: ['', Validators.required],
      type: ['CDI', Validators.required],
      salary: [''],
      gouvernorat: ['Tunis', Validators.required],
      skills: this.fb.array([
        this.fb.control('Angular'),
        this.fb.control('Laravel')
      ])
    });

    // Fixed: was route.params.subscribe (never unsubscribed) – now one-shot snapshot read
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.editing = true;
      this.jobId = +id;
      this.loadJob(id);
    }
  }

  addSkill(): void {
    if (this.skillsArray.length < 10) {
      this.skillsArray.push(this.fb.control(''));
    }
  }

  removeSkill(index: number): void {
    this.skillsArray.removeAt(index);
  }

  onSubmit(): void {
    if (this.jobForm.invalid) return;
    this.submitting = true;
    const jobData = this.jobForm.value;

    const request = this.editing && this.jobId
      ? this.recruiterService.updateJob(this.jobId, jobData)
      : this.recruiterService.createJob(jobData);

    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.toastr.success(this.editing ? 'Offre mise à jour !' : 'Offre publiée !');
        this.router.navigate(['/recruiter/my-jobs']);
      },
      error: () => { this.submitting = false; }
    });
  }

  loadJob(id: string): void {
    this.recruiterService.getJob(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(job => {
        this.jobForm.patchValue(job);
        while (this.skillsArray.length) this.skillsArray.removeAt(0);
        job.skills.forEach(skill => this.skillsArray.push(this.fb.control(skill)));
      });
  }
}
