import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env file
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

console.log("Verifying Firebase Admin Configuration...");

const requiredVars = [
    'FIREBASE_PRIVATE_KEY',
    'FIREBASE_CLIENT_EMAIL',
    'NEXT_PUBLIC_FIREBASE_PROJECT_ID',
    'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET'
];

let hasError = false;

requiredVars.forEach(varName => {
    const value = process.env[varName];
    if (!value) {
        console.error(`❌ Missing environment variable: ${varName}`);
        hasError = true;
    } else {
        // Obfuscate sensitive values for output
        const displayValue = varName === 'FIREBASE_PRIVATE_KEY'
            ? (value.substring(0, 20) + '...')
            : value;
        console.log(`✅ ${varName} is set: ${displayValue}`);
    }
});

if (hasError) {
    console.error("\nPlease set the missing environment variables in your .env file.");
    process.exit(1);
} else {
    console.log("\nAll required environment variables are verified ✅");
}
