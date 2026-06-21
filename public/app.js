document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('footprint-form');
  const submitBtn = document.getElementById('submit-btn');
  const loadingState = document.getElementById('loading-state');
  const errorBanner = document.getElementById('error-banner');
  const resultsSection = document.getElementById('results-section');
  const scoreDisplay = document.getElementById('score-display');
  const tipsList = document.getElementById('tips-list');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Reset view states
    errorBanner.classList.add('hidden');
    resultsSection.classList.add('hidden');
    
    // Set loading state
    submitBtn.disabled = true;
    submitBtn.innerText = 'Analyzing...';
    loadingState.classList.remove('hidden');

    const transport = parseFloat(document.getElementById('transport').value);
    const energy = parseFloat(document.getElementById('energy').value);
    const diet = document.getElementById('diet').value;
    const userId = document.getElementById('userId').value.trim() || undefined;

    try {
      const response = await fetch('/api/footprint/calculate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ transport, energy, diet, userId }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      // Update UI elements
      scoreDisplay.innerText = Number(data.score).toFixed(2);
      
      // Clear and populate tips list
      tipsList.innerHTML = '';
      data.tips.forEach((tip) => {
        const li = document.createElement('li');
        li.className = 'flex items-start space-x-3 p-3 bg-slate-800/50 border border-slate-700/50 rounded-lg text-slate-200 text-sm md:text-base';
        
        // Success SVG Check icon
        li.innerHTML = `
          <svg class="w-5 h-5 text-emerald-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
          <span>${tip}</span>
        `;
        tipsList.appendChild(li);
      });

      resultsSection.classList.remove('hidden');
    } catch (error) {
      console.error(error);
      errorBanner.innerText = `Something went wrong: ${error.message}. Please try again later.`;
      errorBanner.classList.remove('hidden');
    } finally {
      // Revert loading state
      submitBtn.disabled = false;
      submitBtn.innerText = 'Calculate My Footprint';
      loadingState.classList.add('hidden');
    }
  });
});
