# LeetCode Company-wise Questions Web UI

This folder contains a static web UI to browse the cloned company-wise LeetCode questions dataset.

## Usage

- Open `web-ui/index.html` directly in your browser, or
- Run a simple static server from the repository root:

```bash
cd /workspaces/leetcode-/leetcode-companywise-interview-questions
python3 -m http.server 8000
```

Then open:

```
http://localhost:8000/web-ui/index.html
```

## Features

- Browse company-specific LeetCode question sets
- Switch between recent ranges: last 30 days, 3 months, 6 months, more than 6 months, and all
- Search questions by title, difficulty, acceptance, and frequency
- Filter by difficulty
- Download the selected CSV file
