# Where the suggested diet limits come from

**Status: proposed starting numbers for adults on maintenance haemodialysis. Not yet reviewed by SKTI.**
The app only suggests them on the clinic approval screen. A doctor, nurse or dietitian can change every number, and nothing reaches a patient until that person writes their name and saves.

| Nutrient | Usual | Changes when | Then | Source |
|---|---|---|---|---|
| Sodium | 2300 mg/day | not lab based | - | [1] 6.5.1: less than 100 mmol (2.3 g) a day on maintenance dialysis. [2]: no more than 2000-2300 mg |
| Potassium | 2730 mg/day | potassium above 6.0 mmol/L | 1950 mg/day | [2]: 1950-2730 mg, or 1 mmol/kg ideal body weight, when pre-dialysis potassium is above 6 mmol/L |
| Phosphorus | 1000 mg/day | phosphorus above 5.5 mg/dL (1.78 mmol/L) | 800 mg/day | [2]: 800-1000 mg. [3] 4.1: 800-1000 mg when above 5.5 mg/dL in stage 5 |
| Protein | 1.2 g/kg/day | dry weight | - | [1] 3.1.2 and 3.1.4: 1.0-1.2 g/kg ideal body weight |
| Fluid | not suggested | - | - | [2]: guidelines vary from 500 to 1000 mL plus daily urine output. The app does not know urine output |

No number is suggested when potassium is below 3.5 mmol/L (common laboratory lower limit) or phosphorus is below 3.5 mg/dL ([3] 3.2: dialysis target 3.5-5.5).

## Choices we made that the clinic must confirm

1. The guidelines give **ranges**. Using the top of the range as "usual" and the bottom when the lab is high is our choice, not a guideline rule.
2. [1] gives **no fixed number** for potassium or phosphorus: it says to adjust to the patient's blood level and needs. The numbers are from the older [2] and [3].
3. In [2] the potassium range is a recommendation for patients above 6 mmol/L (its summary table lists it generally). Two studies in haemodialysis patients found no link between potassium eaten and blood potassium (Ramos 2020; Garagarza 2022), so look for other causes too.
4. Protein is a goal to reach. The app draws it as a limit. The guideline uses ideal body weight; the app uses dry weight.
5. Protein brings about 10-12 mg phosphorus per gram ([3]). The screen warns when the phosphorus limit cannot fit the protein goal.
6. No Philippine numbers were found. The DOST-FNRI "Medical Nutrition Therapy for Kidney Disease" (2020) should be checked by the dietitian.

## Sources

1. KDOQI Clinical Practice Guideline for Nutrition in CKD: 2020 Update. https://doi.org/10.1053/j.ajkd.2020.05.006 (statements read in the National Kidney Foundation public review copy; the final journal text was not accessible)
2. EBPG Guideline on Nutrition, 2007. https://doi.org/10.1093/ndt/gfm020
3. K/DOQI Bone Metabolism and Disease in CKD, 2003, guidelines 3 and 4. https://kidneyfoundation.cachefly.net/professionals/KDOQI/guidelines_bone/guide4.htm

Numbers in code: `REFERENCE_RULES` and `LAB_LOW` in `js/limits.js`.
