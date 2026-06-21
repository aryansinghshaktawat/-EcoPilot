document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('footprint-form');
  const submitBtn = document.getElementById('submit-btn');
  const btnSpinner = document.getElementById('btn-spinner');
  const btnText = document.getElementById('btn-text');
  const errorBanner = document.getElementById('error-banner');
  const resultsSection = document.getElementById('results-section');
  const scoreDisplay = document.getElementById('score-display');
  const tipsList = document.getElementById('tips-list');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Reset view states
    errorBanner.classList.add('hidden');
    resultsSection.classList.add('hidden');
    
    // Set loading state on button
    submitBtn.disabled = true;
    btnText.innerText = 'Analyzing...';
    btnSpinner.classList.remove('hidden');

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
        // Sleek cards for list items with border and subtle hover shadow
        li.className = 'flex items-start space-x-3 p-4 bg-slate-800/60 border border-slate-700/60 rounded-xl text-slate-100 text-sm md:text-base shadow-sm hover:shadow-md transition-shadow duration-200';
        
        // Success SVG Check icon
        li.innerHTML = `
          <svg class="w-5 h-5 text-emerald-400 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
          <span class="font-medium">${tip}</span>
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
      btnText.innerText = 'Calculate My Footprint';
      btnSpinner.classList.add('hidden');
    }
  });
});
