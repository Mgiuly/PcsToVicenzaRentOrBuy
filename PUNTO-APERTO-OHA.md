# Punto aperto bloccante — l'OHA spetta anche a chi compra

**CHIUSO il 27 dicembre 2026:** blocco accolto da Muse, premessa corretta nella SPEC-CLI.md versione 2, motore riscritto nella S2-bis. Il testo resta come traccia della decisione.

27 dicembre 2026. Blocca la S3: cambia il motore, un testo fisso e l'idea centrale dello strumento.

## Che cosa dice la specifica

- § 1: l'OHA «non copre in alcun modo l'acquisto» e chi compra «rinuncia all'OHA per intero».
- § 6, testo fisso: «OHA pays rent, not a purchase. […] It cannot be used for a mortgage or a purchase».

## Che cosa dicono le fonti ufficiali

1. **DTMO**, la stessa fonte dei tetti: «I purchased a home. Am I eligible for OHA? **Yes.** The pay system will calculate your "equivalent rent" amount as the purchase price divided by 120.»
   https://www.travel.dod.mil/Support/ALL-FAQs/Article/2906550/overseas-housing-allowance/
2. **DoD FMR, Vol. 7A, cap. 26, § 6.2.5.1**: «Divide the actual purchase price […] by 120 to derive the monthly calculated "rent" for a private-sector dwelling owned by a Service member.» Il § 6.3.1 riconosce al proprietario anche la utility allowance.
   https://comptroller.war.gov/Portals/45/Documents/fmr/current/07a/07a_26.pdf
3. **Civili, DSSR § 136**: ricevono la LQA, non l'OHA. Anche la LQA copre la casa di proprietà: fino al 10% annuo del prezzo, per non più di 10 anni. Il selettore per grado e i tetti OHA non valgono per loro, mentre il § 1 li include tra gli utenti.
   https://aoprals.state.gov/content/documents/DSSRMaster20240716-Interim.docx

## Effetto sui casi di prova

OHA mensile di chi compra = min(P / 120, C). «Costo netto» = BuyTotal − OHA × T. Un valore negativo significa che l'indennità supera i costi del modello.

| Caso | P / 120 | OHA mensile | OHA sul tour | Affitto | Acquisto, specifica attuale | Acquisto al netto dell'OHA |
|---|---|---|---|---|---|---|
| A | 2.083,33 | 1.600 | 57.600 | 0 | 34.500 | −23.100 |
| B | 2.500,00 | 2.000 | 96.000 | 14.400 | 43.200 | −52.800 |
| C | 1.666,67 | 1.600 | 57.600 | 36.000 | 27.600 | −30.000 |
| D | 1.500,00 | 1.500 | 36.000 | 2.400 | 23.760 | −12.240 |

Nei casi A, B e D l'esito si rovescia. È un calcolo di prova, non è nel motore.

**Non basta sottrarre l'OHA e pubblicare «buying is cheaper».** Il modello non conta gli interessi di un mutuo, il rendimento perso sul capitale, il rischio di rivendere a meno o con ritardo, né un tour accorciato. Con l'OHA nel conto queste voci diventano decisive.

## Che cosa non ho verificato

- Non ho trovato una pagina di USAG Italy che confermi o escluda l'OHA per chi compra a Vicenza. Military OneSource dice che a Vicenza si può comprare, ma che l'Housing Office assiste solo gli affitti: https://installations.militaryonesource.mil/military-installation/usag-italy/housing/housing
- USAG Italy dichiara una politica di assegnazione obbligatoria degli alloggi governativi: chi compra senza autorizzazione a vivere fuori potrebbe non avere l'OHA. Da chiedere all'Housing Office e al Finance Office.
  https://home.army.mil/italy/about/Garrison/directorate-public-works-1/housing/accompanied-service-members-family-home

## Che cosa serve da Muse e Marco

1. **Motore:** includere l'OHA di chi compra, min(P / 120, C) × T. È la mia raccomandazione. In alternativa, fermare il progetto.
2. **Costo del denaro:** se l'OHA entra, dichiarare almeno un input o uno scenario per interessi e capitale immobilizzato.
3. **Testi:** riscrivere il § 1 e l'avviso «OHA pays rent, not a purchase».
4. **Civili:** escluderli in modo esplicito, con rinvio al CPAC per la LQA, oppure prevedere un percorso a parte.
5. **Casi A–F e sensibilità:** ricalcolare i valori attesi.

## Altre correzioni minori alla specifica

- § 5, casi B e D: il mese di pareggio diventa 241 e 2.161 con la regola floor + 1.
- § 3, deposito «di norma un mese di canone»: Military OneSource e il briefing USAG Italy del 27 agosto 2024 indicano da uno a tre mesi.
- § 6, limiti: «paying buying and selling costs twice» è impreciso, perché ciascun costo si paga una volta. Proposta: «paying both buying and selling costs over a short period».
