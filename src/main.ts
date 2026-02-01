import { App } from './app/App';

document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('app');
  if (!container) {
    throw new Error('App container not found');
  }
  
  new App(container);
});
