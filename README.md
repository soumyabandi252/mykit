# MyKit
Static, browser-only toolbox. No build step.
Run locally: `python -m http.server 8000` then open http://localhost:8000
Deploy: push to GitHub main, then Settings > Pages > Source: GitHub Actions.
Add a tool: call reg({id,name,cat,desc,render(container){...}}) in tools.js, or textTool(...) for simple text transforms.
