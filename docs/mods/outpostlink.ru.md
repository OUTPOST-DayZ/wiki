---
title: OutpostLink
description: Связь сервера DayZ с Discord: живой статус, лента убийств, события, статистика игроков, рейды и управление сервером прямо из Discord.
tagline: Сервер DayZ в вашем Discord: живой статус, лента убийств, события, статистика и управление.
cover: img/outpostlink/hero-ru.jpg
tags: Лента убийств | Живой статус | Управление из Discord
order: 160
status: in-development
---

<link rel="stylesheet" href="{{root}}tools/outpostevents/page.css">
<div class="ope-hero">
<div>
<div class="eyebrow">Серверный мод · <span class="badge dev">В РАЗРАБОТКЕ</span></div>
<h1 class="hero-title">Ваш сервер <em>живёт в Discord</em></h1>
<p class="ope-lead">OutpostLink связывает сервер DayZ с вашим Discord. Игроки видят, кто онлайн, кто кого и с какого расстояния, где упал самолёт. Администрация управляет сервером, не заходя в игру.</p>
<div class="ope-cta"><a class="btn" href="https://t.me/DayZModpackBot?start=support">Задать вопрос</a></div>
</div>
<div class="ope-hero-img"><img src="{{root}}img/outpostlink/hero-ru.jpg" alt="Статус сервера, лента убийств и событие в Discord"><span>Пример сообщений</span></div>
</div>
<div class="chips"><span class="chip hot">Лента убийств</span><span class="chip">Живой статус</span><span class="chip">Статистика игроков</span><span class="chip">Управление по ролям</span><span class="chip">Игроки ничего не скачивают</span><span class="chip">Русский и английский</span></div>

## Что внутри

<div class="ope-grid">
<div class="ope-f"><div class="ope-f-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12h5l3-8 4 16 3-8h5"/></svg></div><div class="ope-f-t">Живой статус</div><div class="ope-f-d">Одно сообщение, которое само обновляется: сколько играют, время, погода, рестарт. Картинка меняется вместе с погодой.</div></div>
<div class="ope-f"><div class="ope-f-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/></svg></div><div class="ope-f-t">Лента убийств</div><div class="ope-f-d">Кто кого, из чего, с какого расстояния и куда попал. Звери, заражённые, падения и голод тоже видны.</div></div>
<div class="ope-f"><div class="ope-f-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21v-8h4v8M10 21V5h4v16M15 21v-11h4v11"/></svg></div><div class="ope-f-t">Статистика</div><div class="ope-f-d">Лучшие по убийствам, дальнему выстрелу и времени в игре. У каждого игрока своя карточка.</div></div>
<div class="ope-f"><div class="ope-f-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7M5 10v10h14V10M12 13v3M12 18.500v.5"/></svg></div><div class="ope-f-t">Рейды</div><div class="ope-f-d">Администрация видит взрывы и сломанные стены. Владелец базы получает сообщение в личку.</div></div>
<div class="ope-f"><div class="ope-f-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 9l3 3-3 3M12 15h6"/></svg></div><div class="ope-f-t">Управление</div><div class="ope-f-d">Сообщения в игру, кик, бан, рестарт с предупреждением, время и погода. Только для ролей, которые вы выбрали.</div></div>
<div class="ope-f"><div class="ope-f-i"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM9 12l2 2 4-4"/></svg></div><div class="ope-f-t">Сигналы администрации</div><div class="ope-f-d">Подозрительные игроки и кики BattlEye приходят в закрытый канал, решение остаётся за человеком.</div></div>
</div>

## Как это выглядит

Примеры сообщений бота. Игроки и числа придуманы.

<div class="ope-evg">
<div class="ope-e"><div class="ope-e-img"><img src="{{root}}img/outpostlink/status-ru.jpg" alt="Сообщение о состоянии сервера" loading="lazy"></div><div class="ope-e-b"><div class="ope-e-h"><b>Статус</b></div><div class="ope-e-d">Обновляется сам: онлайн, погода, рестарт и график за сутки.</div></div></div>
<div class="ope-e"><div class="ope-e-img"><img src="{{root}}img/outpostlink/kills-ru.jpg" alt="Лента убийств" loading="lazy"></div><div class="ope-e-b"><div class="ope-e-h"><b>Лента убийств</b></div><div class="ope-e-d">Одна строка на каждую смерть, у каждой причины свой значок.</div></div></div>
<div class="ope-e"><div class="ope-e-img"><img src="{{root}}img/outpostlink/event-ru.jpg" alt="Карточка события" loading="lazy"></div><div class="ope-e-b"><div class="ope-e-h"><b>События</b></div><div class="ope-e-d">С картинкой того места, где всё происходит.</div></div></div>
<div class="ope-e"><div class="ope-e-img"><img src="{{root}}img/outpostlink/stats-ru.jpg" alt="Топ игроков и карточка игрока" loading="lazy"></div><div class="ope-e-b"><div class="ope-e-h"><b>Топ и карточка игрока</b></div><div class="ope-e-d">За день, неделю или весь сезон.</div></div></div>
<div class="ope-e"><div class="ope-e-img"><img src="{{root}}img/outpostlink/admin-ru.jpg" alt="Команды администрации" loading="lazy"></div><div class="ope-e-b"><div class="ope-e-h"><b>Команды администрации</b></div><div class="ope-e-d">Опасные действия бот переспрашивает, каждое попадает в журнал.</div></div></div>
<div class="ope-e"><div class="ope-e-img"><img src="{{root}}img/outpostlink/map-ru.jpg" alt="Карта смертей" loading="lazy"></div><div class="ope-e-b"><div class="ope-e-h"><b>Карта смертей</b></div><div class="ope-e-d">Где погибают игроки, на рельефе вашей карты. Видит только администрация.</div></div></div>
</div>

## Вместе с другими модами

<ul class="ope-check">
<li><b>OutpostEvents</b> — самолёты, поезда и другие события приходят с картинкой.</li>
<li><b>OutpostGroup</b> — новости групп для администрации.</li>
<li><b>FortCraft, CabinCraft</b> — рейды на постройки игроков.</li>
<li><b>Другие моды и античиты</b> — их авторы могут отправлять свои сообщения и сигналы через OutpostLink.</li>
</ul>

## Для админа

<ul class="ope-check">
<li><b>Только на сервере</b> — игрокам ничего скачивать не нужно.</li>
<li><b>Начать можно без бота</b> — лента убийств и события работают сразу. Бот добавляет статус, статистику и команды.</li>
<li><b>Свой вид</b> — картинки и значки можно заменить своими.</li>
<li><b>Управление выключено, пока не включите</b> — и доступно только выбранным ролям.</li>
<li><b>Данные для сайта</b> — онлайн и топы можно показать на странице вашего проекта.</li>
<li><b>Поддержка</b> — поможем подключить Discord в Telegram.</li>
</ul>

## Установка

Сначала [общая инструкция по установке](../install.md), затем:

1. `@OutpostLink` добавьте только в `-servermod=`: игрокам он не нужен.
2. Запустите сервер один раз, появится файл настроек. Впишите в него каналы вашего Discord.
3. По желанию запустите бота. Пошаговая инструкция идёт в комплекте.

## История изменений

### В разработке

- Лента убийств, входы, события и рейды в каналах Discord.
- Бот: живой статус, статистика игроков, личные сообщения о рейде.
- Управление сервером по ролям и журнал действий.
- Карта смертей и данные для сайта.
- Картинки по погоде и местам, свои значки.
