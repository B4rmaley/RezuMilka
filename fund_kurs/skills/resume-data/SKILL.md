---
name: resume-data
description: Схема данных резюме и валидация.

# Resume Data Skill
Схема JSON:
{
  "personal": { "name": "", "email": "", "phone": "", "location": "", "summary": "" },
  "experience": [ { "title": "", "company": "", "start": "", "end": "", "bullets": ["" ] } ],
  "education": [ { "degree": "", "school": "", "year": "" } ],
  "skills": [""],
  "projects": [ { "name": "", "description": "", "link": "" } ]
}

Правила: даты YYYY-MM; bullets — массив строк; summary 2–4 предложения.
Валидация: personal.name обязателен; перед PDF нужен хотя бы один из experience/education/projects.