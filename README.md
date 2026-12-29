# Usecase To Do

GitHub-ähnliches Todo-Board mit Board- und Tabellenansicht.

## Lokal starten

```bash
npm install
npm run dev
```

Ohne Datenbank werden die Daten lokal im Browser gespeichert. Für den Vercel-Link und geräteübergreifende Speicherung muss das Projekt mit einer Neon-Postgres-Datenbank verbunden werden.

## Vercel-Dashboard und dauerhafte Speicherung

1. Im Vercel-Projekt unter **Storage** eine **Neon Postgres**-Integration hinzufügen.
2. Die Umgebungsvariable `DATABASE_URL` für `Production`, `Preview` und `Development` aktivieren.
3. Ein neues Deployment auslösen.

Die API unter `/api/todos` legt die Tabelle `todos` beim ersten Aufruf automatisch an. Neue Todos, Änderungen und Löschungen werden danach zentral in Postgres gespeichert und sind über den Vercel-Link auf allen Geräten verfügbar.
