# KROK0-WIN-FIRST — Open Agentic Web Challenge / Dispatch Lab

provenance: odczyt lokalny, bez mutacji; 24.12.2026; źródła: regulamin Devpost
(2026-12-23), lista `docs/agentic_websites.md` (283 wpisy, stan 23.12.2026),
`agentic-web/conformance/README.md`, własne pliki `open-agentic-web/` i raporty HACATON.

**Naruszenie procesu (zapisane jawnie):** projekt zbudowano 23.12.2026 **przed**
spisaniem tej bramki. Zasada WIN-FIRST v2 wymaga bramki przed implementacją. Ta
bramka jest więc **retrospektywna**; nie unmieważnia wykonanej pracy, ale ustala, czy
wolno zgłosić projekt. Werdykt poniżej: **HOLD**.

## TOP5_BENCHMARK — 10 porównań z tej samej klasy (lista agentic websites)

| # | Projekt (lista) | Co robi | Ocena względem nas |
|---|---|---|---|
| 1 | QuorumBus | 2 agenci, 5 deterministycznych bramek, potwierdzenia z wersjonowaniem, łańcuch pokwitowań SHA-256 | **Mocniejszy** w technologii; nasz bliższy odpowiednik |
| 2 | SpecDrift Desk | 4 agenci, audyt dryfu OpenAPI, bramki potwierdzenia, most dla par | Mocniejszy w technologii i współpracy par |
| 3 | ScopeGate Studio | firewall egress, micro-sandbox, sly_data, HITL, ledger ECDSA | Zdecydowanie mocniejszy technicznie |
| 4 | AegisWeave | polityki, sealed-bid, firewall sly_data, audytor 15-check | Mocniejszy technicznie |
| 5 | Agent Customs | audyt stron agentowych pod kątem instrukcji wstrzykiwanych z par | Inna klasa; mocniejszy w „bezpieczeństwie" |
| 6 | AgentTrust | 42-regułowy skaner, Trust Score, Policy Lab, sandbox | Mocniejszy technicznie |
| 7 | ContractLens | 18 deterministycznych reguł umów, cytowanie linii, redlines | Porównywalny determinizm; mocniejszy output |
| 8 | Agent Crash Test | testuje, które akcje strony wykonują się bez pytania | Bliższy tematyczny; mocniejszy jako narzędzie |
| 9 | Recalled? | 3 339 notyfikacji CPSC, zero-key, wspólny odczyt dla par | Mocniejszy w realnym wpływie |
| 10 | Trip Relay | dwa originy, karta zgody, blokada PII, pokwitowanie hash | Mocniejszy w межorigin i prywatności |

Wniosek: w klasie „agentic website" dominują narzędzia audytowe i bezpieczeństwa z
większą głębią techniczną. Nasz projekt jest **prostorym demo transakcyjnym**. Nie
mamy dowodu, że bijemy 99% zgłoszeń — a to jest warunek top-1%.

## TOP1_PERCENT_BAR

Aby realnie być w top-1%, musiałoby być prawdą:
1. **Między-stronny dowód:** inna strona agentowa wywołuje nasz most (odczyt) i
   pokazuje to na żywo, z kartą zgody; oraz nasz agent sam pyta partnera o odczyt.
   Dziś: most jest, `check_partner` OK, ale **brak demonstracji z drugą stroną**.
2. **Mierzalny wpływ:** liczbowy benchmark „guardrail vs naiwne przypisanie" na
   powtarzalnym zestawie, z jasną definicją błędu.
   **ZROBIONE 24.12:** `benchmark.mjs` → `BENCHMARK.json`; 100 syntetycznych paczek:
   guardrail 58 routed / 42 held / **0 złych usług**; naiwne 77 routed / 23 held /
   **19 złych usług** i 19 paczek bez deklaracji skierowanych.
3. **10-sekundowy dowód:** HOLD widoczny w pierwszych 10 s materiału.
   **ZROBIONE 24.12:** film przemontowany (21,84 s, bez karty tytułowej na starcie):
   guardrail i wiersze HOLD widoczne od ok. 4,7–5 s (pomiar na klatkach: czerwone
   statusy w klatce 5 s i dalej).
4. **Trwała wartość / wkład społeczności:** np. opublikowany test lub most
   wielokrotnego użytku. Dziś: publiczny odczyt demo batcha + benchmark.

**Status: 3/4 spełnione** (brakuje demonstracji między-stronnej). Wciąż nie top-1%.

## WIN_DELTA_10S

„Paczka bez deklaracji jest **zatrzymana**, nie zgadywana — i strona pokazuje
dlaczego."

**Po przemontowaniu 24.12:** film 21,84 s zaczyna się od uruchomienia guardrailu;
wiersze HOLD (czerwone) są na ekranie od ok. 4,7–5 s i trwają do ~10,7 s. Różnica
„HOLD vs zgadywanie" jest teraz widoczna w pierwszych 10 s. Brakuje jedynie
demonstracji, że ta sama zasada działa między stronami.

## RUBRIC_PROOF_MATRIX

Kryteria Stage 2 (równo ważone): Technological Implementation, Design, Potential
Impact, Quality of the Idea.

