import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { StudentService } from '../../../core/services/student.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './student-profile.component.html',
  styleUrls: ['./student-profile.component.css']
})
export class StudentProfileComponent implements OnInit {
  profileForm!: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private studentService: StudentService,
    private toastr: ToastrService
  ) { }

  ngOnInit() {
    this.initForm();
    this.loadProfile();
  }

  private initForm() {
    this.profileForm = this.fb.group({
      name: ['', Validators.required],
      title: [''],
      bio: [''],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      location: [''],
      education: [''],
      skills: ['']
    });
  }

  loadProfile() {
    this.studentService.getProfile().subscribe(data => {
      // transform skills array to string for input
      const preparedData = {
        ...data,
        skills: Array.isArray(data.skills) ? data.skills.join(', ') : data.skills
      };
      this.profileForm.patchValue(preparedData);
    });
  }

  saveProfile() {
    if (this.profileForm.invalid) return;
    this.loading = true;

    // convert skills string back to array if needed
    const formData = { ...this.profileForm.value };
    if (typeof formData.skills === 'string') {
      formData.skills = formData.skills.split(',').map((s: string) => s.trim()).filter((s: string) => s.length > 0);
    }

    this.studentService.updateProfile(formData).subscribe({
      next: () => {
        this.toastr.success('Profil mis à jour avec succès');
        this.loading = false;
        this.profileForm.markAsPristine();
      },
      error: () => {
        this.toastr.error('Erreur lors de la mise à jour');
        this.loading = false;
      }
    });
  }
}
