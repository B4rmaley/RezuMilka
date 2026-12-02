export function initPDF() {
}

export function downloadPDF() {
  const element = document.getElementById('resume-preview');
  if (element && window.html2pdf) {
    window.html2pdf().from(element).save('resume.pdf');
  } else {
    alert('Ошибка: библиотека PDF не загружена или нет элемента предпросмотра');
  }
}