| Kryterium | Planowany/istniejący dowód | Status |
|---|---|---|
| Technological Implementation | 2 agenci, 5 akcji, check wersji, bramka potwierdzenia, most odczytu, 10/10 testów, `check_partner` OK, konformance file check PASS, benchmark `BENCHMARK.json` | **Dobry, nie wybitny** — brak demo między-stronnego, brak kryptograficznych pokwitowań |
| Design | Kompletna strona: reguły, usługi, tabela, formularz, przyciski, pokwitowanie, panel asystenta; 5 zrzutów i film | **Mocny** — kompletny produkt, jasny stan |
| Potential Impact | Deterministyczny guardrail, jawne „dlaczego HOLD", pomiar 100 paczek: 0 vs 19 błędnych usług (benchmark) | **Umiarkowany** — jest metryka, brak realnego użytkownika |
| Quality of the Idea | Lekcja z Sentry: „nie zgaduj, wymagaj deklaracji"; różni się od przykładów organizatora (pizza/guesthouse) | **Umiarkowany** — pomysł sensowny, ale bliski istniejącym bramkom |

## SPONSOR_TOOL_STORY

Sponsor: Cognizant; partnerzy: Mozilla, MIT NANDA, AWS, UT Austin, AI Commons.
Regulamin **nie wymaga** konkretnego narzędzia sponsora. Wprowadza opcjonalne konto
Otari i feedback (środki Otari). My: używamy wymaganego spec + runtime; **nie mamy**
konta Otari ani opinii. Dodatkowo kryterium Potential Impact premiuje narzędzia
Zbudowane i udostępnione społeczności — mamy most odczytu, ale bez opisu wkładu.
**Status: neutralny / do poprawy w narracji.**

## DEMO_FIRST_20S

Film v2 (21,84 s, 1280×800, H.264+AAC) wg logu nagrania:
0–2,5 ładowanie; 2,5–4,7 strona; **4,7–10,7 guardrail: 0 queued, 4 routed, 2 held**;
10,7–12,7 dodanie paczki (P-107); 12,7–14,6 drugi guardrail (5 routed, 2 held);
14,6–16,5 commit (DL-1); 16,5–20,1 pokwitowanie; 20,1–22,4 panel asystenta.
Bez karty tytułowej na starcie. **Wymóg 10 s: spełniony.**

## JUDGE_FRICTION_PLAN

- Strona publiczna HTTPS, bez logowania i klucza do **obejrzenia** demo i reguł.
- Asystent: BYOK (Otari lub inny router) — brak konta w repo; to zgodne z regułami
  („visitor's own key") i nie dominuje w demie.
- Repo i sieć publiczne, `bridge/` publiczny; `check_partner` OK.
- Konformance file check PASS na publicznym URL. **Page check** oficjalnego
  konformance: środowisko VPS bez piaskownicy Chrome (`SIGTRAP`) — u sędziów zadziała.
- **Ocena: mocna** (najlepiej oceniany wymiar).

## USER_IMPACT_METRIC

Metryka: poprawność routingu i liczba paczek zatrzymanych zamiast zgadywanych.
**Zmierzone 24.12** (`benchmark.mjs` → `BENCHMARK.json`, deterministyczne, bez LLM):
- 100 syntetycznych paczek: guardrail **0 błędnych usług**, naiwne **19 błędnych**;
- paczki bez deklaracji skierowane: guardrail **0**, naiwne **19**;
- seed (6 paczek): guardrail 4 routed/2 held/0 błędów, naiwne 5 routed/1 held/1 błąd.
**Status: spełnione** — jest liczba do kryterium Potential Impact (demo syntetyczne).

## ADVERSARIAL_TOP5_PRE_SUBMIT_GATE

Porównanie gotowego projektu z QuorumBus, Agent Crash Test, ScopeGate, SpecDrift Desk,
Agent Customs:

| Wymiar | Nasz wynik vs konkurencja |
|---|---|
| Technological Implementation | **przegrywamy** (prostszy, brak krypto-pokwitowań, brak między-stronnego demo) — choć mamy liczbowy benchmark |
| Design | **wygrywamy lub remis** (kompletna, czytelna strona + materiały) |
| Potential Impact | **przegrywamy** (metryka jest, brak realnego odbiorcy) |
| Quality of the Idea | **remis / lekko niżej** (podobne bramki) |

Reguła: submit tylko, jeśli realnie wygrywamy **co najmniej dwa** wymiary i jesteśmy
konkurencyjni w reszcie. **Status: FAIL (1 wymiar: Design).**

## Decyzja

**HOLD — nie zgłaszać w obecnym stanie.** Nie twierdzić „READY_TO_SUBMIT" (poprzedni
wpis w rejestrze był przed tą bramką). Stan domknięcia (24.12):
1. ~~film: HOLD w pierwszych 10 s, bez karty na starcie~~ — **zrobione**: 21,84 s,
   HOLD od ~4,7–5 s;
2. ~~benchmark guardrail vs naiwne przypisanie~~ — **zrobione**: `BENCHMARK.json`,
   0 vs 19 błędnych usług na 100 paczkach;
3. demo między-stronne (inna strona wywołuje nasz most odczytu z kartą zgody i
   zrzutem) — **do zrobienia**;
4. po tym ponowić ADVERSARIAL_TOP5_PRE_SUBMIT_GATE i dopiero wtedy zmienić status.

Naruszenie procesu: implementacja przed bramką (retrospektywnie). Brak zgłoszenia
Devpost (wymaga sesji użytkownika). Nie wprowadzono zmian w opublikowanej stronie po
bramce; opublikowany stan = zbudowany 23.12.2026.
