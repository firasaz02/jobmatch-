import { Injectable } from '@angular/core';

export interface ChatMessage {
    role: 'user' | 'bot';
    text: string;
    timestamp: Date;
    links?: { label: string; url: string }[];
    steps?: string[];
}

interface KnowledgeEntry {
    keywords: string[];
    response: string;
    links?: { label: string; url: string }[];
    steps?: string[];
}

@Injectable({ providedIn: 'root' })
export class ChatbotService {

    private knowledge: KnowledgeEntry[] = [
        // ── Platform general ──────────────────────────────────────────────
        {
            keywords: ['jobmatch', 'plateforme', 'platform', 'c\'est quoi', 'what is', 'présente', 'présentation'],
            response: '🚀 **JobMatch AI** est une plateforme intelligente qui connecte les diplômés tunisiens avec les recruteurs grâce à l\'IA. Elle analyse vos compétences et vous propose les offres les plus compatibles avec votre profil.',
            links: [
                { label: '📋 Voir les offres', url: '/student/jobs' },
                { label: '👤 Mon profil', url: '/student/profile' }
            ]
        },
        // ── Inscription / Connexion ────────────────────────────────────────
        {
            keywords: ['inscription', 'register', 's\'inscrire', 'créer compte', 'create account', 'sign up', 'diplômé'],
            response: '📝 Pour créer votre compte sur JobMatch AI, suivez ces étapes :',
            steps: [
                'Cliquez sur "S\'inscrire" sur la page de connexion',
                'Renseignez votre nom, email et mot de passe',
                'Choisissez votre rôle : Diplômé ou Recruteur',
                'Confirmez votre inscription',
                'Complétez votre profil pour de meilleures correspondances'
            ],
            links: [{ label: '📝 S\'inscrire maintenant', url: '/auth/register' }]
        },
        {
            keywords: ['connexion', 'login', 'se connecter', 'mot de passe', 'password', 'oublié'],
            response: '🔐 Pour vous connecter à JobMatch AI :',
            steps: [
                'Allez sur la page de connexion',
                'Entrez votre email et mot de passe',
                'Cliquez sur "Se connecter"',
                'Si vous avez oublié votre mot de passe, cliquez sur "Mot de passe oublié"'
            ],
            links: [
                { label: '🔑 Se connecter', url: '/auth/login' },
                { label: '🔄 Mot de passe oublié', url: '/auth/forgot-password' }
            ]
        },
        // ── Profil étudiant ───────────────────────────────────────────────
        {
            keywords: ['profil', 'profile', 'cv', 'compétences', 'skills', 'compléter', 'modifier'],
            response: '👤 Votre profil est la clé pour obtenir de meilleures correspondances ! Voici comment le compléter :',
            steps: [
                'Accédez à "Mon Profil" depuis le menu',
                'Ajoutez vos compétences techniques (ex: Angular, Python, SQL)',
                'Indiquez votre gouvernorat pour les offres locales',
                'Téléchargez votre CV',
                'Plus votre profil est complet, meilleurs sont vos matchs !'
            ],
            links: [{ label: '✏️ Compléter mon profil', url: '/student/profile' }]
        },
        // ── Recherche d'emploi ────────────────────────────────────────────
        {
            keywords: ['offre', 'emploi', 'job', 'chercher', 'search', 'trouver', 'liste', 'jobs'],
            response: '🔍 Pour trouver des offres d\'emploi sur JobMatch AI :',
            steps: [
                'Allez dans la section "Offres d\'emploi"',
                'Filtrez par gouvernorat, type de contrat ou compétences',
                'Cliquez sur "Matching IA" pour voir les offres les plus compatibles avec votre profil',
                'Consultez le score de correspondance (%) pour chaque offre',
                'Cliquez sur une offre pour voir les détails et postuler'
            ],
            links: [{ label: '🔍 Voir les offres', url: '/student/jobs' }]
        },
        // ── Candidature ───────────────────────────────────────────────────
        {
            keywords: ['candidature', 'application', 'postuler', 'apply', 'mes candidatures', 'suivi'],
            response: '📨 Pour postuler et suivre vos candidatures :',
            steps: [
                'Trouvez une offre qui vous intéresse',
                'Cliquez sur "Postuler" sur la page de détail de l\'offre',
                'Votre CV et profil sont envoyés automatiquement',
                'Suivez l\'état de vos candidatures dans "Mes Candidatures"',
                'Les statuts possibles : En attente, Acceptée, Refusée'
            ],
            links: [{ label: '📋 Mes candidatures', url: '/student/applications' }]
        },
        // ── Matching IA ───────────────────────────────────────────────────
        {
            keywords: ['matching', 'ia', 'ai', 'score', 'correspondance', 'intelligence artificielle', 'algorithme'],
            response: '🤖 Le **Matching IA** de JobMatch analyse votre profil et calcule un score de compatibilité pour chaque offre. Voici comment ça fonctionne :',
            steps: [
                'L\'IA analyse vos compétences, votre localisation et votre expérience',
                'Elle compare avec les exigences de chaque offre',
                'Un score de 0 à 100% est attribué à chaque offre',
                '🟢 80%+ = Excellent match',
                '🟡 50-79% = Bon match',
                '🔴 <50% = Match faible',
                'Complétez votre profil pour améliorer vos scores !'
            ]
        },
        // ── Recruteur ─────────────────────────────────────────────────────
        {
            keywords: ['recruteur', 'recruiter', 'entreprise', 'company', 'publier', 'post', 'offre emploi', 'ats', 'ia candidats'],
            response: '🏢 En tant que **Recruteur** sur JobMatch AI, vous bénéficiez d\'un puissant système d\'analyse CV (ATS) :',
            steps: [
                'Publiez vos offres avec des compétences précises',
                'Accédez à "Gestion des Offres" pour voir vos annonces',
                'Cliquez sur "Candidats" pour voir l\'analyse IA',
                'Consultez le score sémantique et le matching technique de chaque profil',
                'Prenez des décisions (accepter/refuser) directement'
            ],
            links: [
                { label: '📊 Dashboard Recruteur', url: '/recruiter' },
                { label: '⚙️ Gestion des Offres (ATS)', url: '/recruiter/my-jobs' }
            ]
        },
        // ── Dashboard ─────────────────────────────────────────────────────
        {
            keywords: ['dashboard', 'tableau de bord', 'accueil', 'home', 'statistiques', 'stats'],
            response: '📊 Votre **Dashboard** vous donne une vue d\'ensemble de votre activité :',
            steps: [
                'Nombre d\'offres disponibles compatibles avec votre profil',
                'Nombre de candidatures envoyées',
                'Votre score moyen de matching',
                'Les meilleures offres recommandées par l\'IA',
                'Accès rapide aux actions principales'
            ],
            links: [{ label: '🏠 Mon Dashboard', url: '/student' }]
        },
        // ── Gouvernorat / Localisation ────────────────────────────────────
        {
            keywords: ['gouvernorat', 'localisation', 'location', 'région', 'tunis', 'sfax', 'sousse', 'local'],
            response: '📍 JobMatch AI utilise votre **gouvernorat** pour vous proposer des offres proches de chez vous. Les offres du même gouvernorat sont marquées avec un badge "Même gouvernorat" 🟢. Indiquez votre gouvernorat dans votre profil pour en profiter !',
            links: [{ label: '📍 Mettre à jour mon profil', url: '/student/profile' }]
        },
        // ── Aide générale ─────────────────────────────────────────────────
        {
            keywords: ['aide', 'help', 'comment', 'how', 'problème', 'problem', 'question'],
            response: '💬 Je suis **JobMatch Assistant**, votre guide sur la plateforme ! Je peux vous aider avec :',
            steps: [
                '📝 Inscription et connexion',
                '👤 Compléter votre profil',
                '🔍 Rechercher des offres d\'emploi',
                '📨 Postuler et suivre vos candidatures',
                '🤖 Comprendre le système de matching IA',
                '🏢 Fonctionnalités pour les recruteurs'
            ]
        },
        // ── Salaire ───────────────────────────────────────────────────────
        {
            keywords: ['salaire', 'salary', 'rémunération', 'tnd', 'paye', 'argent'],
            response: '💰 Les offres sur JobMatch AI affichent les fourchettes de salaire en **TND (Dinar Tunisien)** quand elles sont disponibles. Vous pouvez voir le salaire directement sur la carte de l\'offre ou dans les détails. Filtrez les offres selon vos attentes salariales !',
            links: [{ label: '🔍 Voir les offres', url: '/student/jobs' }]
        },
        // ── Type de contrat ───────────────────────────────────────────────
        {
            keywords: ['cdi', 'cdd', 'stage', 'freelance', 'contrat', 'contract', 'type'],
            response: '📄 JobMatch AI propose 4 types de contrats :\n\n• **CDI** – Contrat à Durée Indéterminée\n• **CDD** – Contrat à Durée Déterminée\n• **Stage** – Pour les diplômés et jeunes actifs\n• **Freelance** – Missions indépendantes\n\nFiltrez par type de contrat dans la liste des offres !',
            links: [{ label: '🔍 Filtrer les offres', url: '/student/jobs' }]
        }
    ];

