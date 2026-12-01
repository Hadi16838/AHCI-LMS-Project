# StudyFlow LMS — AHCI research project
**Improving Assignment Navigation Through a Task-Focused Student Dashboard**  
Cognitive & Behavioral HCI · BCS-5D  
Hadi Kashif (24K-0715) · Sarim (24K-0861) · Aakif Abrar (24K-0889)

## Submission deliverables
| Rubric item | Marks | File / evidence |
|---|---:|---|
| Project proposal | 8 | 01_Proposal/Project_Proposal.pdf (approved proposal + scope addendum) |
| Literature review | 5 | 02_Literature_Review/Literature_Review.pdf |
| Problem identification and research gap | 5 | 03_Research_Gap/Problem_and_Research_Gap.pdf |
| Prototype | 10 | 04_Prototype/Prototype_Screenshots.pdf (20 visual-evidence pages); live editable Figma, source backup and runnable model |
| User study / evaluation | 7 | 05_User_Study/User_Study_and_Evaluation.pdf; actual reported aggregate feedback; twenty reproducible technical checks; questionnaire and study recorder |
| Final IEEE research report | 5 | 06_IEEE_Report/StudyFlow_IEEE_Report.pdf (12 pages; integrated proposal, literature, gap, prototype visual evidence, workflow comparison, pilot results, charts and technical tests) |
| Separate source list | — | 02_Literature_Review/Research_Papers_Links.pdf |

## Open the prototype
- Live editable Figma: https://www.figma.com/design/W5lgbXkflQKnnqeuqAuLQZ
- Runnable Figma Code layer: https://www.figma.com/design/W5lgbXkflQKnnqeuqAuLQZ?node-id=7-3377&autoplay-code-preview=7-3377
- Offline working model: double-click 05_User_Study/StudyFlow_Study.html in a desktop browser. It is fully self-contained, uses illustrative coursework and needs no backend. Select Version A or B; use Research start or Reset demo to restart.
- Source: 04_Prototype/Working_Model/ (keep index.html, app.js and styles.css together).
- 04_Prototype/Figma_Design_Backup/ contains opening shortcuts, 23 source-rendered desktop states plus panel SVGs, the structured design states and original builder source. The live file is fully editable and contains native components/states/links. The SVG backup is not a native .fig export. The Figma editor could not be opened here because WebGL was unavailable, and the account's Starter plan blocked further native screenshot exports. To obtain a native .fig, open the live design in Figma and choose File > Save local copy.
- Six actual Figma screenshots and fourteen properly labeled static design-source renders illustrate all major features in the separate prototype visual evidence PDF. The IEEE report includes the workflow diagram, native dashboard, A/B layouts, pending work, task details, study planner, calendar, submission stages and recovery/reminder states.

## Evaluation evidence
Original target: 20 students. Actual supplied evidence: 6-student aggregate pilot. Five preferred Version B (83.3%). Reported B cognitive-load ratings (1–10): two rated 1, three rated 2, one rated 3; mean 1.83. Planner usefulness mean was reported as 9.5/10. Calendar ease was reported as approximately 75%, with exact denominator unavailable. No fabricated individual answers or matched A times were created.

Twenty source-level technical tests passed. Designated detail route: A = 3 selections; B = 1 selection. The full-week schedule places 12 estimated work hours in 22 available hours. Limited-case warning: 9 work hours vs 5 available hours. These are deterministic software results, not student performance statistics. See the 05_User_Study/Implementation_Evaluation_Results.csv and JSON and Evaluate_Implementation.cjs (Node.js; no external packages required). The pilot and technical evidence are integrated into the IEEE report.

The report explicitly distinguishes measured or reported evidence, technical checks, illustrative academic data, and hypotheses. The planned recruitment target and unavailable participant-level comparisons are limitations, not gaps filled with guessed data. The optional larger-study recorder, blank templates and analysis utility are supplied for reproducibility.

## Suggested group evaluation division
| Member | Main responsibility | Marks covered |
|---|---|---:|
| Hadi Kashif | Proposal and literature review (five papers) | 13 |
| Sarim | Problem/gap and prototype: A/B workflows, feature demonstration | 15 |
| Aakif Abrar | Evaluation method, pilot results, technical results and IEEE report | 12 |

All three should know the research question, the matched data, the actual pilot sample size, the distinction between hypothesis and evidence, and how to demonstrate the prototype. No presentation slides are required under the supplied teacher clarification.

## Demonstration sequence
1. Open Version A, select CN, open Assessments, then open the socket assignment.
2. Reset to the neutral start and open Version B. Show the seven-day list (23–29 Nov). Explain the overdue and submitted distinctions and the December project.
3. Open All Pending Work; apply CN + Quiz; show empty result and reset filters. Open the CN assignment and its ZIP requirements, then simulate file selection, review and confirmation.
4. Open the planner; review full-week availability and preview. Accept the 12-hour plan, inspect the calendar, move a session and show a conflict recovery. Demonstrate the daily reminder setting.
5. Explain actual six-student pilot findings versus the twenty reproducible technical checks.

IEEE source and graphics are included for reference; the compiled PDF is the report.
