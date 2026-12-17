<img src="store/rozcestnik-android/icon.png" width="72" alt="">

# Rozcestník pro Android

[English](README.md) · **Česky** · [Profil Jirkas-prog](https://github.com/Jirkas-prog/Jirkas-prog/blob/main/README.cs.md)

Vyhledávej a spouštěj aplikace v pohyblivých plástvích, abecedním seznamu nebo mřížce dlaždic. Rozcestník funguje vedle stávající domovské obrazovky. Pohled přepneš přímo v aplikaci nebo ho otevřeš widgetem z plochy.

**[Stáhnout APK 0.3.6](https://github.com/Jirkas-prog/rozcestnik-android/releases/download/v0.3.6/Rozcestnik-0.3.6.apk)** · [Vydání a kontrolní součet](https://github.com/Jirkas-prog/rozcestnik-android/releases/tag/v0.3.6)

![Plástve, Abeceda a Dlaždice s ukázkovými aplikacemi](store/rozcestnik-android/preview.jpg)

*Snímek interaktivní ukázky se smyšlenými aplikacemi.*

## Instalace a aktualizace

**Před aktualizací z 0.3.4 nebo starší verze** si případně poznamenej obsah složek v Rozcestníku. Při prvním spuštění po aktualizaci se jejich názvy a přiřazení odstraní. Složky na ploše a v seznamu aplikací telefonu zůstanou beze změny. Zachovají se i oblíbené, jejich pořadí a ostatní nastavení.

1. Na telefonu nebo tabletu s Androidem 8.0 (API 26) či novějším a aktuální komponentou Android System WebView otevři vydání [v0.3.6](https://github.com/Jirkas-prog/rozcestnik-android/releases/tag/v0.3.6). Stáhni `Rozcestnik-0.3.6.apk` a `SHA256SUMS.txt`. Jeden balíček funguje na různých architekturách procesoru.
2. Porovnej SHA-256 balíčku s hodnotou v souboru kontrolních součtů. V PowerShellu ji získáš příkazem `Get-FileHash .\Rozcestnik-0.3.6.apk -Algorithm SHA256`. Pokud se hodnoty liší, stažený soubor nepoužívej.
3. Otevři APK a potvrď instalaci. Pokud tě k tomu Android vyzve, povol instalaci z daného prohlížeče nebo správce souborů. Po instalaci můžeš povolení opět vypnout.
4. Pro aktualizaci otevři novější APK a vyber **Aktualizovat**. Verze 0.3.6 má stejný identifikátor i podpisový certifikát jako 0.3.5 a vyšší číslo sestavení 9. Pokud Android aktualizaci odmítne, ověř původ a podpis balíčku. Odinstalací nebo vymazáním dat přijdeš o místní nastavení i oblíbené.

## Ovládání

- **Oblíbené** — Podrž ikonu a zvol **Přidat do oblíbených** nebo **Odebrat z oblíbených**. Pokud máš víc řádků, v Abecedě a Dlaždicích je rozbalíš tlačítkem **Všechny**. Pořadí změníš podržením a tažením. V původním řazení Pláství jsou oblíbené uprostřed.
- **Plástve** — V režimu **Podle barev** najdeš podobné ikony u sebe. **Barevný kruh** je rozloží podle odstínu kolem středu. Při prvním otevření Pláství rozpozná Rozcestník barvy ikon přímo v zařízení. Po dalším spuštění použije uložené barvy pro stejné obrázky. Obě řazení sdílejí výsledky a stačí dopočítat nové, změněné nebo chybějící údaje. Tažením se volně posouváš a dvěma prsty měníš přiblížení. Klepnutím na ikonu aplikaci otevřeš. Klepni do mezery nebo znovu na záložku **Plástve** a uvidíš vycentrovaný přehled. Od verze 0.3.3 zajišťuje plynulejší posun a přiblížení WebGL 2. Když není k dispozici, aplikace automaticky přepne na Canvas 2D.
- **Abeceda a Dlaždice** — Klepnutím na písmeno vpravo přejdeš k první odpovídající aplikaci. Tažením po liště se plynule posouváš i mezi písmeny.
- **Aktualizace seznamu** — Při návratu aplikace do popředí a při změnách balíčků Rozcestník zkontroluje seznam aplikací. Po změně ikony obnoví i barevné řazení. Probíhající gesto můžeš v klidu dokončit.
- **Vzhled** — Vyber si češtinu nebo angličtinu, čtyři předvolby nebo **Vlastní**. Pro každý pohled zvlášť můžeš nastavit černou, bílou nebo vlastní barvu pozadí. V nabídce **Rychlost animací** nastavíš rozbalení oblíbených a odsouvání okolních ikon samostatně. Výchozí rychlost obou je 0,5×. Systémové omezení pohybu má přednost.
- **Widgety** — Na plochu přidej zkratku jednoho pohledu 1 × 1 nebo tři tlačítka vedle sebe 2 × 1. Přidání potvrď na ploše. Pokud přímé přidání není dostupné, použij systémovou nabídku widgetů. Konečnou velikost a polohu řídí domovská obrazovka.

## Vyzkoušení v prohlížeči

Stáhni a rozbal archiv zdrojů nebo si naklonuj repozitář. Při zachování struktury projektu otevři v aktuálním prohlížeči místní soubor [demo/index.html](demo/index.html). Ukázka používá skutečné rozhraní aplikace s 52 smyšlenými názvy a původními kreslenými ikonami. Spouštění aplikací i widgety simuluje. Ukázkový seznam se do APK nepřibaluje.

## Soukromí a omezení

Rozcestník načítá spustitelné položky dostupné aktuálnímu profilu Androidu. Skryté aplikace, jiné profily nebo aplikace bez spouštěcí ikony mohou chybět. Složky domovské obrazovky zůstávají beze změny. Identifikátory aplikací, oblíbené a nastavení zůstávají v soukromém úložišti aplikace. Pro barevné řazení se tam samostatně ukládají jen otisky obrázků a číselné hodnoty barev. APK nevyžaduje žádná oprávnění Androidu a ve WebView blokuje přístup k síti. Prohlížeč si může předvolby ukázky uložit místně.

Podepsané APK jsme porovnali se zdroji. V Chromiu se simulovaným propojením s Androidem jsme otestovali čisté profily a přechod z 0.3.5, obnovení barev ikon po restartu, vyhledávání, oblíbené, všechny tři pohledy a žádosti o přidání widgetů. Instalaci a umístění widgetů na skutečném zařízení jsme u verze 0.3.6 neověřili.

## Sestavení ze zdrojů

Ve Windows potřebuješ PowerShell 5.1 nebo novější, Android SDK Platform 34, Build Tools 34.0.0, JDK 8 a Javu 17. Do proměnných `ANDROID_SDK_ROOT`, `JAVA8_HOME` a `JAVA17_HOME` nastav cesty k příslušným instalacím. V kořeni repozitáře spusť

```powershell
.\build.ps1 -Sdk $env:ANDROID_SDK_ROOT -Jdk8Bin "$env:JAVA8_HOME\bin" -Java17 "$env:JAVA17_HOME\bin\java.exe"
```

Nepodepsané APK najdeš v `out/`. Pro vlastní podepsané sestavení doplň parametry `-Keystore`, `-KeyAlias` a `-StorePassFile` s vlastními údaji. Parametr `-KeyPassFile` použij jen pro odlišné heslo klíče. Podpisové soubory uchovávej mimo repozitář. Balíčkem podepsaným jiným klíčem nelze aktualizovat oficiální vydání.

## Podmínky

Zdrojový kód, grafiku a ilustrace ukázky si zde můžeš prohlédnout. Repozitář neuděluje samostatnou licenci k dalšímu užití nebo šíření.
