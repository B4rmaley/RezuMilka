export function initAI() {
}

export async function generateSummary(rawInput) {
  try {
    const response = await fetch('http://localhost:1234/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'qwen3:8b',
        messages: [{ role: 'user', content: `Улучши это описание для резюме, верни только текст: ${rawInput}` }]
      })
    });
    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error('Ошибка ИИ:', error);
    return null;
  }
}

export async function generateExperience(rawInput) {
  try {
    const response = await fetch('http://localhost:1234/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'qwen3:8b',
        messages: [{ role: 'user', content: `Сделай 2-3 пункта (bullet points) для раздела "Опыт работы" на основе текста: ${rawInput}. Верни только список.` }]
      })
    });
    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error('Ошибка ИИ:', error);
    return null;
  }
}