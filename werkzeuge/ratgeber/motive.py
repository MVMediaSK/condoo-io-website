"""Gezeichnete Titelbilder für den Ratgeber (Inline-SVG, 640×400, keine externen Dateien).
Neues Motiv: Funktion/Eintrag ergänzen und in MOTIVE mit Hintergrund eintragen."""
I, B, S, T, M, W, G = '#0E1A2B', '#2A4DD1', '#4BA2E3', '#55B5A6', '#68D2BF', '#FFFFFF', '#C9D3E1'

def r(x, y, w, h, f, rx=8, extra=''):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{f}" {extra}/>'
def t(x, y, s, size=18, f=I, w=500, a='start', extra=''):
    return f'<text x="{x}" y="{y}" font-size="{size}" fill="{f}" font-weight="{w}" text-anchor="{a}" {extra}>{s}</text>'
def c(x, y, rad, f, extra=''):
    return f'<circle cx="{x}" cy="{y}" r="{rad}" fill="{f}" {extra}/>'
def p(d, st=I, sw=4, f='none', extra=''):
    return f'<path d="{d}" stroke="{st}" stroke-width="{sw}" fill="{f}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'
def linien(x, y, breiten, f='#E3E8EF', h=10, ab=22):
    return ''.join(r(x, y + i * ab, b, h, f, h / 2) for i, b in enumerate(breiten))
def kette(x, y, st, s=1.0):
    return f'<g transform="translate({x} {y}) scale({s})">' + p('M-3 5a7 7 0 0 1 0-10l5-5a7 7 0 0 1 10 10l-3 3', st, 3) + p('M3-5a7 7 0 0 1 0 10l-5 5a7 7 0 0 1-10-10l3-3', st, 3) + '</g>'
def haken(x, y, st=W, s=1.0):
    return p(f'M{x-7*s} {y}l{5*s} {6*s} {10*s}-{11*s}', st, 3.5 * s)

def links():
    o = r(170, 46, 300, 176, W, 16) + c(204, 80, 16, B) + linien(230, 70, [120, 80], G, 8, 16) + linien(192, 116, [250, 190])
    o += r(192, 160, 256, 44, '#EEF2FF', 10) + kette(216, 182, B, .9) + r(238, 177, 150, 10, B, 5)
    for i in range(8):
        x = 78 + i * 62
        an = i < 5
        o += r(x, 272, 50, 50, W if an else 'none', 12, '' if an else 'stroke="#ffffff99" stroke-width="2" stroke-dasharray="5 6"') + kette(x + 25, 297, B if an else '#ffffff99', .95)
    return o + t(320, 360, '5 von 8 Links in diesem Monat', 18, W, 500, 'middle')

def erechnung():
    o = r(120, 52, 210, 296, W, 14) + t(144, 92, 'Rechnung', 22) + linien(144, 114, [90, 120]) + linien(144, 182, [160, 160, 160]) + r(144, 270, 162, 2, G, 0) + r(232, 288, 74, 14, I, 7)
    o += p('M350 200h44m-12-12 12 12-12 12', M, 4)
    for i, (k, v) in enumerate((('Nummer', 'RE-0142'), ('Netto', '1.200,00'), ('USt', '228,00'), ('Brutto', '1.428,00'))):
        y = 92 + i * 56
        o += r(412, y, 160, 44, '#1E2E48', 10) + t(426, y + 28, k, 14, '#93A1B5') + t(558, y + 28, v, 15, W, 600, 'end')
    return o

def telefon():
    o = r(76, 92, 330, 84, W, 20) + p('M120 176v26l28-26z', W, 1, W) + t(104, 128, 'Hallo, ich bin der', 20) + t(104, 154, 'KI-Assistent von Salon Lena.', 20, B, 600)
    hs = [18, 40, 70, 48, 92, 120, 76, 104, 60, 88, 44, 66, 30, 52, 22]
    for i, h in enumerate(hs):
        o += r(96 + i * 22, 290 - h / 2, 10, h, B if i < 9 else '#9DB0F0', 5)
    return o + r(456, 64, 120, 272, I, 24) + r(464, 72, 104, 256, '#1E2E48', 18) + c(516, 142, 30, M) + p('M503 142h4m6-9v18m7-13v8m7-4h1', I, 4) + linien(486, 190, [60, 40], '#3A4D6D', 8, 18) + c(516, 290, 18, '#E5484D') + p('M507 293c5-5 13-5 18 0', W, 5)

