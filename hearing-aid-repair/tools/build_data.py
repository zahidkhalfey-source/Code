"""Generate models.json (every typed model name) from the family list below,
then inline it into index.html so the page works fully offline.

Run:  python3 hearing-aid-repair/tools/build_data.py
"""
import json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent

# Each family: manufacturer, line (successor chain), platform, launch year,
# name template ({t}=tech level, {s}=style/variant), tech levels, styles,
# confidence, notes. A family is treated as discontinued when the next family
# in the same line launches, unless "disc" is given.
P4 = ["90", "70", "50", "30"]
F = []
def fam(m, line, plat, year, tpl, tiers, styles, conf="high", note="", disc=None, repair=True, kind="aid", official=None):
    F.append(dict(m=m, line=line, plat=plat, year=year, tpl=tpl, tiers=tiers,
                  styles=styles, conf=conf, note=note, disc=disc, repair=repair, kind=kind, official=official))

# ---------------- Phonak ----------------
fam("Phonak","ph-ric","Core",2009,"Exélia Art {t}{s}",["M","P","SP"],[""],"medium","Pre-2010 but common in field.")
fam("Phonak","ph-bte","Core",2009,"Versata Art {t}{s}",["M","P","SP"],[""],"medium")
fam("Phonak","ph-ric","Spice",2010,"Audéo S {t}{s}",["IX","V","III"],[""," Smart"],"medium")
for n in ["Ambra","Solana","Cassia","Certena"]:
    fam("Phonak","ph-bte","Spice",2010,n+" {s}",[""],["micro","M","M H2O","P","SP","RIC"],"medium" if n!="Certena" else "low")
    fam("Phonak","ph-custom","Spice",2010,n+" {s}",[""],["CIC","ITC","ITE"],"medium")
