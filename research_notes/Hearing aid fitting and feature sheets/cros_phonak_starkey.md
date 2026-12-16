# Phonak CROS and Starkey CROS/BiCROS systems (current to Dec 2026)

Research note on method: every fetch to manufacturer and review hosts was blocked by this session's network (phonak.com, www.phonak.com, home.starkeypro.com, cdn.mediavalet.com [Starkey's document CDN], hearingtracker.com, audiologists.org, hearingnow.co.uk, manuals.plus). The findings below come from web-search result text, which quotes those pages. Each claim cites the page it was quoted from. The **datasheet URLs are real links to download**, but I could not open them to check every figure. Treat retailer figures as approximate.

## 1. What a CROS device does, and CROS versus BiCROS (both brands)

### Takeaway
A CROS transmitter is worn on the unaidable ear. It has a microphone but no sound output, and it sends sound wirelessly to the hearing aid on the better ear. In CROS mode the better ear needs no amplification. In BiCROS mode, the receiving aid also amplifies the better ear's own hearing loss. Both brands use the same transmitter for both modes and choose the mode in the fitting software.

### Cited Findings
- Starkey: "the CROS solution transmits sound wirelessly from a microphone placed on a patient's unaidable ear to a receiver fitted on a patient's better hearing ear". BiCROS is "for patients who need amplification in their better hearing ear". — [Starkey Edge AI Wireless Tech Tiers CROS System PDF](https://cdn.mediavalet.com/usil/starkeyhearingtech/RMVDnn43I0y3ChXcjqoexQ/AUyFI1KH2UezDunGn3gGVg/Original/Starkey%20Edge%20AI%20Wireless%20Tech%20Tiers%20CROS%20System.pdf)
- Phonak CROS I-R is a CROS system for single-sided hearing loss. It sits on the unaidable ear, sends sound wirelessly to the hearing aid on the better ear, and "has no acoustical output". — [Phonak CROS I product information (EN)](https://www.phonak.com/content/dam/celum/phonak/master-assets/en/documents/hearing-instruments/infinio/cros-i/ph-product-information-cros-i-210x280-027-0713-02-en.pdf)
- Phonak positions CROS Infinio "for those with unaidable hearing loss on one side, regardless of the level of hearing in your better ear". In other words it covers both CROS and BiCROS. — [Phonak US CROS Infinio page](https://www.phonak.com/en-us/hearing-devices/hearing-aids/cros-infinio); BiCROS for loss in the better ear is also described by [audiologists.org CROS review](https://audiologists.org/product-reviews/cros-hearing-aids)
- In Phonak Target (older CROS generations), when a CROS is first connected, the hearing care professional chooses a CROS or BiCROS fitting. A BiCROS fit "will also apply the appropriate pre-calculations and features based on the client's hearing loss". — [Phonak Insight: Phonak CROS System](https://www.phonak.com/content/dam/phonak/en/evidence-library/white-paper/technical-paper/Insight_Phonak_CROS_System.pdf) (older generation; the principle carries over)
- Starkey's link uses a 2.4 GHz plus NFMI radio pair with an operating range of about 30 cm. — Quoted in search results from [Starkey Omega AI+ retailer/review pages (ziphearing)](https://www.ziphearing.com/starkey-omega-ai-plus). This is a retailer source.

### Inferences
- In plain English, CROS lets someone hear a person talking on their deaf side without turning their head. BiCROS does the same and also works as a normal hearing aid for the better ear.
- It does not restore hearing in both ears. The brain still gets one input, so the ability to locate sounds is not restored.

### Gaps
- I found no current manufacturer protocol for verifying a CROS or BiCROS fitting with real-ear or transcranial measurements, for either brand. The 2015 Phonak field study on CROS II electroacoustic measurement exists, but it is out of date: [Phonak FSN CROS II](https://www.phonak.com/content/dam/phonak/en/evidence-library/field-studies/fsn_phonak_cros_ii_electroacoustic_measurements_competitive_comparison.pdf).

## 2. Phonak CROS Infinio (CROS I-R): compatibility, features, battery, datasheets

### Takeaway
CROS Infinio (model CROS I-R) is a rechargeable RIC-style transmitter. It pairs **only with the rechargeable Audéo I-R (Audéo Infinio R, now firmware-upgradable to Infinio Ultra)** and works at any performance level (I90/I70/I50/I30). Its features come from the receiving aid's level. **It is not compatible with Audéo Sphere Infinio (I90-Sphere / I70-Sphere), including Sphere Ultra.** There is no Sphere CROS. Battery life is about 16 hours, and the device is rated IP68.

### Cited Findings
- **Compatibility:** "CROS I is only compatible with the Audéo I-R". — [Phonak CROS I-R user guide](https://www.phonak.com/content/dam/celum/phonak/master-assets/en/documents/hearing-instruments/infinio/cros-i/ph-user-guide-cros-i-r-92x125-029-1358-02-en.pdf.coredownload.pdf). Phonak's product information says it is compatible with Audéo I-R hearing aids on the Phonak Infinio platform. — [Phonak CROS I product information (EN)](https://www.phonak.com/content/dam/celum/phonak/master-assets/en/documents/hearing-instruments/infinio/cros-i/ph-product-information-cros-i-210x280-027-0713-02-en.pdf); [Italian version](https://www.phonak.com/content/dam/phonak/it/it/documents/PH_ProductInformation_CROS-I_210x280_IT_027-0713-05.pdf)
- **Sphere not compatible:** search results summarising HearingTracker and retailer pages say "CROS Infinio is not compatible with Infinio Sphere". There is no CROS for Infinio Sphere, but there is a CROS-compatible transmitter for Infinio Ultra. — [HearingTracker Audéo Infinio Ultra](https://www.hearingtracker.com/hearing-aids/phonak-audeo-infinio); [ZipHearing Sphere page](https://www.ziphearing.com/phonak-audeo-sphere-infinio)
- **Infinio Ultra:** Phonak's October 2025 product catalogue lists CROS I-R as "Compatible with Audéo™ Infinio Ultra". — [Phonak AU Product Catalogue Oct 2025](https://phonakmarketing.com.au/wp-content/uploads/2025/10/PHAU_ProductCatalogue_S42025.pdf). Ultra is an in-clinic firmware upgrade for existing Infinio and Infinio Sphere devices. — [HearingNow: Infinio Ultra release](https://www.hearingnow.co.uk/learning/product-release-phonak-infinio-ultra); Ultra product information: [Phonak Audéo I Ultra PI](https://www.phonak.com/content/dam/celum/phonak/master-assets/en/documents/hearing-instruments/infinio/audeo-i/PH_ProductInformation_Audeo-I_Ultra_210x280_EN_027-0712-02.pdf)
- **Conflicting source:** one Phonak New Zealand features page was reported as listing CROS Infinio as "Compatible with Audéo Lumity". This is probably a page error. The user guide says Audéo I-R only. — [Phonak NZ CROS Infinio features](https://www.phonak.com/en-nz/hearing-devices/hearing-aids/cros-infinio/features)
- **Level dependency:** the CROS system works with **any performance level** of the aid on the better ear, and the features available depend on that aid's level. With Premium and Advanced levels (I90/I70), CROS I-R offers the **Speech in Loud Noise program with StereoZoom 2.0**. Clients can use the relevant SmartSpeech Technology features. — [Phonak CROS I product information (EN)](https://www.phonak.com/content/dam/celum/phonak/master-assets/en/documents/hearing-instruments/infinio/cros-i/ph-product-information-cros-i-210x280-027-0713-02-en.pdf); [Italian PI](https://www.phonak.com/content/dam/phonak/it/it/documents/PH_ProductInformation_CROS-I_210x280_IT_027-0713-05.pdf)
- **Streaming and Roger:** when paired with Audéo R Infinio, the user can stream calls, music and TV from any Bluetooth device. CROS Infinio also benefits from **RogerDirect**. — [Phonak US CROS Infinio page](https://www.phonak.com/en-us/hearing-devices/hearing-aids/cros-infinio); [OnlineHearing CROS I-R listing](https://onlinehearing.com/products/phonak-cros-i-r-infinio-ric-hearing-aids-rechargeable-stream-android-iphone)
- **Battery:** up to **16 hours per charge, including streaming**. The Phonak AU brochure breaks this down as **8 h everyday listening + 4 h Bluetooth streaming + 4 h TV streaming**. — [Phonak Infinio brochure (AU)](https://phonakmarketing.com.au/wp-content/uploads/2024/08/PH_Brochure_Infinio_210x297_EN-AU_028-2689-48_LR.pdf). A full charge takes about 3 h. — [HearWell India](https://hearwellindia.com/product/phonak-cros-i-r/) (retailer). One retailer claims "30 hours", which conflicts with Phonak's figure: [buyhearingaid.com](https://buyhearingaid.com/products/phonak-cros-infinio-r). Use 16 h.
- **IP rating:** IP68. — [Phonak CROS I-R user guide](https://www.phonak.com/content/dam/celum/phonak/master-assets/en/documents/hearing-instruments/infinio/cros-i/ph-user-guide-cros-i-r-92x125-029-1358-02-en.pdf.coredownload.pdf)
- **Release:** a retailer says it was announced in **August 2024** alongside the Infinio launch. — [OnlineHearing listing](https://onlinehearing.com/products/phonak-cros-i-r-infinio-ric-hearing-aids-rechargeable-stream-android-iphone) (retailer, not official)
- **Other datasheet and feature links:** [Phonak Infinio Feature Summary (US)](https://www.phonak.com/content/dam/celum/phonak/master-assets/en/documents/hearing-instruments/infinio-us/ph-overview-infinio-feature-summary-8.5x11in-028-2681-03-en-us.pdf); [Phonak US product guide, May 2026](https://www.phonak.com/content/dam/celum/phonak/local-assets/us/documents/veterans/ph-guide-gs-product-may-2026-7x5in-v1.00-028-0962-03-en.pdf)

### Inferences
- The CROS I-R has no technology levels of its own. One CROS I-R serves an I30 or an I90 receiving aid. The "level" of the CROS/BiCROS system is the level of the Audéo I-R.
- A patient who wants Sphere's deep-neural-network noise reduction and also needs CROS cannot have both on Phonak today. The better-ear aid must be the standard Audéo I-R (Infinio/Ultra).
- Plain-English benefits: hear people on the deaf side, a rechargeable unit, waterproof to IP68, the same Bluetooth calls and streaming as the receiving aid, and Roger compatibility for noisy places.

### Gaps
- I could not open the official CROS Infinio datasheet to confirm whether AutoSense OS classifies the sound from the CROS side, the microphone and charger details, or the colours.
- I found no source on whether a CROS I-R paired with an Audéo I-R running the Ultra firmware gains any new CROS-specific features.

## 3. Phonak older CROS generations (context, for existing patients)

### Takeaway
Each Phonak CROS generation pairs only with aids on the same platform: CROS P with Paradise, CROS L with Lumity, CROS I with Infinio. A patient upgrading the better-ear aid must also replace the CROS transmitter.

### Cited Findings
- **CROS L-R (Lumity, 2022 generation, older):** compatible with Audéo L-R, Audéo L-RT, Naída L-PR and Sky L-PR. The disposable-battery Audéo L-312 is not on the list. Maximum charging time is 3 h. — [Phonak CROS L-R user guide (US)](https://www.phonak.com/content/dam/celum/phonak/local-assets/us/user-guides/en/PH_UserGuide_Cros-L-R_92x125_EN-US_029-1203-03.pdf); [CROS L datasheet](https://www.phonak.com/content/dam/celum/phonak/local-assets/us/documents/ph-datasheet-phonak-cros-l-210x297-en.pdf); [CROS L product information](https://www.phonak.com/content/dam/celum/phonak/local-assets/us/documents/ph-product-information-cros-l-210x280-027-0668-02-en-us.pdf)
- A user on a HearingTracker forum reported CROS L-R runtime of about 9–10 h. This is anecdotal, not a Phonak specification. — [HearingTracker forum](https://forum.hearingtracker.com/t/-/83588/44)
- **CROS P (Paradise, 2020 generation, older):** available as CROS P-R and CROS P-13, fitted with Audéo Paradise. — [Phonak intl CROS page](https://intl.phonak.com/en-hk/?p=3987)
- **CROS EON (separate product, a different design):** rated up to 20 h of battery. — [Phonak US CROS EON](https://www.phonak.com/en-us/hearing-devices/hearing-aids/cros-eon)

### Inferences
- Whether a CROS L-R can be reused with an Infinio aid: no, because CROS I is "only compatible with the Audéo I-R".

### Gaps
- I found no official battery-hour rating for CROS L-R or CROS P-R in the accessible results.

## 4. Starkey CROS/BiCROS (Genesis AI, Edge AI, Omega AI, Omega AI+)

### Takeaway
Starkey's CROS System is a family of transmitters that match the receiving RIC style: **CROS RIC RT (rechargeable)** and **CROS RIC 312 (disposable)**. Each pairs with the same-style Starkey aid on the better ear. It is offered in each AI family: Genesis AI (2023), Edge AI (2024), Omega AI (2025) and Omega AI+ (Oct 2026). For Edge AI the CROS is listed at the **24, 20 and 16** levels. The rechargeable RIC RT CROS/BiCROS is rated at **up to 29 hours** per charge. A custom (ITE) CROS transmitter in the current AI families could not be confirmed.

### Cited Findings
- **Genesis AI (2023, now superseded by Omega AI):** Starkey's patient brochure says patients "can now enjoy up to 29 hours of use on one full charge with our Genesis AI RIC RT CROS/BiCROS solution". — [Starkey Genesis AI CROS Patient Brochure](https://cdn.mediavalet.com/usil/starkeyhearingtech/6W3ypm6C_Uur2gVEWnopEQ/fFTOnCaUkEOIKF0kfsQaqQ/Original/25pk%20Genesis%20AI%20CROS%20Patient%20Brochure.pdf). The **51 h** figure (45 h with streaming) is for the standard, non-CROS RIC RT. — [Starkey press release Feb 2023](https://www.starkey.com/press/press-releases/2023/02/starkey-unveils-all-new-completely-redesigned-hearing-technology). Some retailers mix up the two figures, for example [Hearing Expert](http://hearingexpert.co.uk/product/starkey-genesis-ai-cros-ric-rt-2/), which claims 51 h for the CROS.
- Starkey's product page lists the Genesis AI RIC RT as lithium-ion rechargeable, with a telecoil and "CROS system compatible". — [Starkey Pro Genesis AI RIC RT](https://home.starkeypro.com/st-en-iv/product/genesis-ai-ric-rt)
- **Edge AI (2024):** the Starkey CROS System for Edge AI covers RIC RT and RIC 312, at technology tiers **24, 20 and 16** for both. — [Starkey Edge AI Wireless Tech Tiers CROS System PDF](https://cdn.mediavalet.com/usil/starkeyhearingtech/RMVDnn43I0y3ChXcjqoexQ/AUyFI1KH2UezDunGn3gGVg/Original/Starkey%20Edge%20AI%20Wireless%20Tech%20Tiers%20CROS%20System.pdf). HearingTracker agrees that the RIC RT and RIC 312 are the two CROS-compatible Edge AI models. — [HearingTracker Edge AI](https://www.hearingtracker.com/hearing-aids/starkey-edge-ai)
- Starkey's Product Portfolio Reference Guide shows a 24/20/16/12 tier list next to a "CROS COMPATIBLE" label. It is not clear whether level 12 has CROS. — [Starkey Product Portfolio Reference Guide](https://cdn.mediavalet.com/usil/starkeyhearingtech/MPUly_uXDEi2eYI7Qv6LVA/xYbkrH8o0EKJ-0TXyZgsOA/Original/Product%20Portfolio%20Reference%20Guide.pdf)
- **Pairing rule:** the RIC RT CROS works with the RIC RT, and the RIC 312 CROS works with the RIC 312. The RIC RT CROS includes a telecoil. — Search summary of the [Starkey Edge AI CROS PDF](https://cdn.mediavalet.com/usil/starkeyhearingtech/RMVDnn43I0y3ChXcjqoexQ/AUyFI1KH2UezDunGn3gGVg/Original/Starkey%20Edge%20AI%20Wireless%20Tech%20Tiers%20CROS%20System.pdf) and the [Starkey CROS System RIC RT & RIC 312 Technical Data (manuals.plus mirror)](https://manuals.plus/m/8ffbbc92a6fa0eecb05908b9858592a927e7d4c616f7acb9d7cf564dde42c24e)
- **Omega AI (2025) and Omega AI+ (announced Oct 2026):** these support CROS and BiCROS in the RIC RT and RIC 312 styles. The RIC RT CROS/BiCROS is rated up to 29 h per charge. The CROS is available with Bluetooth LE Audio (iOS and Android) and works with 2.4 GHz StarLink accessories. — [HearingTracker Omega AI+](https://www.hearingtracker.com/hearing-aids/starkey-omega-ai-plus); [HearingNow Omega AI CROS/BiCROS transmitter](https://www.hearingnow.co.uk/product-page/starkey-omega-ai-cros-and-bicros-transmitter); [hearingaid.org.uk Omega AI CROS](https://www.hearingaid.org.uk/hearing-aids/starkey/omega-ai/cros). Omega AI+ launch: [Fortune, 1 Oct 2026](https://fortune.com/2026/10/01/billion-dollar-tech-company-starkey-unveils-its-newest-hearing-aid-with-ai-accessible-enough-for-all-generations-to-use/). Omega AI platform background (G4 Neuro processor): [Hearing Review](https://hearingreview.com/hearing-products/hearing-aids/starkey-introduces-omega-ai-with-quad-dnn-architecture-and-new-g4-neuro-processor)
- **RIC 312 CROS battery (disposable 312):** retailers give inconsistent figures: up to six 16-hour days without streaming and five days with streaming; about 5–7 days; or about 7–8 days. — retailer results for [Omega AI CROS](https://www.hearingaid.org.uk/hearing-aids/starkey/omega-ai/cros) and [Liverpool Hearing Centre](https://www.liverpoolhearingcentre.co.uk/starkey-omega-ai-hearing-aid-review/). There is no Starkey figure.
- **Telecoil on the RIC 312 CROS:** sources conflict, and this is unconfirmed.
- **mRIC R:** Starkey's Omega AI Product Portfolio Guide reportedly lists the mRIC R among CROS-compatible models. A clinic blog says the mRIC R drops the telecoil and CROS. — [Starkey Product Portfolio Guide – Omega AI](https://cdn.mediavalet.com/usil/starkeyhearingtech/O_WF_B_-eku3yKEf1N_6DA/1VCeN-qonkeWYuzoCX1Gmw/Original/Starkey%20Product%20Portfolio%20Guide%20-%20Omega%20AI.pdf) versus [Stanford Hearing Aids blog](https://stanfordhearingaids.com/blog/introducing-the-starkey-omega-ai/). This is unresolved. Check the portfolio guide directly.
- **Custom styles:** Omega AI+ custom options are ITC R, ITE R and a custom non-wireless model with Automatic Edge Mode. No source lists a custom CROS transmitter. — [HearingTracker Omega AI+](https://www.hearingtracker.com/hearing-aids/starkey-omega-ai-plus); [Starkey UK compare page](https://www.starkey.co.uk/hearing-aids/compare-hearing-aids)
- **US price signal (older):** Genesis AI and Evolv AI single-sided solutions cost about $1,950 for the CROS technology plus the cost of the opposite-ear aid (June 2024). — [NCOA Starkey review](https://ncoa.org/adviser/hearing-aids/starkey-hearing-aids-review)

### Inferences
- As with Phonak, the Starkey CROS transmitter has no meaningful levels of its own. Features such as Edge Mode, streaming and noise handling come from the receiving aid's technology level. That is why Starkey lists CROS "availability" by receiving-aid tier (24/20/16). This is an inference from the tier sheet's structure and has not been stated outright by Starkey.
- The transmitter must match the receiving aid's generation and style. For example, an Omega AI RIC RT aid pairs with the Omega AI RIC RT CROS.
- Plain-English benefits: hear from the deaf side, a full day plus on one charge (29 h, longer than Phonak's 16 h), a choice of rechargeable or disposable-battery transmitter, phone and TV streaming through the better-ear aid, and a telecoil on the RIC RT.

### Gaps
- I could not confirm a current custom ITE CROS transmitter. Historically Starkey offered custom CROS units, but no 2023–2026 AI-family source confirms one.
- I could not confirm whether Edge Mode/Edge Mode+ processes the signal routed from the CROS side, or whether level 12 is CROS-capable for Genesis AI or Omega AI.
- I could not confirm an official Starkey battery figure for the RIC 312 CROS or the IP rating of the CROS transmitters. Starkey aids are generally marketed as IP68, but I did not find this stated for the CROS units.

## 5. Fitting considerations: candidacy, verification, settings

### Takeaway
Candidates have one unaidable ear: single-sided deafness, or severe-to-profound loss with poor word recognition on one side. CROS is used when the better ear has normal hearing, and BiCROS when the better ear also has aidable loss. Both brands set the mode in the software: Phonak Target or Starkey Pro Fit. Manufacturer-specific verification protocols were not available.

### Cited Findings
- Phonak markets CROS Infinio "regardless of the level of hearing in your better ear", so CROS and BiCROS are chosen in the fitting. — [Phonak US CROS Infinio](https://www.phonak.com/en-us/hearing-devices/hearing-aids/cros-infinio)
- Phonak Target offers a CROS or BiCROS selection when the CROS is connected. BiCROS applies prescriptive pre-calculations for the better ear. — [Phonak Insight: CROS System](https://www.phonak.com/content/dam/phonak/en/evidence-library/white-paper/technical-paper/Insight_Phonak_CROS_System.pdf) (older generation)
- Starkey: CROS for an unaidable ear with a normal better ear, and BiCROS when the better ear needs amplification. — [Starkey Edge AI CROS PDF](https://cdn.mediavalet.com/usil/starkeyhearingtech/RMVDnn43I0y3ChXcjqoexQ/AUyFI1KH2UezDunGn3gGVg/Original/Starkey%20Edge%20AI%20Wireless%20Tech%20Tiers%20CROS%20System.pdf)
- Cochlear implant candidacy for single-sided deafness has widened in some regions, for example Ontario, according to a clinician forum post. It is worth discussing as an alternative to CROS. — [HearingTracker forum](https://forum.hearingtracker.com/t/phonak-sphere-or-bicros/93720) (anecdotal)
- General background on CROS and BiCROS: [Wikipedia: CROS hearing aid](https://en.wikipedia.org/wiki/CROS_hearing_aid)

### Inferences
- Practical points: confirm the poorer ear is truly unaidable (poor word recognition, or loss too great). Use a trial period because satisfaction with CROS varies. Set the CROS-to-better-ear loudness balance, and counsel that the device does not restore localisation. For asymmetric loss where the poorer ear is still aidable, a bilateral fitting is usually tried first.
- Common verification practice is real-ear measurement of the better ear for BiCROS. For the CROS path, the transcranial or "CROS gain" check is done by placing the probe on the better ear with the sound source on the CROS side. This is standard audiology practice and is not sourced from the manufacturers here.

### Gaps
- I found no current Phonak or Starkey fitting guide text for CROS Infinio or the Starkey AI CROS covering verification steps, default CROS gain, or the microphone-mode defaults on the CROS side.