def angebot():
    o = r(250, 44, 300, 92, B, 18) + r(268, 62, 40, 56, '#ffffff33', 6) + linien(276, 76, [24, 24, 16], W, 4, 10) + t(324, 86, 'Angebot_Website.pdf', 18, W, 600) + t(324, 110, 'Gelesen, 14:02', 14, '#C6D2FF')
    for i, (a, b) in enumerate((('Tag 2', 'Kurze Frage'), ('Tag 5', 'Beispiel'), ('Tag 21', 'Letzte Nachricht'))):
        y = 168 + i * 62
        o += t(96, y + 29, a, 15, '#5B6676', 600) + r(168, y, 270 - i * 24, 46, W, 14, 'stroke="#C9D7F5" stroke-width="1.5"') + t(188, y + 29, b, 17)
    return o + r(476, 290, 74, 48, W, 18) + ''.join(c(496 + i * 17, 314, 5, '#9DB0F0') for i in range(3)) + p('M88 190v124', '#C9D7F5', 2)

def nacht():
    o = c(196, 200, 116, '#1E2E48') + c(196, 200, 100, W)
    import math
    for i in range(12):
        a = math.radians(i * 30)
        o += c(round(196 + 84 * math.sin(a), 1), round(200 - 84 * math.cos(a), 1), 3.5, I)
    o += p('M196 200h-50M196 200v-72', I, 7) + c(196, 200, 8, B) + c(540, 78, 30, '#F4E7B0') + c(553, 68, 28, I)
    return o + r(350, 150, 224, 100, W, 18) + t(372, 184, 'Neue Anfrage', 18, B, 600) + t(372, 210, 'Habt Ihr am Montag', 17) + t(372, 233, 'noch einen Termin?', 17) + t(574, 276, '21:00', 16, '#93A1B5', 500, 'end')

def ueberleg():
    return r(80, 74, 330, 110, W, 24) + p('M128 180v42l42-42z', W, 1, W) + t(112, 140, '„Ich überleg’s mir.“', 30, I, 600) + ''.join(r(x, y, b, 46, '#ffffff22', 23, 'stroke="#ffffff88" stroke-width="1.5"') + t(x + b / 2, y + 30, s, 18, W, 500, 'middle') for x, y, b, s in ((250, 226, 150, 'Zu teuer?'), (416, 226, 150, 'Zu unklar?'), (250, 288, 190, 'Falscher Moment?'), (456, 288, 110, 'Angst?')))

def kalender():
    o = r(110, 50, 420, 300, W, 18) + r(110, 50, 420, 56, I, 18) + r(110, 88, 420, 18, I, 0) + t(134, 85, 'Donnerstag', 20, W, 600)
    for i, (z, f) in enumerate((('09:00', 1), ('10:00', 0), ('11:00', 1), ('14:00', 1))):
        y = 124 + i * 54
        o += t(134, y + 28, z, 15, '#5B6676') + r(196, y, 310, 42, '#E6F7F3' if f else 'none', 10, '' if f else 'stroke="#E5484D" stroke-width="2" stroke-dasharray="6 6"')
        o += (c(220, y + 21, 10, T) + haken(219, y + 21, W, .7) + t(242, y + 27, 'Bestätigt', 16)) if f else t(216, y + 27, 'Nicht erschienen', 16, '#C23B40', 600)
    return o

