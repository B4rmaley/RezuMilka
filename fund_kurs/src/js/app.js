import { initEditor, saveDraft, loadDraft } from './editor.js';
import { initAI, generateSummary, generateExperience } from './ai.js';

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('resume-form');
  const preview = document.getElementById('resume-preview');
  const aiInput = document.getElementById('ai-input');

  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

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

  if (typeof initEditor === 'function') initEditor(renderPreview);
  if (typeof initAI === 'function') initAI();

  document.getElementById('btn-save')?.addEventListener('click', () => {
    const data = getFormData();
    localStorage.setItem('resumeDraft', JSON.stringify(data));
    showToast('Черновик сохранен!');
  });

  document.getElementById('btn-load')?.addEventListener('click', () => {
    const saved = localStorage.getItem('resumeDraft');
    if (saved) {
      const data = JSON.parse(saved);
      if (form) {
        if (form.elements['name']) form.elements['name'].value = data.personal?.name || '';
        if (form.elements['email']) form.elements['email'].value = data.personal?.email || '';
        if (form.elements['summary']) form.elements['summary'].value = data.personal?.summary || '';
      }
      renderPreview(data);
      showToast('Черновик загружен!');
    } else {
      showToast('Сохраненных черновиков нет', 'error');
    }
  });

  document.getElementById('btn-pdf')?.addEventListener('click', () => {
    if (preview && window.html2pdf) {
      showToast('Генерация PDF...', 'info');
      window.html2pdf().from(preview).save('resume.pdf');
    } else {
      showToast('Ошибка библиотеки PDF', 'error');
    }
  });

  document.getElementById('btn-ai-summary')?.addEventListener('click', async (e) => {
    const text = aiInput?.value.trim();
    if (!text) {
      showToast('Введите текст для генерации!', 'error');
      return;
    }
    
    const btn = e.target;
    btn.textContent = 'Генерация...';
    btn.disabled = true;

    const result = await generateSummary(text);
    
    if (result && form.elements['summary']) {
      form.elements['summary'].value = result;
      renderPreview(getFormData());
      showToast('Summary успешно сгенерирован!');
    } else if (!result) {
      showToast('Ошибка генерации. Проверьте Ollama.', 'error');
    }
    
    btn.textContent = '✨ Сгенерировать Summary';
    btn.disabled = false;
  });

  document.getElementById('btn-ai-exp')?.addEventListener('click', async (e) => {
    const text = aiInput?.value.trim();
    if (!text) {
      showToast('Введите текст для генерации!', 'error');
      return;
    }

    const btn = e.target;
    btn.textContent = 'Генерация...';
    btn.disabled = true;

    const result = await generateExperience(text);
    
    if (result) {
      showToast('Опыт сгенерирован! Текст выведен в консоль (F12).');
      console.log('Сгенерированный опыт:', result);
    } else {
      showToast('Ошибка генерации. Проверьте Ollama.', 'error');
    }
    
    btn.textContent = '✨ Добавить опыт (ИИ)';
    btn.disabled = false;
  });

  renderPreview(getFormData());
});