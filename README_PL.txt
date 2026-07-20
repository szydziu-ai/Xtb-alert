TRADING AI — LEPSZA WERSJA ALERTÓW NA IPHONE

Jak to działa:
TradingView generuje sygnał KUP / SPRZEDAJ / CZEKAJ.
TradingView wysyła webhook do Cloudflare.
Cloudflare wysyła wiadomość przez Telegram.
Telegram pokazuje baner powiadomienia, nawet gdy masz otwarte XTB.

PLIKI:
1. worker.js — kod Cloudflare Worker.
2. Trading_AI_Signal_v1.pine — wskaźnik TradingView.
3. test-webhook.json — przykładowy test.

CO TRZEBA USTAWIĆ W CLOUDFLARE:
- TELEGRAM_BOT_TOKEN
- TELEGRAM_CHAT_ID
- WEBHOOK_SECRET

Adres webhooka:
https://xtb-alert.szydziu.workers.dev/signal

W TradingView:
1. Dodaj kod Pine do Pine Editor.
2. W kodzie zastąp WPISZ_TUTAJ_SEKRET swoim sekretem.
3. Dodaj wskaźnik do wykresu XAU/USD.
4. Utwórz alert:
   Warunek: Trading AI — Any alert() function call
   Webhook URL: https://xtb-alert.szydziu.workers.dev/signal
   Powiadomienia aplikacji: włączone

WAŻNE:
To jest wskaźnik techniczny, a nie gwarancja wyniku.
Sygnał jest liczony po zamknięciu świecy, żeby ograniczyć fałszywe zmiany w trakcie świecy.
Najpierw testuj na małej pozycji albo rachunku demonstracyjnym.