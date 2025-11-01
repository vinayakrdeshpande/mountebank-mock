const fs = require('fs');
const path = require('path');

// Function to recursively read project configurations
function loadProjectConfigs(projectsDir) {
    console.log(`Scanning directory: ${projectsDir}`);
    const configs = {
        port: 2525,
        protocol: "http",
        imposters: [
            {
                port: 4000,
                protocol: "http",
                name: "Dynamic API Service",
                stubs: []
            }
        ]
    };

    // Read all directories in the projects folder
    console.log('Scanning for project directories...');
    const validProjects = ['alice', 'key-export', 'mail', 'oneapi', 'pki', 'sso', 'userinfo'];
    const projects = fs.readdirSync(projectsDir, { withFileTypes: true })
        .filter(dirent => dirent.isDirectory())
        .filter(dirent => validProjects.includes(dirent.name))
        .map(dirent => dirent.name);
    console.log(`Found valid projects: ${projects.join(', ')}`);

    // Load each project's configs
    projects.forEach(project => {
        console.log(`\nProcessing project: ${project}`);
        const projectPath = path.join(projectsDir, project);
        let configFiles = [];

        // First check for main config files
        const mainCandidates = ['endpoints.json', 'config.json'];
        for (const name of mainCandidates) {
            const p = path.join(projectPath, name);
            if (fs.existsSync(p)) {
                console.log(`Found main config: ${p}`);
                configFiles.push(p);
                break; // If we find a main config, use it
            }
        }

        // Then check for endpoint-specific JSON files
        if (configFiles.length === 0) {
            console.log('No main config found, checking for endpoint-specific files...');
            const files = fs.readdirSync(projectPath)
                .filter(file => file.endsWith('.json') && !mainCandidates.includes(file));
            configFiles = files.map(file => path.join(projectPath, file));
            if (configFiles.length > 0) {
                console.log(`Found endpoint files: ${configFiles.map(f => path.basename(f)).join(', ')}`);
            }
        }

        if (configFiles.length === 0) {
            // nothing to load for this project
            return;
        }

        try {
            console.log(`\nProcessing config files for ${project}:`);
            // Merge multiple config files (endpoint-specific or main config)
            const mergedConfig = { imposters: [] };

            configFiles.forEach(configFile => {
                console.log(`Reading file: ${configFile}`);
                const config = JSON.parse(fs.readFileSync(configFile, 'utf8'));

                // simple endpoints file (array or single stub)
                if (!config.imposters) {
                    const stubs = Array.isArray(config) ? config : [config];
                    // ensure an imposter exists to collect these stubs
                    let imp = mergedConfig.imposters.find(i => i.port === 4000);
                    if (!imp) {
                        imp = { port: 4000, protocol: 'http', stubs: [] };
                        mergedConfig.imposters.push(imp);
                    }
                    stubs.forEach(stub => {
                        prefixStubPaths(stub, project);
                        imp.stubs.push(stub);
                    });
                } else {
                    // full mountebank-like config; merge imposters
                    config.imposters.forEach(imposter => {
                        const existing = mergedConfig.imposters.find(i => i.port === imposter.port);
                        if (existing) {
                            (imposter.stubs || []).forEach(s => {
                                prefixStubPaths(s, project);
                                existing.stubs.push(s);
                            });
                        } else {
                            // copy and prefix
                            const copy = Object.assign({}, imposter);
                            copy.stubs = (copy.stubs || []).map(s => {
                                prefixStubPaths(s, project);
                                return s;
                            });
                            mergedConfig.imposters.push(copy);
                        }
                    });
                }
            });

            // Attach merged stubs to the main configs.imposters[0] (single service)
            mergedConfig.imposters.forEach(imp => {
                (imp.stubs || []).forEach(stub => configs.imposters[0].stubs.push(stub));
            });

            console.log(`Loaded configuration for project: ${project} (from ${configFiles.map(f => path.basename(f)).join(', ')})`);
        } catch (error) {
            console.error(`Error loading config for ${project}:`, error.message);
        }
    });

    // Helper: prefix any predicate.matches.path entries with the project prefix
    function prefixStubPaths(stub, projectName) {
        const validProjects = ['alice', 'key-export', 'mail', 'oneapi', 'pki', 'sso', 'userinfo'];
        if (!validProjects.includes(projectName)) {
            console.log(`Skipping invalid project: ${projectName}`);
            return;
        }
        if (!stub.predicates || !Array.isArray(stub.predicates)) return;
        
        stub.predicates.forEach(predicate => {
            if (predicate.matches && predicate.matches.path) {
                // ensure path begins with /
                let p = predicate.matches.path;
                if (!p.startsWith('/')) p = '/' + p;
                // Only prefix if it's not already prefixed and doesn't contain navipin
                if (!p.includes(projectName) && !p.toLowerCase().includes('navipin')) {
                    predicate.matches.path = `/${projectName}/v1${p}`;
                }
            }
            // also handle equals.path for configs that use equals
            if (predicate.equals && predicate.equals.path) {
                let p2 = predicate.equals.path;
                if (!p2.startsWith('/')) p2 = '/' + p2;
                // Only prefix if it's not already prefixed and doesn't contain navipin
                if (!p2.includes(projectName) && !p2.toLowerCase().includes('navipin')) {
                    predicate.equals.path = `/${projectName}/v1${p2}`;
                }
            }
        });
    }

    return configs;
}

// Watch for changes in projects directory
function watchProjects(projectsDir, outputPath) {
    console.log('Watching for project changes...');
    
    // Initial configuration generation
    generateConfig();

    // Watch for directory changes
    fs.watch(projectsDir, { recursive: true }, (eventType, filename) => {
        if (filename) {
            console.log(`Detected ${eventType} in ${filename}`);
            generateConfig();
        }
    });

    function generateConfig() {
        // First, ensure we're not using any cached data
        if (fs.existsSync(outputPath)) {
            fs.unlinkSync(outputPath);
        }
        const config = loadProjectConfigs(projectsDir);
        
        // Double-check no navipin entries made it in
        const configStr = JSON.stringify(config);
        if (configStr.includes('navipin')) {
            console.error('Warning: Found navipin references in config, cleaning...');
            const cleaned = JSON.parse(configStr.replace(/navipin/g, 'removed'));
            fs.writeFileSync(outputPath, JSON.stringify(cleaned, null, 2));
        } else {
            fs.writeFileSync(outputPath, JSON.stringify(config, null, 2));
        }
        console.log('Updated configuration file');
    }
}

const projectsDir = path.join(__dirname, 'projects');
const outputPath = path.join(__dirname, 'config.json');
const unifiedDir = path.join(__dirname, 'unified');

// Clean up any existing unified directory and config
if (fs.existsSync(unifiedDir)) {
    fs.rmSync(unifiedDir, { recursive: true, force: true });
}
if (fs.existsSync(outputPath)) {
    fs.unlinkSync(outputPath);
}

// Create projects directory if it doesn't exist
if (!fs.existsSync(projectsDir)) {
    fs.mkdirSync(projectsDir);
}

// Start watching for changes
watchProjects(projectsDir, outputPath);