---
name: ai-resume
description: Генерация разделов резюме на основе сырого ввода.

# AI Resume Skill
Вход: rawInput (строка), section (summary | experience | skills).
Выход JSON: { "generated": "...", "notes": "..." }

Инструкции:
- summary: 3 предложения от первого лица без "я".
- experience: 2–4 bullet points, каждый начинается с глагола прошедшего времени.
- skills: массив 5–10 навыков.
- Не выдумывай факты, которых нет во входе.