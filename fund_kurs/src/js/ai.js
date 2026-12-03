export function initAI() {
}

export async function generateSummary(rawInput) {
  try {
    const response = await fetch('http://localhost:11434/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'qwen3:8b',
        messages: [
          { 
            role: 'system', 
            content: 'Ты — профессиональный карьерный консультант. Напиши краткое и цепляющее описание (Summary) для резюме от первого лица (без местоимения "я"). Максимум 3-4 предложения.' 
          },
          { 
            role: 'user', 
            content: rawInput 
          }
        ],
        stream: false,
        think: false,
        options: {
          num_predict: 150,
          stop: ["\n\n", "###"]
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Ошибка Ollama: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0].message.content.trim();
  } catch (error) {
    console.error('Ошибка при генерации Summary:', error);
    return null;
  }
}

export async function generateExperience(rawInput) {
  try {
    const response = await fetch('http://localhost:11434/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'qwen3:8b',
        messages: [
          { 
            role: 'system', 
            content: 'Ты — профессиональный карьерный консультант. На основе текста пользователя напиши 2-3 достижения (bullet points) для раздела "Опыт работы". Каждый пункт начинай с глагола прошедшего времени (например, "Разработал", "Внедрил"). Верни только список, каждый пункт с новой строки и тире.' 
          },
          { 
            role: 'user', 
            content: rawInput 
          }
        ],
        stream: false,
        think: false,
        options: {
          num_predict: 200,
          stop: ["\n\n", "###"]
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Ошибка Ollama: ${response.status}`);
    }

    const data = await response.json();
    return data.choices[0].message.content.trim();
  } catch (error) {
    console.error('Ошибка при генерации опыта:', error);
    return null;
  }
}