fam("Phonak","ph-power","Spice",2010,"Naída S {t} {s}",["IX","V","III"],["SP","UP"],"medium")
fam("Phonak","ph-ric","Quest",2013,"Audéo Q{t}-{s}",P4,["10","312","312T","13"])
fam("Phonak","ph-bte","Quest",2013,"Bolero Q{t}-{s}",P4,["M","P","SP"])
fam("Phonak","ph-power","Quest",2013,"Naída Q{t}-{s}",P4,["SP","UP","RIC"])
fam("Phonak","ph-custom","Quest",2013,"Virto Q{t}-{s}",P4,["10 NW O","10","312","312 NW","13","Nano"])
fam("Phonak","ph-sky","Quest",2013,"Sky Q{t}-{s}",["90","70","50"],["M","SP","UP","RIC"])
fam("Phonak","ph-baseo","Quest",2014,"Baseo Q{t}-{s}",["15","10","5"],["M","P","SP"],"medium",disc=2016)
fam("Phonak","ph-ric","Venture",2015,"Audéo V{t}-{s}",P4,["10","312","312T","13"])
fam("Phonak","ph-bte","Venture",2015,"Bolero V{t}-{s}",P4,["M","P","SP"])
fam("Phonak","ph-power","Venture",2015,"Naída V{t}-{s}",P4,["SP","UP","RIC"])
fam("Phonak","ph-custom","Venture",2015,"Virto V{t}-{s}",P4,["10 NW O","10","312","312 NW","13"])
fam("Phonak","ph-sky","Venture",2015,"Sky V{t}-{s}",["90","70","50"],["M","SP","UP","RIC"])
fam("Phonak","ph-ric","Belong",2016,"Audéo B{t}-{s}",P4,["10","312","312T","13","R","Direct"],"high","B-Direct added 2017.")
fam("Phonak","ph-bte","Belong",2016,"Bolero B{t}-{s}",P4,["M","P","SP","PR"])
fam("Phonak","ph-power","Belong",2016,"Naída B{t}-{s}",P4,["SP","UP","RIC","R RIC"])
fam("Phonak","ph-custom","Belong",2016,"Virto B{t}-{s}",P4,["10 NW O","10","312","312 NW","13","Titanium"],"high","B-Titanium added 2017.")
fam("Phonak","ph-sky","Belong",2016,"Sky B{t}-{s}",["90","70","50"],["M","SP","UP","RIC","PR"])
fam("Phonak","ph-ric","Marvel",2018,"Audéo M{t}-{s}",P4,["R","RT","312","312T","13T"])
fam("Phonak","ph-bte","Marvel",2019,"Bolero M{t}-{s}",P4,["M","P","SP","PR"],"high","No Bolero successor after Marvel; end of sale approx. 2022.",disc=2022)
fam("Phonak","ph-power","Marvel",2019,"Naída M{t}-{s}",P4,["SP","UP","R"],"medium")
fam("Phonak","ph-custom","Marvel",2020,"Virto M{t}-{s}",P4,["10 NW O","312","312 NW","13","Titanium"],"medium")
fam("Phonak","ph-sky","Marvel",2019,"Sky M{t}-{s}",["90","70","50"],["M","PR","SP","UP","RIC"])
fam("Phonak","ph-ric","Paradise",2020,"Audéo P{t}-{s}",P4,["R","RT","312","13T"])
fam("Phonak","ph-life","Paradise",2021,"Audéo Life P{t}-{s}",["90","70","50"],["R"])
fam("Phonak","ph-power","Paradise",2021,"Naída P{t}-{s}",P4,["R RIC","PR","SP","UP"])
fam("Phonak","ph-custom","Paradise",2021,"Virto P{t}-{s}",P4,["10 NW O","312","312 NW","13","Titanium","Black"])
fam("Phonak","ph-ric","Lumity",2022,"Audéo L{t}-{s}",P4,["R","RT","312"])
fam("Phonak","ph-life","Lumity",2022,"Audéo Life L{t}-{s}",["90","70","50"],["R"],"medium")
fam("Phonak","ph-slim","Lumity",2023,"Slim L{t}{s}",P4,[""],"medium")
fam("Phonak","ph-power","Lumity",2023,"Naída L{t}-{s}",P4,["PR","UP","SP"],"high","Aug 2023. No Naída Infinio announced.")
fam("Phonak","ph-sky","Lumity",2022,"Sky L{t}-{s}",["90","70","50"],["M","PR","RT","SP","UP"],"medium")
fam("Phonak","ph-cros","Lumity",2022,"CROS L{s}",[""],["-R","-RT","-312"],"medium")
fam("Phonak","ph-ric","Infinio",2024,"Audéo I{t}-{s}",P4,["R","RT"],"high")
fam("Phonak","ph-sphere","Infinio",2024,"Audéo Sphere I{t}{s}",["90","70"],[""],"high")
fam("Phonak","ph-ric-ultra","Infinio",2025,"Audéo Infinio Ultra I{t}-{s}",P4,["R"],"high","Oct 2025; firmware upgrade from Infinio.")
fam("Phonak","ph-sphere-ultra","Infinio",2025,"Audéo Infinio Ultra Sphere I{t}{s}",["90","70"],[""],"high")
fam("Phonak","ph-custom","Infinio",2025,"Virto R Infinio I{t}{s}",P4,[""],"high","Aug 2025, first rechargeable custom.")
fam("Phonak","ph-custom2","Infinio",2026,"Virto Infinio I{t}-{s}",P4,["Titanium","10 NW O"],"low","Single source (AudiologyOnline, Jun 2026); included on request, verify.")
fam("Phonak","ph-ric","EON",2026,"Audéo EON R {t}{s}",P4,[""],"medium","Launched 24 Aug 2026; tech levels unverified.")
fam("Phonak","ph-sphere","EON",2026,"Audéo EON Sphere {t}{s}",["90","70"],[""],"medium")
fam("Phonak","ph-cros-eon","EON",2026,"CROS EON R{s}",[""],[""],"high")
fam("Phonak","ph-lyric","Lyric",2010,"Lyric{t}{s}",[""," 2"," 3"," 4"],[""],"medium",
    "Extended-wear, subscription device: replaced rather than repaired.",repair=False)

