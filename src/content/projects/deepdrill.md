---
title: DeepDrill
subtitle: Upstream Oil & Gas Drilling Monitoring Platform
context: Final Year Project, APU
date: Aug 2026
order: 1
problem: Detect critical hole-cleaning conditions during drilling, in real time, from field telemetry.
benefits:
  - Predict the failure before it happens
  - Avoid expensive mistakes
  - See why every alert fires
  - Clear advice, not raw numbers
  - Learn from past wells with replay
built:
  - End-to-end industrial AI platform.
  - Event-aware ingestion pipeline and validation schema preventing temporal data leakage across sequential multivariate sensor streams.
  - 7-class XGBoost classifier tuned with precision-recall, confusion-matrix error analysis and feature-level interpretability.
tools:
  - Python
  - Pandas
  - scikit-learn
  - XGBoost
  - SHAP
  - FastAPI
  - React
  - Vite
results:
  - 94.6% functional test pass rate
  - UAT 4.50 / 5.00
page: true
summary: Spots hole-cleaning problems while a well is being drilled, from live sensor data.
facts:
  - { value: "94.6%", label: Tests passed }
  - { value: "4.50 / 5", label: UAT score }
tags: [Python, XGBoost, SHAP, FastAPI, React]
metaRight: 7 classes
planet: { light: "#F2A27A", dark: "#A9472A" }
cover: ../../assets/deepdrill/live-monitoring.png
coverAlt: DeepDrill live monitoring screen with a seven-class hole-cleaning prediction.
---

<!-- TODO: longer write-up for the DeepDrill detail page (3D rig). -->
