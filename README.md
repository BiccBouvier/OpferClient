# Opferclient-Launcher

Minecraft-Launcher im OpferChat-Look (Windows). Basiert auf dem NoRisk Client Launcher (GPL-3.0), siehe `AENDERUNGEN.md`.

## Bauen über GitHub
1. Neues Repository anlegen (z. B. `Opferclient-Launcher`, mit README).
2. Datei `.github/workflows/unpack.yml` aus dieser ZIP anlegen ("Add file" → "Create new file", Namen eintippen, Inhalt einfügen).
3. `opferclient-launcher.zip` hochladen. Entpacken + Bauen läuft automatisch (dauert beim ersten Mal 20–30 Minuten).
4. Fertig: Actions → letzter Lauf → Artifacts → `opferclient-launcher-windows` (darin der Installer).

## Microsoft-Anmeldung
Nach der Freigabe deiner Azure-App: Repository → Settings → Secrets and variables → Actions → **Variables** →
`OPFERCLIENT_MS_CLIENT_ID` = deine Client-ID. Danach neu bauen. In Azure als Plattform "Mobile and desktop applications"
mit Weiterleitungs-URI `http://localhost/callback` eintragen.