    private fallbackResponses = [
        '🤔 Je ne suis pas sûr de comprendre votre question. Pouvez-vous reformuler ? Je peux vous aider avec la recherche d\'emploi, votre profil, les candidatures ou le matching IA.',
        '💬 Je suis spécialisé dans les questions sur JobMatch AI et la recherche d\'emploi. Essayez de me demander : "Comment postuler ?" ou "Comment fonctionne le matching ?"',
        '🔍 Je n\'ai pas trouvé de réponse précise. Voici ce que je peux faire pour vous :',
    ];

    getResponse(userMessage: string): ChatMessage {
        const msg = userMessage.toLowerCase().trim();

        // Find best matching knowledge entry
        let bestMatch: KnowledgeEntry | null = null;
        let bestScore = 0;

        for (const entry of this.knowledge) {
            const score = entry.keywords.filter(k => msg.includes(k)).length;
            if (score > bestScore) {
                bestScore = score;
                bestMatch = entry;
            }
        }

        if (bestMatch && bestScore > 0) {
            return {
                role: 'bot',
                text: bestMatch.response,
                timestamp: new Date(),
                links: bestMatch.links,
                steps: bestMatch.steps
            };
        }

        // Fallback
        const fallback = this.fallbackResponses[Math.floor(Math.random() * this.fallbackResponses.length)];
        return {
            role: 'bot',
            text: fallback,
            timestamp: new Date(),
            steps: [
                '📝 Inscription / Connexion',
                '👤 Compléter mon profil',
                '🔍 Chercher des offres',
                '📨 Suivre mes candidatures',
                '🤖 Comprendre le matching IA'
            ]
        };
    }

    getWelcomeMessage(): ChatMessage {
        return {
            role: 'bot',
            text: '👋 Bonjour ! Je suis **JobMatch Assistant**, votre guide intelligent sur la plateforme. Comment puis-je vous aider aujourd\'hui ?',
            timestamp: new Date(),
            steps: [
                '🔍 Chercher des offres d\'emploi',
                '👤 Compléter mon profil',
                '📨 Suivre mes candidatures',
                '🤖 Comprendre le matching IA',
                '🏢 Je suis recruteur'
            ]
        };
    }
}
