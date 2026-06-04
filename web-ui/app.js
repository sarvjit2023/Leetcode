const uniqueBodyEl = document.getElementById('unique-body');
const uniqueCountEl = document.getElementById('unique-count');
const totalEntriesEl = document.getElementById('total-entries');
const uniqueSearchInput = document.getElementById('unique-search');
const difficultyFilterEl = document.getElementById('difficulty-filter');
const totalCompaniesEl = document.getElementById('total-companies');
const statEasyEl = document.getElementById('stat-easy');
const statMediumEl = document.getElementById('stat-medium');
const statHardEl = document.getElementById('stat-hard');
const fileWarningEl = document.getElementById('file-warning');

let uniqueQuestions = [];
let uniquePage = 1;
const uniquePageSize = 50;

// global error handlers to surface issues in the UI
window.addEventListener('error', (ev) => {
  try { fileWarningEl.classList.remove('hidden'); fileWarningEl.textContent = `Error: ${ev.message}`; } catch(e){}
});
window.addEventListener('unhandledrejection', (ev) => {
  try { fileWarningEl.classList.remove('hidden'); fileWarningEl.textContent = `Promise rejection: ${ev.reason}`; } catch(e){}
});

async function init() {
  showFileOpenWarning();
  try {
    const response = await fetch('unique_questions_with_companies.json');
    if (!response.ok) throw new Error('unique_questions_with_companies.json not found');
    const data = await response.json();
    uniqueQuestions = data.questions || [];
    uniqueQuestions.forEach((q) => { q._idNum = Number(q.ID) || 1e12; });
    uniqueQuestions.sort((a, b) => a._idNum - b._idNum);

    if (uniqueCountEl) uniqueCountEl.textContent = (data.count || uniqueQuestions.length).toLocaleString();
    if (totalEntriesEl) {
      const totalEntries = uniqueQuestions.reduce((sum, q) => sum + (Array.isArray(q.companies) ? q.companies.length : 0), 0);
      totalEntriesEl.textContent = totalEntries.toLocaleString();
    }
    if (totalCompaniesEl) {
      const companySet = new Set(uniqueQuestions.flatMap((q) => Array.isArray(q.companies) ? q.companies : []));
      totalCompaniesEl.textContent = companySet.size.toLocaleString();
    }
    if (statEasyEl) {
      const easyCount = uniqueQuestions.filter((q) => (q.Difficulty || q.difficulty || '') === 'Easy').length;
      statEasyEl.textContent = easyCount.toLocaleString();
    }
    if (statMediumEl) {
      const mediumCount = uniqueQuestions.filter((q) => (q.Difficulty || q.difficulty || '') === 'Medium').length;
      statMediumEl.textContent = mediumCount.toLocaleString();
    }
    if (statHardEl) {
      const hardCount = uniqueQuestions.filter((q) => (q.Difficulty || q.difficulty || '') === 'Hard').length;
      statHardEl.textContent = hardCount.toLocaleString();
    }

    uniquePage = 1;
    renderUniqueList();

    if (uniqueSearchInput) {
      uniqueSearchInput.addEventListener('input', () => {
        uniquePage = 1;
        renderUniqueList();
      });
    }
    if (difficultyFilterEl) {
      difficultyFilterEl.addEventListener('change', () => {
        uniquePage = 1;
        renderUniqueList();
      });
    }

    const uprev = document.getElementById('unique-prev');
    const unext = document.getElementById('unique-next');
    if (uprev && unext) {
      uprev.addEventListener('click', () => {
        if (uniquePage > 1) {
          uniquePage -= 1;
          renderUniqueList();
        }
      });
      unext.addEventListener('click', () => {
        uniquePage += 1;
        renderUniqueList();
      });
    }
  } catch (e) {
    uniqueQuestions = [];
    try { fileWarningEl.classList.remove('hidden'); fileWarningEl.textContent = 'Failed to load unique questions: ' + e.message; } catch (err) {}
  }
}

