import { existsSync } from 'node:fs';

for (const file of ['.env.production.local', '.env.production', '.env.local', '.env']) {
 if (existsSync(file)) process.loadEnvFile(file);
}

const owner = process.env.PUBLIC_OPERATOR_NAME?.trim();
const email = process.env.PUBLIC_CONTACT_EMAIL?.trim();
const effectiveDate = process.env.PUBLIC_POLICY_EFFECTIVE_DATE?.trim();
const problems = [];

if (!owner) problems.push('PUBLIC_OPERATOR_NAME');
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) problems.push('PUBLIC_CONTACT_EMAIL');
if (!effectiveDate || !/^\d{4}-\d{2}-\d{2}$/.test(effectiveDate) || Number.isNaN(Date.parse(effectiveDate)) || new Date(effectiveDate).toISOString().slice(0, 10) !== effectiveDate) {
 problems.push('PUBLIC_POLICY_EFFECTIVE_DATE (YYYY-MM-DD)');
}

if (problems.length) {
 console.error('Set the public policy fields before the production build: '+problems.join(', '));
 process.exitCode = 1;
}
