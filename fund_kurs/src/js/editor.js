export function initEditor(renderPreview) {
  const form = document.getElementById('resume-form');
  
  if (form) {
    form.addEventListener('input', (e) => {
      const data = new FormData(form);
      const obj = Object.fromEntries(data);
      if (renderPreview) renderPreview(obj);
    });
  }
}

export function saveDraft() {
  const form = document.getElementById('resume-form');
  if (!form) return;
  const data = new FormData(form);
  const obj = Object.fromEntries(data);
  localStorage.setItem('resumeDraft', JSON.stringify(obj));
  alert('Черновик сохранен!');
}

export function loadDraft(renderPreview) {
  const saved = localStorage.getItem('resumeDraft');
  if (!saved) return;
  
  const data = JSON.parse(saved);
  const form = document.getElementById('resume-form');
  if (!form) return;

  Object.keys(data).forEach(key => {
    if (form.elements[key]) {
      form.elements[key].value = data[key];
    }
  });
  
  if (renderPreview) renderPreview(data);
  alert('Черновик загружен!');
}

export function downloadPDF() {
  const element = document.getElementById('resume-preview');
  if (element && window.html2pdf) {
    window.html2pdf().from(element).save('resume.pdf');
  } else {
    alert('Ошибка: библиотека PDF не загружена или нет элемента предпросмотра');
  }
}