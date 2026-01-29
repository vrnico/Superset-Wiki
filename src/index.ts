import { router } from './utils/Router';
import { homeView } from './views/HomeView';
import { supersetView } from './views/SupersetView';
import { codePanelView } from './views/CodePanelView';

// Initialize the application
function init(): void {
  // Set up routes
  router.addRoute('/', () => {
    homeView.render();
  });

  router.addRoute('/superset/:id', (params) => {
    supersetView.render(params.id);
  });

  router.setNotFound(() => {
    const content = document.getElementById('content')!;
    content.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🔍</div>
        <p class="empty-state-text">Page not found</p>
        <a href="#/" class="btn btn-primary">Go Home</a>
      </div>
    `;
    codePanelView.showExample('home');
  });

  // Set up header button
  document.getElementById('new-superset-btn')?.addEventListener('click', () => {
    router.navigate('/');
    // Small delay to ensure we're on home page
    setTimeout(() => {
      homeView.showCreateModal();
    }, 50);
  });

  // Start the router
  router.start();
}

// Wait for DOM to be ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