def aufgaben():
    o = r(120, 40, 400, 320, W, 18)
    for i, s in enumerate(('Termine erinnern', 'Anfragen bestätigen', 'Bewertungen anfragen', 'Rechnungen nachfassen', 'Kontakte zuordnen', 'Unterlagen senden', 'Aufgabe anlegen')):
        y = 72 + i * 42
        o += c(156, y, 12, B) + haken(155, y, W, .8) + t(184, y + 6, s, 18) + r(440, y - 9, 50, 18, '#EEF2FF', 9) + t(465, y + 5, 'Auto', 12, B, 600, 'middle')
    return o

def adressbuch():
    o = r(96, 56, 220, 288, W, 18) + t(120, 94, 'Kontakte', 20, I, 600)
    for i, f in enumerate((B, T, S, '#8A97A8')):
        o += c(138, 134 + i * 50, 16, f) + linien(166, 124 + i * 50, [100, 64], '#DCE3EC', 8, 14)
    return o + p('M332 200h60', W, 4, 'none', 'stroke-dasharray="2 12"') + r(404, 110, 150, 180, I, 22) + p('M452 198v-20a27 27 0 0 1 54 0v20', M, 8) + r(440, 196, 78, 58, M, 12) + c(479, 222, 7, I) + r(476, 222, 6, 16, I, 3)

def grenze():
    o = ''
    for x, l, f in ((84, 'DE', B), (396, 'AT', T)):
        o += r(x, 84, 160, 220, W, 16) + r(x + 20, 104, 46, 28, f, 8) + t(x + 43, 124, l, 16, W, 600, 'middle') + linien(x + 20, 152, [110, 80, 120])
    o += t(104, 262, 'Netto', 15, '#5B6676') + t(224, 284, '1.000 €', 20, I, 600, 'end') + t(416, 262, 'USt meldet', 15, '#5B6676') + t(416, 284, 'der Kunde', 18, I, 600)
    return o + p('M320 70v250', '#ffffff77', 3, 'none', 'stroke-dasharray="8 10"') + p('M258 194h120m-14-14 14 14-14 14', W, 5)

