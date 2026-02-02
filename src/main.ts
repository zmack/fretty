import { App } from './app/App';
import { Bass4 } from './music/instruments/Bass4';
import { Piano } from './music/instruments/Piano';
import type { InstrumentDefinition } from './music/instruments/Bass4';

const instruments: Record<string, InstrumentDefinition> = {
  bass: Bass4,
  piano: Piano,
};

document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('app')!;
  
  let currentInstrument = 'bass';
  
  function initApp() {
    new App(container, instruments[currentInstrument]);
    
    // Set correct toggle state after DOM recreation
    container.querySelectorAll('.toggle-btn').forEach(btn => {
      btn.classList.toggle('active', (btn as HTMLElement).dataset.instrument === currentInstrument);
    });
  }
  
  initApp();

  container.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    if (target.classList.contains('toggle-btn')) {
      const instrument = target.dataset.instrument;
      if (instrument && instrument !== currentInstrument) {
        currentInstrument = instrument;
        initApp();
      }
    }
  });
});
