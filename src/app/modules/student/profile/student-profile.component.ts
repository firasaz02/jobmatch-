import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { StudentService } from '../../../core/services/student.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="jm-page-header">
      <div class="jm-header-info">
        <h1>Mon Profil Professionnel</h1>
        <p>Gérez vos informations et votre visibilité auprès des recruteurs.</p>
      </div>
      <div class="jm-header-actions">
        <button class="jm-btn jm-btn-primary" [disabled]="loading || profileForm.pristine" (click)="saveProfile()">
          <span *ngIf="loading" class="jm-spinner"></span>
          {{ loading ? 'Enregistrement...' : 'Enregistrer' }}
        </button>
      </div>
    </div>

    <div class="jm-profile-layout">
      <!-- Left sidebar: Avatar & Bio -->
      <div class="jm-profile-aside">
        <div class="jm-card jm-profile-preview">
          <div class="jm-avatar-uploader">
            <img src="https://i.pravatar.cc/150?u=sarah" alt="Avatar">
            <button class="jm-btn-icon"><i class="bi bi-camera"></i></button>
          </div>
          <h2 class="mt-3">{{ profileForm.get('name')?.value }}</h2>
          <p class="jm-user-title">{{ profileForm.get('title')?.value || 'Diplômé' }}</p>
          <div class="jm-divider"></div>
          <div class="jm-contact-info">
            <div class="jm-info-item">
              <i class="bi bi-envelope"></i>
              <span>{{ profileForm.get('email')?.value }}</span>
            </div>
            <div class="jm-info-item">
              <i class="bi bi-geo-alt"></i>
              <span>{{ profileForm.get('location')?.value }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Main content: Form -->
      <div class="jm-profile-main">
        <div class="jm-card">
          <form [formGroup]="profileForm" class="jm-profile-form">
            <div class="jm-form-section">
              <h3>Informations Personnelles</h3>
              <div class="jm-form-grid">
                <div class="jm-form-group">
                  <label class="jm-label">Nom complet</label>
                  <input type="text" class="jm-input" formControlName="name">
                </div>
                <div class="jm-form-group">
                  <label class="jm-label">Titre professionnel</label>
                  <input type="text" class="jm-input" formControlName="title" placeholder="ex: Diplômé(e) en Génie Logiciel">
                </div>
                <div class="jm-form-group">
                  <label class="jm-label">Email</label>
                  <input type="email" class="jm-input" formControlName="email">
                </div>
                <div class="jm-form-group">
                  <label class="jm-label">Téléphone</label>
                  <input type="text" class="jm-input" formControlName="phone">
                </div>
              </div>
            </div>

            <div class="jm-divider my-4"></div>

            <div class="jm-form-section">
              <h3>À propos de moi</h3>
              <div class="jm-form-group">
                <label class="jm-label">Bio / Présentation</label>
                <textarea class="jm-input jm-textarea" formControlName="bio" rows="4" 
                  placeholder="Décrivez votre parcours et vos aspirations..."></textarea>
              </div>
            </div>

            <div class="jm-divider my-4"></div>

            <div class="jm-form-section">
              <h3>Compétences & Formation</h3>
              <div class="jm-form-group">
                <label class="jm-label">Établissement</label>
                <input type="text" class="jm-input" formControlName="education">
              </div>
              <div class="jm-form-group mt-3">
                <label class="jm-label">Compétences (séparées par des virgules)</label>
                <input type="text" class="jm-input" formControlName="skills" 
                  placeholder="Angular, TypeScript, UI/UX...">
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .jm-profile-layout { display: grid; grid-template-columns: 320px 1fr; gap: 32px; align-items: start; }
    
    .jm-profile-preview { text-align: center; padding: 40px 24px; }
    .jm-avatar-uploader { position: relative; display: inline-block; }
    .jm-avatar-uploader img { width: 120px; height: 120px; border-radius: 50%; border: 4px solid var(--primary-light); object-fit: cover; }
    .jm-avatar-uploader .jm-btn-icon { position: absolute; bottom: 0; right: 0; background: var(--primary); color: white; width: 36px; height: 36px; border-radius: 50%; border: 3px solid white; display: flex; align-items: center; justify-content: center; cursor: pointer; }
    
    .jm-user-title { color: var(--primary); font-weight: 700; font-size: 0.95rem; margin-top: 4px; }
    
    .jm-contact-info { display: flex; flex-direction: column; gap: 12px; text-align: left; margin-top: 24px; }
    .jm-info-item { display: flex; align-items: center; gap: 10px; font-size: 0.9rem; color: var(--text-muted); }
    .jm-info-item i { color: var(--primary); font-size: 1.1rem; }
    
    .jm-form-section h3 { font-size: 1.1rem; font-weight: 800; margin-bottom: 24px; color: var(--text-main); }
    .jm-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
    
    .jm-textarea { resize: none; padding-top: 12px; }
    .my-4 { margin-top: 24px; margin-bottom: 24px; }
    .mt-3 { margin-top: 12px; }
    
    @media (max-width: 992px) {
      .jm-profile-layout { grid-template-columns: 1fr; }
    }
  `]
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
