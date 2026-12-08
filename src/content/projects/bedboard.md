---
title: BedBoard
subtitle: Real-time Hospital Bed Dashboard
context: MOH Hospital
date: Nov 2026
order: 3
hook: Every free bed, seen in 5 seconds.
problem: The emergency department tracked patient numbers in Excel. Every time a patient arrived or left the ED or a ward, someone had to check and update the sheet by hand. Nurses and doctors had no quick way to see which ward had an empty bed, which slowed down admissions and caused counting errors.
builtTitle: My project
role: { title: Full-Stack Developer, org: Ministry of Health Malaysia hospital, dates: Nov 2026 – present }
built:
  - Engineered a real-time bed dashboard tracking 1,110 beds across 44 wards and 8 departments, replacing a manually updated Excel sheet.
  - "Automated bed availability: totals, vacant beds and occupancy % are calculated from live patient movements, with no manual counting."
  - Designed the full emergency department (ED) patient flow, from triage zones (Red / Yellow / Green) through the lodger to the ward, with alerts for stays over 6 hours.
  - Developed bed-matching rules that suggest a suitable ward by discipline, gender and age group.
  - Implemented role-based access for 6 user types (paramedic to admin), with backend permission checks and a full audit log.
  - Delivered a wall-screen display so ED staff can read free beds from 3 m away.
  - Validated the system with 174 automated tests, shipping in Agile increments with a demo to the product owner after each one.
# Results describe what BedBoard does by design: it is not yet adopted by the hospital.
results:
  - "Replaces manual Excel updates: no one has to re-check and edit a spreadsheet every time a patient arrives at or leaves the ED or a ward."
  - "One live view for the whole hospital: total patients and available beds across the ED and every ward, on one screen."
  - "Faster bed assignment: find an empty, suitable bed in seconds instead of searching sheets ward by ward."
  - "Always up to date: a change by one nurse shows on every screen, including the ED TV, within 5 seconds."
  - "No counting errors: the app calculates every figure, so hand-calculation mistakes like 22% recorded instead of 87.5% can't happen."
tools:
  - Python
  - Flask
  - React
  - JWT auth
  - Excel (openpyxl)
  - pytest
  - CSS
summary: Every free bed, seen in 5 seconds. A real-time bed dashboard for a hospital emergency department, with a wall screen for the ED TV.
facts:
  - { value: "1,110", label: Beds tracked }
  - { value: "44", label: Wards }
  - { value: "174", label: Automated tests }
tags: [Python, Flask, React, pytest]
metaRight: 8 departments
planet: { light: "#9DF2C8", dark: "#1C6B55" }
cover: ../../assets/bedboard/1_overview.png
coverAlt: "BedBoard Overview with sample data: 1,110 operational beds, 828 occupied and 334 vacant; Red, Yellow and Green zone and lodger cards with free beds and patients over 6 hours; the longest ED and lodger stays; and a critical wards table."
coverCaption: The Overview as it stands today. Hospital totals, the ED zones and lodger, and the critical wards at a glance. It refreshes every 5 seconds, so the ED wall screen always matches the wards.
resume: false
---

<!-- Screenshots and video use sample data only ("Demo Hospital", TEST patient IDs). -->