# ---------------- Starkey ----------------
SK_OLD_STY = ["RIC","BTE","ITE","ITC","CIC","IIC"]
SK_STY = ["RIC R","RIC 312","mRIC R","BTE R","BTE 13","ITE","ITC","CIC","IIC"]
fam("Starkey","sk-main","S Series",2009,"S Series iQ {t} {s}",["11","9","7","5"],SK_OLD_STY,"medium")
fam("Starkey","sk-main","Wi Series",2010,"Wi Series {t} {s}",["110","90","70"],SK_OLD_STY,"medium","Customs added 2012.")
fam("Starkey","sk-main","X Series",2011,"X Series X{t} {s}",["110","90","70","50","30"],SK_OLD_STY,"high")
fam("Starkey","sk-xino","X Series",2011,"Xino {t}{s}",["110","90","70","50","30"],[""," Tinnitus"],"high","Xino Tinnitus Jan 2013.",disc=2013)
fam("Starkey","sk-amp","AMP",2011,"AMP{t}{s}",[""],[""],"medium",disc=2014)
fam("Starkey","sk-main","3 Series",2013,"3 Series i{t} {s}",["110","90","70"],SK_OLD_STY,"high")
fam("Starkey","sk-halo","Halo",2014,"Halo i{t} {s}",["110","90","70"],["RIC 312","RIC 13"],"high")
fam("Starkey","sk-main","Z Series",2014,"Z Series i{t} {s}",["110","90","70"],SK_OLD_STY,"high","Incl. SoundLens IIC.")
fam("Starkey","sk-halo","Halo 2",2016,"Halo 2 {t} {s}",["2400","2000","1600"],["RIC 312","RIC 13","BTE 13"],"high",disc=2018)
fam("Starkey","sk-main","Muse",2016,"Muse i{t} {s}",["2400","2000","1600","1200","1000"],SK_OLD_STY,"high")
fam("Starkey","sk-synergy","Muse",2016,"SoundLens Synergy i{t} {s}",["2400","2000","1600"],["IIC"],"high",disc=2018)
fam("Starkey","sk-main","Muse iQ",2018,"Muse iQ {t} {s}",["2400","2000","1600","1200","1000"],SK_OLD_STY,"high")
fam("Starkey","sk-livioai","Livio AI",2018,"Livio AI {t} {s}",["2400","2000","1600","1200","1000"],SK_STY,"high")
fam("Starkey","sk-main","Livio",2019,"Livio {t} {s}",["2400","2000","1600","1200","1000"],SK_STY,"high",disc=2021)
fam("Starkey","sk-livioai","Livio Edge AI",2020,"Livio Edge AI {t} {s}",["2400"],SK_STY,"high")
fam("Starkey","sk-livioai","Evolv AI",2021,"Evolv AI {t} {s}",["2400","2000","1600","1200","1000"],SK_STY,"high")
fam("Starkey","sk-livioai","Genesis AI",2023,"Genesis AI {t} {s}",["24","20","16","12"],SK_STY,"high")
fam("Starkey","sk-edge","Edge AI",2024,"Edge AI {t} {s}",["24","20","16"],SK_STY,"high")
fam("Starkey","sk-livioai","Omega AI",2025,"Omega AI {t} {s}",["24","20","16","12"],SK_STY,"high","Oct 2025.")
fam("Starkey","sk-livioai","Omega AI+",2026,"Omega AI+ {t} {s}",["24","20","16","12"],SK_STY,"high","1 Oct 2026.")

# ---------------- Widex ----------------
W4 = ["440","330","220"]
fam("Widex","wx-main","Passion",2008,"Passion {t} {s}",W4,["P-9","P-m"],"medium")
fam("Widex","wx-main","Mind",2009,"Mind {t} {s}",W4,["m-9","m-m","m-19","CIC","ITE"],"medium")
fam("Widex","wx-main","Clear",2010,"Clear {t} {s}",W4,["C-FS","C-PA","C-XP","C-9","C-m","Fusion","CIC","ITC","ITE"],"high","UK launch Oct 2010.")
fam("Widex","wx-super","Super",2012,"Super {t}{s}",W4,[""],"high",disc=2015)
fam("Widex","wx-daily","Daily",2012,"Daily {s}",[""],["BTE","RIC","ITE"],"low",disc=2015)
fam("Widex","wx-main","Dream",2013,"Dream {t} {s}",W4+["110"],["D-FS","D-PA","D-XP","D-m","Fusion","CIC","ITC","ITE"],"high")
fam("Widex","wx-main","Unique",2015,"Unique {t} {s}",W4+["110","50"],["U-FS","U-PA","U-XP","U-m","Fusion","Passion","CIC","ITC","ITE"],"high")
fam("Widex","wx-main","Beyond",2017,"Beyond {t} {s}",W4,["B-FS","Fusion","Z"],"high")
fam("Widex","wx-main","Evoke",2018,"Evoke {t} {s}",W4+["110","50"],["E-FS","E-FA","E-PA","E-XP","Fusion 2","Passion","BTE","CIC","ITC","ITE"],"high")
fam("Widex","wx-main","Moment",2020,"Moment {t} {s}",W4+["110"],["mRIC R D","RIC 312 D","BTE R D","BTE 13 D","CIC","ITC","ITE"],"high")
fam("Widex","wx-sheer","Moment Sheer",2022,"Moment Sheer {t} {s}",W4+["110"],["sRIC R D","sBTE R D"],"high")
fam("Widex","wx-smartric","SmartRIC",2023,"SmartRIC {t}{s}",W4+["110"],[""],"high")
fam("Widex","wx-main","Allure",2025,"Allure {t} {s}",W4+["110"],["RIC RD","BTE R","ITE R"],"high","RIC Mar 2025; BTE + rechargeable ITE Oct 2025.")
fam("Widex","wx-allureai","Allure AI",2026,"Allure AI {t} {s}",W4+["110"],["RIC"],"high","May 2026.")

