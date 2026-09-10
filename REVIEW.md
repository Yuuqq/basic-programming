# Repository Code Review

This document summarizes the findings from a code review of the basic-programming repository, focusing on architecture, security, reliability, test coverage, performance, and documentation.

## Overview
The repository contains a static website built with HTML, CSS, and Vanilla JavaScript, primarily used for a basic programming course. It is designed to be lightweight, easy to deploy (e.g., GitHub Pages), and requires no build steps.

## Findings

### MEDIUM
**1. Client-Side Only Data Storage for Survey and Misleading Success Message**
*   **Location:** `survey.html`
*   **Impact:** The survey form in `survey.html` relies entirely on `localStorage` to save submitted responses (`localStorage.setItem('survey_responses', ...)`). This means data is only saved in the user's local browser. If a student submits the survey, the instructor will not receive the data. The success message ("你的回答已保存") misleadingly implies to students that the teacher has received their response. Furthermore, `?admin` in the URL is not real authentication, and the survey page is not linked from the main `index.html`.
*   **Suggestion:** Update the success message to clarify that data is only saved locally in the browser cache, or build a true backend to collect the data. Remove or clarify pseudo-authentication if it gives a false sense of security.

**2. Inconsistent Theme Storage Key (Theme Key Split)**
*   **Location:** `snippet-gallery.html`, `prompt-engineering.html`, `python-cheatsheet.html`, `python-essential-libs.html`, `python-automation-libs.html`, `network-protocols.html`, `index.html` (via `main.js`), `knowledge-graph.js`
*   **Impact:** The main page (`index.html`) and knowledge graph use `bp-theme` as the localStorage key, while the subpages (`python-essential-libs.html`, `prompt-engineering.html`, etc.) use `theme`. As a result, when a user switches the theme on the main page, it does not apply to the subpages, leading to an inconsistent user experience across the site.
*   **Suggestion:** Unify the localStorage key for the theme across all files (e.g., standardizing on `bp-theme`).

### LOW
**1. Low-Risk DOM-based XSS via `innerHTML` Assignment**
*   **Location:** `knowledge-graph.js`
*   **Impact:** Functions construct HTML strings using template literals and assign them to `els.detail.innerHTML`. This is currently a LOW risk because user inputs are generally escaped using the `escapeHtml` function (which covers `&`, `<`, `>`, `"`, `'`), positive logic uses string interpolation safely, or the data comes from a trusted hardcoded source. The missing escapes are mostly for hardcoded values (like IDs or colors), and there is no exploitable DOM XSS path.
*   **Suggestion:** Maintain vigilance regarding data sources. If dynamic or user-controllable data sources are ever added without rigorous escaping, this could escalate to a higher risk.

**2. Outdated Documentation and Missing Subresource Integrity (SRI)**
*   **Location:** `README.md`, HTML files, `generate_project_visuals.py`
*   **Impact:** The `README.md` structure is outdated. Externally loaded scripts (echarts, Prism, 51.la) are missing Subresource Integrity (SRI) attributes, which could expose users if those CDNs are compromised. Additionally, `generate_project_visuals.py` depends on an xlsx file that is not in the repository.
*   **Suggestion:** Update the `README.md` to reflect the current repository structure. Add SRI hashes to all external `<script>` and `<link>` tags. Remove or document the dependency on external files for the python scripts.

**3. Deprecated Code Usage**
*   **Location:** `main.js`
*   **Impact:** There is a `console.warn` indicating that `window.toggleWeek()` is deprecated. This is dead code intended for backward compatibility. Leaving deprecated functions in production code increases maintenance overhead and confusion.
*   **Suggestion:** If the function is no longer used anywhere in the HTML, remove the `window.toggleWeek()` function entirely from `main.js` to keep the codebase clean.

**4. Duplicate Theme Toggling Logic**
*   **Location:** Subpages
*   **Impact:** The theme toggling logic (reading `localStorage`, setting `data-theme`, updating icons) is duplicated across almost every HTML file.
*   **Suggestion:** Extract the theme toggling logic into a single, shared JavaScript file and include it across all HTML pages.

## Architecture and Organization
The architecture is intentionally simple and monolithic (HTML/CSS/JS without bundlers), which is excellent for its stated purpose: a zero-dependency, easy-to-deploy static site for a course.
*   **Pros:** Easy for beginners to understand, fast loading, trivial to deploy via GitHub Pages.
*   **Cons:** As the number of subpages grows, the lack of a templating system or component reuse (like headers, footers, navbars) leads to significant code duplication, increasing the maintenance burden.

## Security
No sensitive secrets, API keys, or severe backend vulnerabilities were found, as it is a static site.

## Reliability and Performance
*   Performance is generally good due to the static nature of the site. Fonts are loaded efficiently with `display=swap`.
*   Error handling could be improved in areas dealing with external scripts or storage (e.g., gracefully handling cases where `localStorage` is disabled or full).
