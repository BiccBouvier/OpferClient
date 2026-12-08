// Opferclient: Seite nach der Microsoft-Anmeldung (OpferChat-Stil)
pub const SUCCESS_HTML: &str = r##"<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Opferclient – Anmeldung</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font:15px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;color:#e8ebf7;background-color:#12152a;background-image:linear-gradient(rgba(232,235,247,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(232,235,247,.045) 1px,transparent 1px);background-size:20px 20px}
.card{width:100%;max-width:400px;background:#1b1f37;border:1px solid #2c3152;border-radius:20px;padding:32px 28px;text-align:center}
.mark{font-family:"Permanent Marker","Segoe Print",cursive;font-size:26px;display:inline-block;position:relative;isolation:isolate;margin-bottom:22px}
.mark:after{content:"";position:absolute;left:-4px;right:-6px;bottom:2px;height:12px;background:#ffe14d;opacity:.9;border-radius:6px 12px 8px 12px;transform:rotate(-1.6deg);z-index:-1}
.ic{width:60px;height:60px;border-radius:18px;margin:0 auto 18px;display:flex;align-items:center;justify-content:center;background:#ffe14d}
.ic svg{width:30px;height:30px}
h1{font-size:21px;font-weight:750;margin-bottom:8px}
p{color:#9da3c0}
.hint{margin-top:18px;padding-top:14px;border-top:1px solid #2c3152;font-size:13px}
</style>
</head>
<body>
<div class="card">
<div class="mark">Opferclient</div>
<div class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="#1d2340" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.8l4.4 4.4L19 7.6"/></svg></div>
<h1>Microsoft-Anmeldung erhalten</h1>
<p>Der Launcher meldet dich jetzt bei Minecraft an. Schau gleich wieder in den Opferclient.</p>
<p class="hint">Du kannst dieses Fenster schließen.</p>
</div>

</body>
</html>"##;