# ---------------- Unitron ----------------
U5 = ["9","7","5","3","1"]
fam("Unitron","un-prem","Era",2009,"Passport {s}",[""],["Moxi","BTE","Custom"],"high","Jun 2009.")
fam("Unitron","un-mid","Era",2009,"Latitude {t} {s}",["16","12","8","4"],["Moxi","BTE","Custom"],"high","Oct 2009.",disc=2011)
fam("Unitron","un-ind","Era",2010,"Indigo {s}",[""],["BTE","Custom"],"low",disc=2011)
fam("Unitron","un-shine","Era",2010,"Shine {s}",[""],["BTE","Custom"],"low")
fam("Unitron","un-prem","Quantum",2011,"Quantum {t} {s}",["Pro","20","16","12","8"],["Moxi","S","HP","Custom"],"high","Jun 2011.")
fam("Unitron","un-prem","Quantum 2",2013,"Quantum2 {t} {s}",["Pro","20","16","12","8"],["Moxi Kiss","Moxi","S","HP","Custom"],"medium")
fam("Unitron","un-prem","North",2015,"{s} {t}",["Pro","20","16","12"],["Moxi Fit","Moxi Now","Moxi Dura","Stride M","Stride P","Stride HP","Insera","Max"],"high")
fam("Unitron","un-prem","Tempus",2018,"{s} {t}",["Pro","7","5","3","1"],["Moxi All","Moxi Fit","Stride P","Stride HP","Insera"],"medium")
fam("Unitron","un-prem","Discover",2019,"{s} {t}",U5,["Moxi Jump R","Moxi Fit","Stride P","Stride P R","Insera"],"high")
fam("Unitron","un-shine","Discover",2020,"Shine Rev+ {s}",[""],["RIC","BTE","Custom"],"high","Mar 2020; end of sale approx. 2024 (Ativo).",disc=2024)
fam("Unitron","un-prem","Blu",2020,"{s} {t}",U5,["Moxi Blu","Moxi Blu R","Stride P Dura","Insera"],"high")
fam("Unitron","un-prem","Vivante",2023,"{s} {t}",U5,["Moxi V-R","Moxi V-RT","Moxi V-RS","Moxi V-312","Stride V-R","Stride V-M","Stride V-SP","Stride V-UP","Insera"],"high","Stride V-M/V-SP/V-UP added 2024.")
fam("Unitron","un-ativo","Ativo",2024,"Ativo {s}",[""],["RIC","BTE"],"high","Oct 2024; not sold in US.")
fam("Unitron","un-prem","Smile",2025,"{s} {t}",U5,["Moxi S-R"],"high","May 2025.")

