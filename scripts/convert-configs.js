const fs = require('fs');
const path = require('path');

const projectsDir = path.join(__dirname, '..', 'projects');
const args = process.argv.slice(2);
const force = args.includes('--force');

function readJSON(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function writeJSON(file, obj) {
  fs.writeFileSync(file, JSON.stringify(obj, null, 2), 'utf8');
}

if (!fs.existsSync(projectsDir)) {
  console.error('No projects directory found at', projectsDir);
  process.exit(1);
}

const projects = fs.readdirSync(projectsDir, { withFileTypes: true })
  .filter(d => d.isDirectory())
  .map(d => d.name);

projects.forEach(project => {
  const projectPath = path.join(projectsDir, project);
  const configJson = path.join(projectPath, 'config.json');
  const outJson = path.join(projectPath, 'endpoints.generated.json');

  if (!fs.existsSync(configJson)) {
    console.log(`Skipping ${project} — no config.json found.`);
    return;
  }

  if (fs.existsSync(outJson) && !force) {
    console.log(`Skipping ${project} — ${path.basename(outJson)} already exists (use --force to overwrite).`);
    return;
  }

  try {
    const cfg = readJSON(configJson);
    const stubs = [];

    // If the config is already simple (has stubs)
    if (Array.isArray(cfg.stubs)) {
      cfg.stubs.forEach(s => stubs.push(s));
    }

    // If config contains imposters, collect their stubs
    if (Array.isArray(cfg.imposters)) {
      cfg.imposters.forEach(imposter => {
        if (Array.isArray(imposter.stubs)) {
          imposter.stubs.forEach(s => stubs.push(s));
        }
      });
    }

    if (stubs.length === 0) {
      console.warn(`Project ${project} produced no stubs — skipping write.`);
      return;
    }

    const out = { stubs };
    writeJSON(outJson, out);
    console.log(`Wrote ${path.relative(process.cwd(), outJson)} (stubs: ${stubs.length})`);
  } catch (err) {
    console.error(`Failed to convert ${project}:`, err.message);
  }
});

console.log('Conversion complete.');
