# WinWallAI 🎨

AI-генератор обоев для Windows. Автоматически создаёт красивые обои с помощью нейросети и устанавливает их на рабочий стол.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Platform](https://img.shields.io/badge/platform-Windows-brightgreen.svg)

## Возможности

- 🤖 **AI-генерация** — создаёт уникальные обои через FreeGen.app
- 🖼️ **Автоустановка** — сразу ставит обои на рабочий стол
- 🎲 **Случайные промпты** — 115 тем: горы, леса, закаты, северное сияние...
- 💾 **История** — сохраняет все сгенерированные обои
- 🍪 **Авто-cookies** — закрывает popup'ы согласия

## Установка

1. Установите [Node.js](https://nodejs.org/) (LTS версию)

2. Склонируйте репозиторий:
```batch
git clone https://github.com/username/WinWallAI.git
cd WinWallAI
```

3. Установите зависимости:
```batch
npm install
```

4. Установите браузер для Puppeteer:
```batch
npx puppeteer browsers install chrome
```

Или если команда выше не работает:
```batch
node node_modules/puppeteer/install.mjs
```

## Использование

Просто запустите:
```batch
node winwallai.js
```

Скрипт автоматически:
1. Откроет FreeGen.app в фоновом режиме
2. Сгенерирует картинку по случайному промпту
3. Сохранит в `Pictures/WinWallAI/`
4. Установит как обои рабочего стола

## Примеры промптов

- 🏔️ Горный пейзаж на закате
- 🌸 Японский сад с сакурой
- 🏠 Зимняя хижина под северным сиянием
- 🦊 Рыжая лиса в снежном лесу
- 🌃 Токио ночью с фонарями

## Структура проекта

```
WinWallAI/
├── winwallai.js      # Основной скрипт
├── package.json      # Зависимости
├── README.md         # Документация
└── LICENSE           # Лицензия MIT
```

## Требования

- Windows 10/11
- Node.js 16+
- Chrome/Chromium браузер (устанавливается автоматически с Puppeteer)
- ~200MB свободного места (для Puppeteer и браузера)

## Лицензия

MIT License — свободное использование и модификация.

---

Создано с ❤️ для [OpenClaw](https://github.com/openclaw/openclaw)