# ---- Starkey UK official repair list (email from Starkey UK technical support, Dec 2026) ----
SK_SRC = "Starkey UK repair list (Dec 2026)"
SK_JUN = {"end":"2026-06-30", "src":SK_SRC+": no longer supported from 30 June 2026."}
SK_OLDER = {"end":"2026-06-30", "src":"Older than models Starkey stopped repairing on 30 June 2026."}
fam("Starkey","sk-axio","Axio",None,"Axio{t}{s}",[""],[""],"high",disc=2016,official=SK_JUN)
fam("Starkey","sk-magnum","Magnum Ear",None,"Magnum Ear ITE{t}{s}",[""],[""],"high",disc=2016,official=SK_JUN)
fam("Starkey","sk-soundgear","SoundGear",None,"SoundGear {s}",[""],["Platinum","Sport","Pro Tect"],"high",disc=2016,official=SK_JUN)
fam("Starkey","sk-easyfit","Easy Fit",None,"Easy Fit Stock CIC{t}{s}",[""],[""],"high",disc=2016,
    official={"end":"2026-10-30","src":SK_SRC+": no longer supported from 30 October 2026."})
for f in F:
    if f["m"] != "Starkey" or f["official"]: continue
    p = f["plat"]
    if p in ("X Series","3 Series","Z Series","Halo","Halo 2"): f["official"] = SK_JUN
    elif p in ("S Series","Wi Series","AMP"): f["official"] = SK_OLDER
    elif p in ("Muse","Muse iQ","Evolv AI"):
        f["official"] = {"status":"supported","src":SK_SRC+": supported. Starkey says Muse and Evolv will become obsolete in the coming years."}
    elif p in ("Genesis AI","Edge AI","Omega AI","Omega AI+"):
        f["official"] = {"status":"supported","src":SK_SRC+": supported."}
    elif p in ("Livio AI","Livio","Livio Edge AI"):
        f["official"] = {"status":"unlisted","src":"Not named in Starkey's Dec 2026 repair list (neither supported nor obsolete). Check with Starkey."}

# ---------------- AudioNova (Sonova own brand, Unitron-based) ----------------
# Families and tech levels from the Boots fitting software (Dec 2026). Launch
# years are inferred from the matching Unitron platform; S = Smile (latest).
AN_NOTE = "Year inferred from sister Unitron platform; confirm."
fam("AudioNova","an-main","North",2015,"NovaS. Elite {t}{s}",["Pro","80","70","60","50"],[""],"low",AN_NOTE)
fam("AudioNova","an-power","North",2015,"NovaS. Power {t}{s}",["Pro","80","70","60","50"],[""],"low",AN_NOTE+" Tech levels same as Elite (confirmed by Boots).",disc=2018)
fam("AudioNova","an-main","Tempus",2019,"AudioNova T{t}{s}",["90","70","50","30"],["", " Custom 13", " Custom 312", " Custom 10 NW"],"medium","Part of Boots' original AudioNova range (2019); Tempus-based.")
fam("AudioNova","an-basic","Basic+",2019,"AN Basic+{t}{s}",[""],[""],"low",AN_NOTE+" Entry level; replaced by AudioNova A (approx.).",disc=2024)
fam("AudioNova","an-main","Discover",2019,"AudioNova D{t}{s}",["90","70","50","30"],["", " Custom 13", " Custom 312", " Custom 10 NW"],"medium","Part of Boots' original AudioNova range (2019); Discover-based (Unitron Discover Apr 2019).")
fam("AudioNova","an-main","Discover Next",2020,"AudioNova DX{t}{s}",["90","70","50","30"],["", " Custom 13", " Custom 312", " Custom 10 NW"],"medium","Original Boots AudioNova range; assumed Discover Next (Unitron, Mar 2020). Confirm.")
fam("AudioNova","an-main","Blu",2021,"AudioNova B{t}{s}",["9","7","5","3","1"],["", " Custom 13", " Custom 312", " Custom 10 NW"],"medium","Blu-based (Unitron Blu Apr 2021).")
fam("AudioNova","an-main","Vivante",2023,"AudioNova V{t}{s}",["9","7","5","3","1"],["", " Custom 13", " Custom 312", " Custom 10 NW"],"medium",AN_NOTE)
fam("AudioNova","an-ativo","Ativo",2024,"AudioNova A{t}{s}",[""],[""],"medium",AN_NOTE+" Entry range (Ativo).")
fam("AudioNova","an-main","Smile",2025,"AudioNova S{t}{s}",["9","7","5","3","1"],["", " Custom 13", " Custom 312", " Custom 10 NW"],"high","Latest AudioNova platform (Smile).")

