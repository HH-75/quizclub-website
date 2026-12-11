# 3. Het quizspel bewaart resultaten apart

- **Beslissing:** het quizspel laat 2 tot en met 8 spelers op één computer twee rondes spelen. Vier goede antwoorden leveren per ronde 20 punten op. De resultaten blijven in de lokale opslag van de browser.
- **Waarom:** de speluitslagen mogen de officiële uitslag van de laatste quizavond en de berekeningen van het scorebord niet wijzigen of naar een server sturen.
- **Andere mogelijkheid:** de spelresultaten toevoegen aan `data/scores.json`, waardoor de officiële uitslag en de gemiddelde score veranderen.
- **Speciaal geval:** een gelijke score laat alle spelers als aparte rijen staan. Als iemand voor het einde stopt, wordt de sessie niet opgeslagen.
- **Wie en wanneer:** projectbesluit voor deze module, 11 december 2026.
