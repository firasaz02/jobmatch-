import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <div class="jm-auth-page">
      <!-- Left side: Hero Section -->
      <div class="jm-auth-hero">
        <div class="jm-hero-bg"></div>
        <div class="jm-hero-overlay"></div>
        
        <div class="jm-hero-content animate-fade-in">
          <div class="jm-hero-logo">
            <div class="logo-icon-wrapper">
              <i class="bi bi-intersect animate-pulse"></i>
            </div>
            <span>JobMatch <span class="text-primary">AI</span></span>
          </div>
          
          <h1 class="hero-title">
            Propulsez votre <br/>
            <span class="text-gradient">carrière</span> avec l'IA.
          </h1>
          
          <p class="hero-subtitle">
            La plateforme intelligente qui connecte les talents tunisiens aux meilleures opportunités professionnelles.
          </p>
          
          <div class="jm-hero-stats">
            <div class="jm-hero-stat">
              <span class="val">2,450</span>
              <span class="lab">Diplômés</span>
            </div>
            <div class="jm-hero-stat-sep"></div>
            <div class="jm-hero-stat">
              <span class="val">580+</span>
              <span class="lab">Entreprises</span>
            </div>
            <div class="jm-hero-stat-sep"></div>
            <div class="jm-hero-stat">
              <span class="val">98%</span>
              <span class="lab">Match Rate</span>
            </div>
          </div>
        </div>

        <!-- Decorative element -->
        <div class="hero-decoration"></div>
      </div>

      <!-- Right side: Auth Form -->
      <div class="jm-auth-container">
        <div class="jm-auth-card jm-glass animate-scale-up">
          <router-outlet></router-outlet>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .jm-auth-page { display: flex; min-height: 100vh; background: #f8fafc; overflow: hidden; }
    
    /* Hero Side */
    .jm-auth-hero { 
      flex: 1.3; 
      position: relative; 
      display: flex; 
      align-items: center; 
      justify-content: center; 
      padding: 80px;
      color: white;
    }

    .jm-hero-bg {
      position: absolute;
      inset: 0;
      background: url('https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070&auto=format&fit=crop');
      background-size: cover;
      background-position: center;
      transition: transform 10s ease-out;
    }
    .jm-auth-hero:hover .jm-hero-bg { transform: scale(1.05); }

    .jm-hero-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 58, 138, 0.8) 100%);
      backdrop-filter: blur(2px);
    }
    
    .jm-hero-content { position: relative; z-index: 10; max-width: 640px; }
    
    .jm-hero-logo { 
      display: flex; 
      align-items: center; 
      gap: 16px; 
      font-size: 1.75rem; 
      font-weight: 800; 
      margin-bottom: 60px;
      letter-spacing: -0.02em;
    }
    .logo-icon-wrapper {
      width: 54px;
      height: 54px;
      background: var(--grad-primary);
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 8px 16px rgba(79, 70, 229, 0.3);
    }
    .jm-hero-logo i { font-size: 2rem; color: white; }
    .text-primary { color: var(--primary); }
    
    .hero-title { font-size: 4.5rem; line-height: 1.05; margin-bottom: 24px; }
    .hero-subtitle { font-size: 1.35rem; opacity: 0.85; margin-bottom: 56px; line-height: 1.6; font-weight: 500; }
    .text-gradient { background: var(--grad-primary); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    
    .jm-hero-stats { 
      display: flex; 
      align-items: center;
      gap: 32px; 
      background: rgba(255, 255, 255, 0.05);
      padding: 24px 32px;
      border-radius: 20px;
      border: 1px solid rgba(255, 255, 255, 0.1);
      width: fit-content;
    }
    .jm-hero-stat { display: flex; flex-direction: column; }
    .jm-hero-stat .val { font-size: 1.75rem; font-weight: 800; color: #fff; }
    .jm-hero-stat .lab { font-size: 0.8rem; color: rgba(255,255,255,0.6); font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; }
    .jm-hero-stat-sep { width: 1px; height: 40px; background: rgba(255, 255, 255, 0.1); }

    .hero-decoration {
      position: absolute;
      bottom: -100px;
      right: -100px;
      width: 400px;
      height: 400px;
      background: radial-gradient(circle, var(--primary) 0%, transparent 70%);
      opacity: 0.15;
      filter: blur(60px);
    }

    /* Auth container */
    .jm-auth-container { 
      flex: 1; 
      display: flex; 
      align-items: center; 
      justify-content: center; 
      padding: 40px; 
      position: relative;
      z-index: 5;
    }
    .jm-auth-card { 
      width: 100%; 
      max-width: 520px; 
      padding: 56px; 
      border-radius: 32px;
      box-shadow: 0 24px 60px -12px rgba(0, 0, 0, 0.1);
    }
    
    @media (max-width: 1200px) {
      .hero-title { font-size: 3.5rem; }
      .jm-auth-hero { padding: 40px; }
    }

    @media (max-width: 1024px) {
      .jm-auth-hero { display: none; }
      .jm-auth-page { background: #f1f5f9; }
      .jm-auth-card { padding: 40px; max-width: 460px; background: #fff; }
    }

    .animate-pulse { animation: pulse 3s infinite; }
    @keyframes pulse {
      0% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.1); opacity: 0.8; }
      100% { transform: scale(1); opacity: 1; }
    }
  `]
})
export class AuthLayoutComponent { }
