# Opferclient-Launcher – Änderungen gegenüber dem NoRisk Client Launcher

Dieses Programm basiert auf dem **NoRisk Client Launcher** (https://github.com/NoRiskClient/noriskclient-launcher),
der selbst auf LiquidLauncher aufbaut. Lizenz: **GNU GPL v3** (siehe `LICENSE`). Auch dieser Launcher steht unter der GPL v3,
der Quellcode muss bei Weitergabe mitgegeben werden.

Geändert ab 6. Dezember 2026 (Opferchat):
- Name "Opferclient", OpferChat-Logo und -Farben (Gelb `#FEE14D`, Navy), runde moderne Schrift statt Pixel-Schrift.
- **Keine Verbindung zu NoRisk-Servern**: alle `*.norisk.gg`-Adressen sind zentral gesperrt (Backend und Oberfläche).
  Das Minecraft-Zugangstoken wird nicht mehr an Dritte geschickt. Analysen, Discord-Status, Freunde, Chat, Kosmetik,
  Capes, Shop, Werbung, News, Adventskalender, Clips, Rechtstexte und Empfehlungs-Tracking sind entfernt bzw. abgeschaltet.
- Microsoft-Anmeldung nur noch über eine eigene Azure-App (Client-ID beim Bauen als `OPFERCLIENT_MS_CLIENT_ID`).
- Eigene, eingebaute Mod-Liste (`src-tauri/opferclient_packs.json`): Opfercheats (standardmäßig aus), Sodium, Lithium,
  FerriteCore, Entity Culling, Iris, Mod Menu, Simple Voice Chat, Fabric API. Modrinth-Versionen werden für jede
  Minecraft-Version automatisch nachgeschlagen.
- Startseite: ein unsichtbares Profil, Versions-Button (Standard 1.21.11), Mod-Schalter rechts. Navigation nur noch
  Spielen, Mods, Skins, Einstellungen.
