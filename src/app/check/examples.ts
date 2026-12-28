export const EXAMPLES = { "package.json": `{
  "scripts": {
    "build": "webpack --mode production",
    "lint": "eslint . && prettier --check ."
  },
  "dependencies": {
    "date-fns": "^4.1.0",
    "express": "^5.1.0",
    "react": "^19.2.0"
  },
  "devDependencies": {
    "eslint": "^10.17.0",
    "prettier": "^3.8.0",
    "typescript": "^6.0.0",
    "webpack": "^5.105.0"
  }
}`, "requirements.txt": `flask==3.1.2
gunicorn==23.0.0
jinja2==3.1.6
numpy==2.4.0
pandas==2.3.3
requests==2.32.5

# checks
detect-secrets==1.5.0`, "A shell script": `#!/bin/sh
pip install -r requirements.txt
grep -rn "TODO" src > todo.txt
find assets -name "*.png" > pictures.txt
jq . export.json > pretty.json
gitleaks dir .
cargo build
gzip -d logs.gz`};
