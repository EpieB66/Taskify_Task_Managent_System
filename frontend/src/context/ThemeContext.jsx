import React, { createContext, useState, useContext, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
};

// ── Full translation dictionary ──────────────────────────────────────────────
export const translations = {
  en: {
    // Nav / Sidebar
    menu: 'MENU',
    general: 'GENERAL',
    dashboard: 'Dashboard',
    createTask: 'Create Task',
    tasks: 'Tasks',
    calendar: 'Calendar',
    analytics: 'Analytics',
    team: 'Team',
    history: 'History',
    profile: 'Profile',
    chat: 'Chat',
    logout: 'Logout',
    // Header
    searchTasks: 'Search tasks...',
    create: 'Create',
    settings: 'Settings',
    // Dashboard
    totalTasks: 'Total Tasks',
    completed: 'Completed',
    inProgress: 'In Progress',
    overdue: 'Overdue',
    teamMembers: 'Team Members',
    recentTasks: 'Recent Tasks',
    taskCompletion: 'Task Completion',
    weeklyOverview: 'Weekly Overview',
    viewAll: 'View All',
    noTasks: 'No tasks yet',
    // Tasks
    allTasks: 'All Tasks',
    filterBy: 'Filter',
    status: 'Status',
    priority: 'Priority',
    all: 'All',
    pending: 'Pending',
    done: 'Done',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
    dueDate: 'Due Date',
    assignTo: 'Assign',
    edit: 'Edit',
    delete: 'Delete',
    save: 'Save',
    cancel: 'Cancel',
    search: 'Search',
    // Team
    teamProjects: 'Team & Projects',
    manageTeam: 'Manage your projects and team members',
    createTeam: 'Create a Team',
    noProjects: 'No projects yet',
    createFirstProject: 'Create Your First Project',
    projectLead: 'Project Lead',
    members: 'Team Members',
    addMember: 'Add Member',
    // Profile
    personalInfo: 'Personal Information',
    fullName: 'Full Name',
    email: 'Email Address',
    saveChanges: 'Save Changes',
    saving: 'Saving...',
    security: 'Security',
    notifications: 'Notifications',
    preferences: 'Preferences',
    language: 'Language',
    darkMode: 'Dark Mode',
    lightMode: 'Light Mode',
    timezone: 'Time Zone',
    enableDarkMode: 'Enable dark theme',
    enableLightMode: 'Enable light theme',
    selectLanguage: 'Select your preferred language',
    appPreferences: 'App Preferences',
    // Chat
    messages: 'Messages',
    typeMessage: 'Type a message...',
    selectConversation: 'Select a conversation',
    selectConvHint: 'Choose a conversation from the sidebar to start chatting',
    groupChats: 'Group Chats',
    noConversations: 'No conversations yet',
    noConvHint: 'Create a project team to start a group chat',
    // History
    taskHistory: 'Task History',
    clearAll: 'Clear All',
    noHistory: 'No history yet',
    // Analytics
    analyticsTitle: 'Analytics',
    completionRate: 'Completion Rate',
    // Calendar
    calendarTitle: 'Calendar',
    // General
    loading: 'Loading...',
    noData: 'No data available',
    back: 'Back',
    next: 'Next',
    close: 'Close',
    confirm: 'Confirm',
    remove: 'Remove',
    update: 'Update',
    add: 'Add',
    // Settings toggles
    themeLabel: 'Theme',
    languageLabel: 'Language',
    english: 'English',
    french: 'French',
  },
  fr: {
    // Nav / Sidebar
    menu: 'MENU',
    general: 'GÉNÉRAL',
    dashboard: 'Tableau de bord',
    createTask: 'Créer une tâche',
    tasks: 'Tâches',
    calendar: 'Calendrier',
    analytics: 'Analytique',
    team: 'Équipe',
    history: 'Historique',
    profile: 'Profil',
    chat: 'Chat',
    logout: 'Déconnexion',
    // Header
    searchTasks: 'Rechercher des tâches...',
    create: 'Créer',
    settings: 'Paramètres',
    // Dashboard
    totalTasks: 'Total des tâches',
    completed: 'Terminées',
    inProgress: 'En cours',
    overdue: 'En retard',
    teamMembers: 'Membres',
    recentTasks: 'Tâches récentes',
    taskCompletion: 'Avancement des tâches',
    weeklyOverview: 'Aperçu hebdomadaire',
    viewAll: 'Voir tout',
    noTasks: 'Aucune tâche',
    // Tasks
    allTasks: 'Toutes les tâches',
    filterBy: 'Filtrer',
    status: 'Statut',
    priority: 'Priorité',
    all: 'Tout',
    pending: 'En attente',
    done: 'Terminé',
    high: 'Haute',
    medium: 'Moyenne',
    low: 'Basse',
    dueDate: 'Échéance',
    assignTo: 'Assigner',
    edit: 'Modifier',
    delete: 'Supprimer',
    save: 'Sauvegarder',
    cancel: 'Annuler',
    search: 'Rechercher',
    // Team
    teamProjects: 'Équipe & Projets',
    manageTeam: 'Gérez vos projets et membres',
    createTeam: 'Créer une équipe',
    noProjects: 'Aucun projet',
    createFirstProject: 'Créer votre premier projet',
    projectLead: 'Chef de projet',
    members: 'Membres',
    addMember: 'Ajouter',
    // Profile
    personalInfo: 'Informations personnelles',
    fullName: 'Nom complet',
    email: 'Adresse e-mail',
    saveChanges: 'Enregistrer',
    saving: 'Enregistrement...',
    security: 'Sécurité',
    notifications: 'Notifications',
    preferences: 'Préférences',
    language: 'Langue',
    darkMode: 'Mode sombre',
    lightMode: 'Mode clair',
    timezone: 'Fuseau horaire',
    enableDarkMode: 'Activer le thème sombre',
    enableLightMode: 'Activer le thème clair',
    selectLanguage: 'Choisissez votre langue préférée',
    appPreferences: 'Préférences de l\'application',
    // Chat
    messages: 'Messages',
    typeMessage: 'Tapez un message...',
    selectConversation: 'Sélectionner une conversation',
    selectConvHint: 'Choisissez une conversation pour commencer',
    groupChats: 'Chats de groupe',
    noConversations: 'Aucune conversation',
    noConvHint: 'Créez une équipe pour démarrer un chat de groupe',
    // History
    taskHistory: 'Historique des tâches',
    clearAll: 'Tout effacer',
    noHistory: 'Aucun historique',
    // Analytics
    analyticsTitle: 'Analytique',
    completionRate: 'Taux de complétion',
    // Calendar
    calendarTitle: 'Calendrier',
    // General
    loading: 'Chargement...',
    noData: 'Aucune donnée',
    back: 'Retour',
    next: 'Suivant',
    close: 'Fermer',
    confirm: 'Confirmer',
    remove: 'Retirer',
    update: 'Mettre à jour',
    add: 'Ajouter',
    // Settings toggles
    themeLabel: 'Thème',
    languageLabel: 'Langue',
    english: 'Anglais',
    french: 'Français',
  },
};

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : false;
  });

  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('language') || 'en';
  });

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(isDarkMode));
    document.documentElement.setAttribute('data-theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  useEffect(() => {
    localStorage.setItem('language', language);
    document.documentElement.setAttribute('lang', language);
  }, [language]);

  const toggleDarkMode = () => setIsDarkMode(prev => !prev);
  const toggleLanguage = () => setLanguage(prev => prev === 'en' ? 'fr' : 'en');
  const setLang = (lang) => setLanguage(lang);

  // Shorthand t() function
  const t = (key) => translations[language]?.[key] ?? translations['en']?.[key] ?? key;

  const value = {
    isDarkMode,
    toggleDarkMode,
    language,
    setLang,
    toggleLanguage,
    t,
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeContext;