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
- Profile: immer ein Profil "Standard" (Minecraft 1.21.11, Fabric, nicht löschbar). Weitere Profile legt man selbst
  mit "Hinzufügen" an (Name, mit Mods oder Vanilla, Version). Keine vorgefertigten NoRisk-Profile mehr.
  Die Mod-Schalter gelten pro Profil.
- Neues Aussehen nach dem OpferChat-Quellcode (dunkles "Schulheft"): kariertes Papier, Seitenleiste wie die Chatliste,
  Textmarker-Gelb als Akzent, flache Karten, Knöpfe, Schalter und Fenster wie in der App, eigene Strich-Symbole.
  Hintergrund-Effekte, Schnee, Glüh-Ränder, Milchglas und die Minecraft-Pixelschrift als Standard sind entfernt.
- Keine NoRisk-Feature-Flags mehr (Flagsmith hätte eine Installations-ID an NoRisk geschickt).
- Navigation: Spielen, Profile, Mods, Skins, Einstellungen.
- Profil-Detailseite im OpferChat-Stil, Standard-Profil dort gegen Versionswechsel gesperrt. Sprache standardmäßig Deutsch.
- Anmeldung: Microsoft-Login in einem eigenen Launcher-Fenster (eigene Azure-App, Client-ID eingebaut), Minecraft-Token
  über login_with_xbox, verständliche deutsche Fehlermeldungen (z. B. wenn Mojang die App noch nicht freigegeben hat).
  Kein Referral-Bericht an NoRisk mehr nach der Anmeldung. Anmelde-Seiten im OpferChat-Stil.
- Begrüßungsbildschirm neu (ohne NoRisk-Schriftzug und Capes), Tray-Menü und Fehlerfenster auf Opferclient umbenannt,
  Capes- und Clips-Seiten entfernt, NoRisk-Links (AGB, Datenschutz, Discord) auf opferchat.com.
- Großes Umbenennen: alle Namen mit "norisk"/"nrc" in Code, Dateien, Ordnern, Befehlen, Übersetzungs-Schlüsseln und
  Crates heißen jetzt "opfer"/"opc" (z. B. opfer_packs, OpferMod, opfer-ipc). Dateiformat .opferpack, alte .noriskpack-Dateien
  lassen sich weiter importieren. Gespeicherte Profile und Konten aus älteren Versionen werden weiter gelesen (serde-Alias).
  Absichtlich unverändert: NoRisk-Server-Adressen (werden blockiert), das Skin-Renderer-Paket @noriskclient/… samt
  Paketquelle in .npmrc, Lizenz- und Herkunftsangaben. NoRisk-Changelogs, Flatpak-Packaging, Testdaten und Editor-Regeln gelöscht.
- Eigener Skin-Renderer statt des NoRisk-Pakets @noriskclient/nrc-skin-renderer: 3D mit skinview3d (MIT), 2D-Vorschau
  selbst gezeichnet (src/lib/opferskin). Keine Paketquelle von NoRisk mehr (.npmrc leer). Keine Kosmetik/Emotes mehr.
- Clip-Aufnahme wird nicht mehr gebaut oder mitgeliefert (kein FFmpeg-/OBS-Download beim Bauen), Werbe-Fenster (Applixir)
  und Clip-Editor-Fenster entfernt. 106 nicht mehr benutzte Oberflächen-Dateien gelöscht (Capes, Freunde, Chat, Clips,
  Shop, News, Werbung, Schnee, Referral). Credits nennen NoRisk als Original-Launcher.
- Rust-Hintergrund aufgeräumt: Befehle und Module für Werbung (Applixir), Capes-Shop, NoRisk-Kosmetik, Freunde und Chat,
  Rechtstexte, NoRisk-News/Updates, Twitch-Verknüpfung und Nametag-Symbole gelöscht. Oberfläche ohne Benachrichtigungen,
  Rechtstext-Abfrage, Werbe-Einstellung und Adventskalender; Figur ohne Kosmetik/Emotes. Weitere 32 Dateien gelöscht.
- Einstellungen wie in OpferChat: Suchfeld, Überkacheln (Allgemein, Aussehen, Erweitert, Fehlersuche) mit Unterkacheln
  zum Aufklappen. Log-Fenster im OpferChat-Stil (kariertes Papier, Karten, eigene Titelleiste).
- Startseite zeigt rechts nur noch Opfercheats und (bald) OpferChat; die übrigen Mods laufen automatisch mit.
- Importierte Fabric-Profile (z. B. aus NoRisk) bekommen einmal automatisch die Opferclient-Mods (Opfercheats aus).
- Einstellungen ohne Clips, Discord-Status, Auto-/Beta-Updates, Experimentell-Modus und Analysen. Weniger Akzentfarben.