function renderUniqueList() {
  if (!uniqueBodyEl) return;
  const term = (uniqueSearchInput && uniqueSearchInput.value ? uniqueSearchInput.value.trim().toLowerCase() : '');
  const difficultyFilter = (difficultyFilterEl && difficultyFilterEl.value) || 'all';
  const filtered = uniqueQuestions.filter((q) => {
    const difficulty = (q.Difficulty || q.difficulty || '').toString();
    if (difficultyFilter !== 'all' && difficulty !== difficultyFilter) {
      return false;
    }
    if (!term) return true;
    const questionId = (q.ID || '').toString().toLowerCase();
    const companiesText = (q.companies || []).join(' ').toLowerCase();
    return questionId.includes(term)
      || (q.Title || '').toLowerCase().includes(term)
      || (q.URL || '').toLowerCase().includes(term)
      || difficulty.toLowerCase().includes(term)
      || companiesText.includes(term)
      || (q['Acceptance %'] || '').toLowerCase().includes(term)
      || (q['Frequency %'] || '').toLowerCase().includes(term);
  });
  // pagination
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / uniquePageSize));
  if (uniquePage > totalPages) uniquePage = totalPages;
  const start = (uniquePage - 1) * uniquePageSize;
  const pageItems = filtered.slice(start, start + uniquePageSize);
  uniqueBodyEl.innerHTML = '';
  if (!pageItems.length) {
    uniqueBodyEl.innerHTML = '<tr><td colspan="6">No questions found</td></tr>';
  } else {
    pageItems.forEach((q) => {
      const row = document.createElement('tr');
      row.className = 'unique-row';
      const id = q.ID || '';
      const title = q.Title || q.title || '';
      const url = q.URL || q.url || '#';
      const difficulty = q['Difficulty'] || '';
      const acceptance = q['Acceptance %'] || '';
      const frequency = q['Frequency %'] || '';
      const companies = q.companies || [];

      const idCell = document.createElement('td');
      idCell.textContent = id;
      row.appendChild(idCell);

      const titleCell = document.createElement('td');
      const link = document.createElement('a');
      link.href = url || '#';
      link.target = '_blank';
      link.rel = 'noreferrer';
      link.textContent = title;
      link.className = 'question-link';
      titleCell.appendChild(link);
      row.appendChild(titleCell);

      const difficultyCell = document.createElement('td');
      difficultyCell.textContent = difficulty;
      row.appendChild(difficultyCell);

      const acceptanceCell = document.createElement('td');
      acceptanceCell.textContent = acceptance;
      row.appendChild(acceptanceCell);

      const frequencyCell = document.createElement('td');
      frequencyCell.textContent = frequency;
      row.appendChild(frequencyCell);

      const companiesCell = document.createElement('td');
      companiesCell.className = 'company-cell';
      const displayLimit = 5;
      const displayCompanies = companies.slice(0, displayLimit);
      const hiddenCount = companies.length - displayLimit;

      displayCompanies.forEach((name) => {
        const tag = document.createElement('span');
        tag.className = 'company-tag';
        tag.textContent = name;
        companiesCell.appendChild(tag);
      });

      if (hiddenCount > 0) {
        const moreBtn = document.createElement('button');
        moreBtn.className = 'company-more-btn';
        moreBtn.textContent = `+${hiddenCount} more`;
        moreBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          openCompaniesModal(title, companies);
        });
        companiesCell.appendChild(moreBtn);
      }

      row.appendChild(companiesCell);

      uniqueBodyEl.appendChild(row);
    });
  }
  // update pagination info
  const info = document.getElementById('unique-page-info');
  const uprev = document.getElementById('unique-prev');
  const unext = document.getElementById('unique-next');
  if (info) info.textContent = `Page ${uniquePage} / ${totalPages}`;
  if (uprev) uprev.disabled = uniquePage <= 1;
  if (unext) unext.disabled = uniquePage >= totalPages;
}

function openCompaniesModal(questionTitle, companies) {
  const modal = document.getElementById('companies-modal');
  const titleEl = document.getElementById('modal-question-title');
  const gridEl = document.getElementById('modal-companies');

  titleEl.textContent = `Companies for: ${questionTitle}`;
  gridEl.innerHTML = '';

  companies.forEach((name) => {
    const card = document.createElement('div');
    card.className = 'company-card-item';
    card.textContent = name;
    gridEl.appendChild(card);
  });

  modal.classList.remove('hidden');
}

function closeCompaniesModal() {
  const modal = document.getElementById('companies-modal');
  modal.classList.add('hidden');
}

window.addEventListener('load', () => {
  const modalCloseBtn = document.getElementById('modal-close');
  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeCompaniesModal);
  }
  const modal = document.getElementById('companies-modal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeCompaniesModal();
    });
  }
});

function showFileOpenWarning() {
  if (window.location.protocol === 'file:') {
    fileWarningEl.classList.remove('hidden');
    fileWarningEl.textContent = 'This app must be opened from a local server, not directly from the file system. Run `python3 -m http.server 8000` and open the page via http://localhost:8000/web-ui/index.html.';
  }
}

init();
