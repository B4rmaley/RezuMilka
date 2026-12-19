import { initEditor } from './editor.js';
import { initAI, generateSummary, generateExperience } from './ai.js';

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('resume-form');
  const preview = document.getElementById('resume-preview');
  const aiInput = document.getElementById('ai-input');
  const storageKey = 'resumeDraft';

  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  function getFormData() {
    const value = id => form.elements[id]?.value?.trim() || '';
    return { personal: { name: value('name'), email: value('email'), summary: value('summary') },
      experienceText: value('experience') };
  }

  function addText(parent, tag, value) {
    const node = document.createElement(tag);
    node.textContent = value;
    parent.appendChild(node);
    return node;
  }

  function renderPreview(data) {
    if (!preview) return;
    preview.replaceChildren();
    const personal = data.personal || {};
    const header = document.createElement('div');
    header.className = 'resume-header';
    addText(header, 'h1', personal.name || 'Имя не указано');
    if (personal.email) addText(header, 'p', personal.email);
    preview.appendChild(header);

    const summary = document.createElement('section');
    summary.className = 'resume-summary';
    addText(summary, 'h2', 'О себе');
    addText(summary, 'p', personal.summary || 'Описание отсутствует');
    preview.appendChild(summary);

    if (data.experienceText) {
      const experience = document.createElement('section');
      experience.className = 'resume-summary';
      addText(experience, 'h2', 'Опыт работы');
      data.experienceText.split(/\n+/).map(s => s.replace(/^\s*[-•]\s*/, '').trim()).filter(Boolean)
        .forEach(item => addText(experience, 'p', '• ' + item));
      preview.appendChild(experience);
    }
  }

  function applyData(data) {
    const p = data.personal || {};
    for (const id of ['name', 'email', 'summary']) {
      if (form.elements[id]) form.elements[id].value = p[id] || '';
    }
    if (form.elements.experience) form.elements.experience.value = data.experienceText || '';
    renderPreview(data);
  }

  form?.addEventListener('input', () => renderPreview(getFormData()));
  initEditor?.();
  initAI?.();

  document.getElementById('btn-save')?.addEventListener('click', () => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(getFormData()));
      showToast('Черновик сохранён');
    } catch (error) {
      showToast('Не удалось сохранить черновик в браузере', 'error');
    }
  });

  document.getElementById('btn-load')?.addEventListener('click', () => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (!saved) return showToast('Сохранённых черновиков нет', 'error');
      const data = JSON.parse(saved);
      if (!data || typeof data !== 'object') throw new Error('Некорректный формат');
      applyData(data);
      showToast('Черновик загружен');
    } catch (error) {
      showToast('Не удалось прочитать черновик: данные повреждены', 'error');
    }
  });

  document.getElementById('btn-pdf')?.addEventListener('click', async () => {
    if (!preview || !window.html2pdf) return showToast('Библиотека PDF не загружена', 'error');
    try {
      await window.html2pdf().set({ margin: 12, filename: 'resume.pdf',
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' } }).from(preview).save();
      showToast('PDF подготовлен');
    } catch (error) {
      showToast('Не удалось создать PDF', 'error');
    }
  });

  async function runAI(button, task) {
    const raw = aiInput?.value.trim();
    if (!raw) return showToast('Введите исходные сведения для ИИ', 'error');
    const original = button.textContent;
    button.disabled = true;
    button.textContent = 'Генерация…';
    try {
      const result = await task(raw);
      if (!result) throw new Error('Пустой ответ');
      const target = task === generateSummary ? form.elements.summary : form.elements.experience;
      if (target) target.value = result;
      renderPreview(getFormData());
      showToast('Текст сгенерирован. Проверьте факты перед использованием.');
    } catch (error) {
      showToast('Не удалось получить ответ от Ollama. Проверьте сервер и модель.', 'error');
    } finally {
      button.disabled = false;
      button.textContent = original;
    }
  }

  document.getElementById('btn-ai-summary')?.addEventListener('click', e =>
    runAI(e.currentTarget, generateSummary));
  document.getElementById('btn-ai-exp')?.addEventListener('click', e =>
    runAI(e.currentTarget, generateExperience));

  renderPreview(getFormData());
});
