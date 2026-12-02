import { initEditor, saveDraft, loadDraft, downloadPDF } from './editor.js';
import { initAI, generateSummary, generateExperience } from './ai.js';

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('resume-form');
  const preview = document.getElementById('resume-preview');

  function getFormData() {
    if (!form) return { personal: {} };
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    return {
      personal: {
        name: data['name'] || '',
        email: data['email'] || '',
        summary: data['summary'] || ''
      }
    };
  }

  function renderPreview(data) {
    if (!preview) return;
    const personal = data.personal || {};
    
    preview.innerHTML = `
      <div class="resume-header">
        <h1>${personal.name || 'Имя не указано'}</h1>
        <p>${personal.email || ''}</p>
      </div>
      <div class="resume-summary">
        <h2>О себе</h2>
        <p>${personal.summary || 'Описание отсутствует'}</p>
      </div>
    `;
  }

  if (form) {
    form.addEventListener('input', () => {
      renderPreview(getFormData());
    });
  }

  if (typeof initEditor === 'function') {
    initEditor(renderPreview);
  }
  if (typeof initAI === 'function') {
    initAI();
  }

  const btnSave = document.getElementById('btn-save');
  if (btnSave) {
    btnSave.addEventListener('click', () => {
      const data = getFormData();
      localStorage.setItem('resumeDraft', JSON.stringify(data));
      alert('Черновик сохранен!');
    });
  }

  const btnLoad = document.getElementById('btn-load');
  if (btnLoad) {
    btnLoad.addEventListener('click', () => {
      const saved = localStorage.getItem('resumeDraft');
      if (saved) {
        const data = JSON.parse(saved);
        if (form) {
          if (form.elements['name']) form.elements['name'].value = data.personal?.name || '';
          if (form.elements['email']) form.elements['email'].value = data.personal?.email || '';
          if (form.elements['summary']) form.elements['summary'].value = data.personal?.summary || '';
        }
        renderPreview(data);
      }
    });
  }

  const btnPdf = document.getElementById('btn-pdf');
  if (btnPdf) {
    btnPdf.addEventListener('click', () => {
      const element = document.getElementById('resume-preview');
      if (element && window.html2pdf) {
        window.html2pdf().from(element).save('resume.pdf');
      } else {
        alert('Ошибка: библиотека PDF не загружена');
      }
    });
  }

  const btnAiSummary = document.getElementById('btn-ai-summary');
  if (btnAiSummary) {
    btnAiSummary.addEventListener('click', async () => {
      const rawInput = prompt('Введите краткую информацию о себе (сырой текст):');
      if (rawInput) {
        btnAiSummary.textContent = 'Генерация...';
        const result = await generateSummary(rawInput);
        if (result && form.elements['summary']) {
          form.elements['summary'].value = result;
          renderPreview(getFormData());
        } else {
          alert('Ошибка при генерации. Проверьте, запущен ли Ollama.');
        }
        btnAiSummary.textContent = 'Сгенерировать Summary';
      }
    });
  }

  const btnAiExp = document.getElementById('btn-ai-exp');
  if (btnAiExp) {
    btnAiExp.addEventListener('click', async () => {
      const rawInput = prompt('Введите сырой текст об опыте работы:');
      if (rawInput) {
        btnAiExp.textContent = 'Генерация...';
        const result = await generateExperience(rawInput);
        if (result) {
          alert('Сгенерированный опыт:\n\n' + result + '\n\n(Скопируйте его в поле описания)');
        } else {
          alert('Ошибка при генерации. Проверьте, запущен ли Ollama.');
        }
        btnAiExp.textContent = 'Добавить опыт (ИИ)';
      }
    });
  }

  renderPreview(getFormData());
});