# ---------------- Accessories ----------------
# Digital wireless accessories Boots can send to the manufacturer for repair.
def acc(m, names, note=""):
    for n in names:
        fam(m, "acc-"+n, "Accessory", None, n, [""], [""], "high", note, kind="acc")
acc("Phonak", ["Phonak TV Connector","Phonak PartnerMic","Roger On","Roger On iN","Roger Select","Roger Select iN",
               "Roger Pen","Roger Pen iN","Roger Clip-On Mic","Roger Table Mic II","Roger NeckLoop","Roger Focus II",
               "Roger Touchscreen Mic","Roger EasyPen","Roger MyLink","Roger X receiver","Roger 21 receiver",
               "Phonak RemoteControl","Phonak TVLink II","Phonak ComPilot II","Phonak ComPilot Air II","Phonak RemoteMic"],
    "Phonak digital wireless accessory.")
fam("Starkey","acc-starlink","Accessory",None,"StarLink Remote Control 1.0",[""],[""],"high","Starkey accessory.",kind="acc",
    official={"end":"2026-10-30","src":"Starkey UK repair list (Dec 2026): no longer supported from 30 October 2026."})
acc("Starkey", ["Starkey TV Streamer","Starkey Remote Microphone+","Starkey Table Microphone","Starkey Mini Remote Microphone",
                "Starkey Remote","SurfLink Media 2","SurfLink Mobile 2","SurfLink Remote Microphone 2"],
    "Starkey digital wireless accessory.")

# ---------------- Build ----------------
import re
# Custom (in-the-ear, shell-based) products: these can need a reshell.
CUSTOM_RE = re.compile(r"Virto|\b(CIC|ITC|ITE|IIC|Custom|Insera|Nano)\b")
BANDS = ["premium","advanced","standard","essential"]
def successor_year(f):
    later = [g["year"] for g in F if g["line"] == f["line"] and g["m"] == f["m"] and g["year"] > f["year"]]
    return min(later) if later else None

# Warranty rule (Boots UK, 4 years): a fitting date may only be entered for the
# manufacturer's latest and previous generation, or for a family that is still
# on sale (newest in its product line and not discontinued). Update each launch.
CURRENT_GENS = {"Phonak":["EON","Infinio"], "Starkey":["Omega AI+","Omega AI"],
                "Widex":["Allure AI","Allure"], "Unitron":["Smile","Vivante"],
                "AudioNova":["Smile","Vivante"]}

models, families = [], []
for i, f in enumerate(F):
    disc = None if f["kind"] == "acc" else (f["disc"] or successor_year(f))
    fam_name = f["tpl"].replace("{t}", "").replace("{s}", "").replace("  ", " ").strip(" -") or "Unitron " + f["plat"] if f["tpl"].startswith("{s}") else f["tpl"].replace("{t}", "").replace("{s}", "").replace("  ", " ").strip(" -")
    date_ok = f["repair"] and (f["plat"] in CURRENT_GENS.get(f["m"], []) or disc is None)
    if f["kind"] == "acc": date_ok = True
    families.append(dict(id=i, m=f["m"], plat=f["plat"], year=f["year"], disc=disc, dateOk=date_ok, kind=f["kind"],
                         conf=f["conf"], note=f["note"], repair=f["repair"], name=fam_name, official=f["official"]))
    for ti, t in enumerate(f["tiers"]):
        for s in f["styles"]:
            name = " ".join(f["tpl"].replace("{t}", t).replace("{s}", s).split()).strip(" -")
            band = BANDS[min(ti, 3)] if len(f["tiers"]) > 1 else "standard"
            custom = 1 if CUSTOM_RE.search(name) else 0
            models.append([name, i, band, custom])

# de-duplicate identical names (keep first)
seen, uniq = set(), []
for m in models:
    if m[0] not in seen:
        seen.add(m[0]); uniq.append(m)

data = dict(generated="2026-12-09", families=families, models=uniq)
(ROOT / "data" / "models.json").write_text(json.dumps(data, ensure_ascii=False, indent=0))
tpl = (ROOT / "src" / "template.html").read_text()
(ROOT / "index.html").write_text(tpl.replace("/*__DATA__*/null", json.dumps(data, ensure_ascii=False)))
print(f"{len(families)} families, {len(uniq)} model names")
