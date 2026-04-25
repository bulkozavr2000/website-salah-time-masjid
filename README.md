# website-salah-time-masjid

Веб-сайт для отображения актуального времени молитв (намазов) в мечетях Ташкента.

A web app that displays current salah (prayer) times for mosques in Tashkent.

## Структура / Structure

```
frontend/   — Статический фронтенд (HTML/CSS/JS)
```

## Запуск / Running locally

Откройте `frontend/index.html` в браузере, либо запустите локальный сервер:

```bash
cd frontend
python3 -m http.server 8000
```

Затем перейдите на `http://localhost:8000`.

## Источник данных / Data source

Время молитв загружается через публичное API [Aladhan](https://aladhan.com/prayer-times-api)
для координат Ташкента (метод расчёта: Muslim World League).
