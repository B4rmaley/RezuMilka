const endpoint = 'http://localhost:11434/v1/chat/completions';
const model = 'qwen3:8b';

async function generate(rawInput, instruction, maxTokens = 180) {
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: instruction + ' Не добавляй факты, цифры, компании, навыки или достижения, которых нет во входных данных. Если информации недостаточно, укажи это нейтрально.' },
        { role: 'user', content: rawInput }
      ],
      stream: false,
      options: { num_predict: maxTokens }
    })
  });
  if (!response.ok) throw new Error(`Ollama HTTP ${response.status}`);
  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  if (typeof content !== 'string' || !content.trim()) throw new Error('Пустой ответ модели');
  return content.trim();
}

export function initAI() {}

export function generateSummary(rawInput) {
  return generate(rawInput,
    'Составь краткое профессиональное описание для резюме на русском языке, 2–4 предложения, без местоимения «я».', 160);
}

export function generateExperience(rawInput) {
  return generate(rawInput,
    'Составь 2–4 коротких пункта опыта/достижений. Каждый пункт начни с глагола прошедшего времени. Верни только пункты списка.', 220);
}
