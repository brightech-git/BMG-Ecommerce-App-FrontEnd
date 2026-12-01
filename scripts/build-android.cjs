const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

function prepareBuild(root, profile, dryRun = false, increment = true) {
  const configPath = path.join(root, 'app.json');
  const raw = fs.readFileSync(configPath, 'utf8');
  const config = JSON.parse(raw);
  const eas = JSON.parse(fs.readFileSync(path.join(root, 'eas.json'), 'utf8'));
  if (eas.cli?.appVersionSource !== 'local' || !eas.build?.[profile]) {
    throw new Error('Select an existing build profile with appVersionSource set to local.');
  }
  if (eas.build[profile].autoIncrement) {
    throw new Error('Disable EAS autoIncrement: this command increments app.json before building.');
  }
  const current = config.expo?.android?.versionCode;
  if (!Number.isInteger(current) || current < 1 || current > 2100000000 || (increment && current === 2100000000)) {
    throw new Error('app.json must contain a valid positive android.versionCode below 2100000000.');
  }
  const versionName = config.expo.version;
  if (typeof versionName !== 'string' || !/^\d+\.\d+\.\d+(?:[-+][\w.+-]+)?$/.test(versionName)) {
    throw new Error('Set a valid app.json version, for example 1.1.3.');
  }
  config.expo.android.versionCode = current + (increment ? 1 : 0);
  const gradlePath = path.join(root, 'android', 'app', 'build.gradle');
  const gradle = fs.readFileSync(gradlePath, 'utf8');
  const codePattern = /^([\t ]*)versionCode[\t ]+[^\r\n]+/gm;
  const namePattern = /^([\t ]*)versionName[\t ]+[^\r\n]+/gm;
  if ([...gradle.matchAll(codePattern)].length !== 1 || [...gradle.matchAll(namePattern)].length !== 1) {
    throw new Error('Expected one Android versionCode and versionName declaration to sync from app.json.');
  }
  // EAS reads literal values from native projects; it cannot evaluate Groovy.
  // app.json remains the source, and this generated mirror is refreshed before upload.
  const syncedGradle = gradle
    .replace(codePattern, (_, indent) => `${indent}versionCode ${config.expo.android.versionCode}`)
    .replace(namePattern, (_, indent) => `${indent}versionName "${versionName}"`);
  if (!dryRun) {
    const newline = raw.includes('\r\n') ? '\r\n' : '\n';
    fs.writeFileSync(configPath, `${JSON.stringify(config, null, 2).replace(/\n/g, newline)}${newline}`);
    fs.writeFileSync(gradlePath, syncedGradle);
  }
  return { version: versionName, previousCode: current, versionCode: config.expo.android.versionCode };
}

function main() {
  const root = path.resolve(__dirname, '..');
  const args = process.argv.slice(2);
  const profile = args[0] && !args[0].startsWith('-') ? args.shift() : 'production';
  const dryRun = args.includes('--dry-run');
  const syncOnly = args.includes('--sync-only');
  if (args.some(arg => ['--platform', '-p', '--profile', '-e'].includes(arg) || /^--(?:platform|profile)=/.test(arg))) {
    throw new Error('Choose the profile with build:android, build:android:preview, or build:android:development.');
  }
  const npmCli = process.env.npm_execpath;
  if (!dryRun && !syncOnly && (!npmCli || !fs.existsSync(npmCli))) {
    throw new Error('Run this command through npm: npm run build:android');
  }
  const version = prepareBuild(root, profile, dryRun, !syncOnly);
  console.log(`${dryRun ? '[Dry run] Next' : syncOnly ? 'Synced' : 'Building'} Android ${version.version}, versionCode ${version.previousCode} -> ${version.versionCode} (${profile})`);
  if (dryRun || syncOnly) return;
  // Invoke Node directly so arguments are forwarded without shell interpolation.
  // Keep the increment on failure: a submitted/cancelled build may already use it.
  const result = spawnSync(process.execPath, [
    npmCli, 'exec', '--yes', '--package=eas-cli@latest', '--',
    'eas', 'build', '--platform', 'android', '--profile', profile, ...args,
  ], { cwd: root, stdio: 'inherit', shell: false });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}

module.exports = { prepareBuild };
if (require.main === module) {
  try { main(); }
  catch (error) { console.error(error.message); process.exitCode = 1; }
}