def tools():
    o = ''
    for i, f in enumerate((B, S, T, M, '#8A97A8', '#B9C6F5', '#1E2E48', '#9DD9CD')):
        x, y = 84 + (i % 2) * 74, 56 + (i // 2) * 74
        o += r(x, y, 58, 58, f, 14) + t(x + 29, y + 36, '€', 22, W if f not in (M, '#B9C6F5', '#9DD9CD') else I, 600, 'middle')
    o += p('M250 200h62m-14-14 14 14-14 14', I, 5)
    return o + r(340, 84, 220, 232, I, 22) + t(364, 124, 'Im Monat', 16, '#93A1B5') + linien(364, 146, [172, 172, 172, 172], '#263852', 10, 26) + r(364, 258, 172, 2, '#3A4D6D', 0) + t(364, 294, 'Summe', 17, W) + t(536, 294, '? €', 24, M, 600, 'end')

def excel():
    o = r(70, 70, 260, 250, W, 12)
    for i in range(6):
        for j in range(4):
            o += r(82 + j * 60, 84 + i * 38, 54, 28, '#E6F7F3' if i == 0 else ('#FCE8E8' if (i, j) in ((2, 2), (4, 1)) else '#F0F3F7'), 4)
    o += p('M350 196h44m-12-12 12 12-12 12', W, 5)
    return o + r(416, 84, 168, 222, W, 18) + c(500, 134, 28, B) + t(500, 142, 'LK', 20, W, 600, 'middle') + t(500, 188, 'Lena Krause', 18, I, 600, 'middle') + linien(440, 210, [120, 120, 80]) 

def vergleich():
    o = ''
    for x, f in ((90, '#1E2E48'), (330, W)):
        o += r(x, 60, 220, 280, f, 18) + r(x + 24, 86, 100, 16, M if f != W else B, 8)
        for i in range(4):
            o += c(x + 36, 142 + i * 46, 11, ('#3A4D6D' if i in (1, 3) else T) if f != W else T) + linien(x + 58, 137 + i * 46, [130 - i * 12], '#3A4D6D' if f != W else '#DCE3EC')
    return o

def domain():
    o = r(60, 56, 520, 190, W, 18) + ''.join(c(86 + i * 18, 82, 5, '#D5DCE6') for i in range(3)) + r(150, 68, 350, 30, '#EEF2F8', 15) + t(172, 89, 'www.deine-firma.de', 17, I, 600)
    o += r(84, 122, 170, 18, I, 9) + r(84, 150, 130, 18, B, 9) + linien(84, 184, [190, 150]) + r(330, 120, 226, 104, '#DCE8FB', 12) + p('M350 206l48-46 36 32 28-22 72 36', S, 5) + c(514, 148, 12, M)
    o += p('M320 246v44', W, 4, 'none', 'stroke-dasharray="2 10"')
    o += r(60, 290, 520, 62, '#0E1A2B', 16) + t(86, 328, 'CNAME', 17, M, 600) + t(176, 328, 'www', 17, W) + t(236, 328, '→', 18, '#9DB0F0') + t(270, 328, 'condooOS', 17, W, 600)
    return o + r(452, 304, 106, 34, '#1F5F56', 17) + haken(476, 322, M, .8) + t(494, 327, 'Aktiv', 15, W, 600)

def teilen():
    def karte(x, bild):
        return r(x, 50, 236, 218, W, 16) + bild + linien(x + 20, 218, [150, 110])
    o = karte(52, r(52, 50, 236, 144, '#D5DCE6', 16) + r(52, 170, 236, 24, '#D5DCE6', 0) + p('M148 100l44 44M192 100l-44 44', '#9AA7B8', 6))
    o += karte(352, r(352, 50, 236, 144, '#DCE8FB', 16) + r(352, 170, 236, 24, '#DCE8FB', 0) + p('M372 172l50-50 38 34 32-26 76 42', S, 6) + c(540, 88, 14, M))
    o += t(304, 158, '→', 30, W, 600)
    o += r(52, 300, 536, 60, '#0E1A2B', 16) + t(76, 337, 'deine-firma.de', 18, W) + r(404, 312, 168, 36, '#2A4DD1', 18)
    return o + t(488, 336, 'Erneut scrapen', 16, W, 600, 'middle')

MOTIVE = {
    'teilen': ('linear-gradient(135deg,#1F6F86,#55B5A6)', teilen),
    'domain': ('linear-gradient(135deg,#2A4DD1,#4BA2E3)', domain),
    'links': ('linear-gradient(135deg,#2A4DD1,#4BA2E3)', links), 'erechnung': ('linear-gradient(135deg,#0E1A2B,#15233A)', erechnung),
    'telefon': ('linear-gradient(135deg,#E9EEFF,#DDF3F7)', telefon), 'angebot': ('linear-gradient(135deg,#EEF3FF,#DCE8FB)', angebot),
    'nacht': ('linear-gradient(160deg,#0E1A2B,#26406E)', nacht), 'ueberleg': ('linear-gradient(135deg,#1F6F86,#55B5A6)', ueberleg),
    'kalender': ('linear-gradient(135deg,#DFF5F0,#E8F0FF)', kalender), 'aufgaben': ('linear-gradient(135deg,#2141B8,#2A4DD1)', aufgaben),
    'adressbuch': ('linear-gradient(135deg,#2F8F7E,#55B5A6)', adressbuch), 'grenze': ('linear-gradient(100deg,#2A4DD1 0%,#2A4DD1 49%,#3F9C8D 51%,#3F9C8D 100%)', grenze),
    'tools': ('linear-gradient(135deg,#EAF2FB,#F6F8FB)', tools), 'excel': ('linear-gradient(135deg,#3B86C8,#4BA2E3)', excel),
    'vergleich': ('linear-gradient(135deg,#0E1A2B,#2A4DD1)', vergleich),
}
def bild(name):
    bg, f = MOTIVE[name]
    return f'<div class="rg-bild" style="background:{bg}"><svg viewBox="0 0 640 400" aria-hidden="true" focusable="false">{f()}</svg></div>'
