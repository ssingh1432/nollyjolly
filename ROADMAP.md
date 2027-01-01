# NollyJolly Roadmap: What To Build, In What Order

**This is the only roadmap for coding.** Status: approved (D-039). Date: 26 December 2026.

## 1. Where we are

Updated 1 January 2027.

- Documentation is closed (D-038).
- **Build steps 1 to 3 are merged. Step 4 is merged as a local test version (D-043). Step 6 is merged without offers (D-044).**
- Step 5, real sign-in, offers and step 7 are waiting (see section 4). Each later step needs the owner's written yes.
- Nothing is deployed.
- Current status: [PROJECT_STATUS.md](PROJECT_STATUS.md), top section only.

## 2. Words that mean different things

| Word | Meaning |
|---|---|
| Phase 1 to 17 | Subjects of the documentation. **Not the coding order** |
| Stage 1 to 6 | Documentation clean-up stages. All finished |
| Build step 1 to 7 | The coding order, below |

## 3. When documents disagree

Use the first one that answers the question:

1. [DECISIONS.md](DECISIONS.md): the latest dated decision wins.
2. The phase specification for the subject (Phases 4 to 17) and its approved additions: [design](docs/database/PHASE_5_14_DESIGN_ADDITIONS.md), [tests and targets](docs/testing/ADDED_TESTS_AND_TARGETS.md), [roles](docs/admin/LAUNCH_ROLES_AND_PERMISSIONS.md).
3. Phase 2 architecture and Phase 3 database, API and workflow designs.
4. Everything else, including dated addenda, audits and inventories, is history.

Known traps in older text:

- Discounts do **not** stack or apply one after another. One offer per order line (DB-017, D-026).
- Card payment is included (D-020). The developer has owner rights (D-023).
- Capital is NPR 1,00,000 (D-034). The developer provides the VPS; Hostinger text is old planning.
- No comparison table and no review "helpful" votes at launch (D-033).
- Marketplace sellers are off and are not built (D-037).

## 4. Build order

| Step | Build | Specifications | Waits for |
|---|---|---|---|
| 1 | Project skeleton, catalogue, search, product pages, sample data | Phase 2, 3, 5; BIZ-007 | Your yes |
| 2 | Owner screens: products, prices, stock, purchasing | Phase 8, 9; roles | Step 1. Owner login is a local test stand-in until step 4 |
| 3 | Cart, checkout, orders, wishlist, comparison, with test payments only | Phase 5, 6 | Step 2 |
| 4 | Real sign-in and accounts | Phase 4 | LTI-002 legal advice; SMS and email providers |
| 5 | Payments, then cash on delivery | Phase 7 | Legal and accounting advice; provider approval; invoice format |
| 6 | Reviews, offers, messages, support, reports | Phase 5, 12, 13, 14 | Step 4. Offers also need margin floors (D-032) |
| 7 | Security test, restore drill, pilot, launch | Phase 10, 11, 15, 16, 17 | All above; open legal gates closed; avoid about 2 September to 15 November 2027 |

Legal and privacy checks and tests are done inside every step, not only at step 7.

## 5. Rules while building

- No live site, paid service or real customer data until approved.
- Secrets never go in the repository.
- Each feature: check its source decision (D-037), build, test with its test cases, then update status.
- Database changes use reviewed migration files.

## 6. To do outside coding, now

Book a Nepal lawyer and accountant; choose SMS, email, payment and courier providers; register the business; set margin floors once supplier costs are known.
