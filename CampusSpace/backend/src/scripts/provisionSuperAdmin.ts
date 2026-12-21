/**
 * One-time CLI provisioning script for the initial CampusSpace Super Admin account.
 *
 * Local Emulator usage:
 *   $env:FIREBASE_AUTH_EMULATOR_HOST="127.0.0.1:9099"
 *   $env:FIRESTORE_EMULATOR_HOST="127.0.0.1:8080"
 *   $env:GCLOUD_PROJECT="demo-campusspace"
 *   npm run provision:superadmin
 *
 * SECURITY: Password is generated securely at runtime and printed ONCE to stdout.
 * It is never stored in source files, Git, Firestore, or audit logs.
 */
import { provisionInitialSuperAdmin } from '../modules/auth/superAdmin.service';

async function main() {
  const isEmulator = Boolean(
    process.env.FIREBASE_AUTH_EMULATOR_HOST || process.env.FIRESTORE_EMULATOR_HOST
  );
  console.log(
    `[CampusSpace] Running initial Super Admin provisioning (${
      isEmulator ? 'EMULATOR' : 'PRODUCTION/ADMIN'
    })...`
  );

  const result = await provisionInitialSuperAdmin('CLI One-Time Setup Script');

  console.log('\n============================================================');
  console.log(' INITIAL SUPER ADMIN PROVISIONED SUCCESSFULLY');
  console.log('============================================================');
  console.log(`Full Name           : ${result.fullName}`);
  console.log(`Email               : ${result.email}`);
  console.log(`Login ID            : ${result.loginId}`);
  console.log(`Role                : ${result.role}`);
  console.log(`Account Status      : ${result.accountStatus}`);
  console.log(`Email Verified      : ${result.emailVerified}`);
  console.log(`Department          : ${result.department}`);
  console.log(`Must Change Password: ${result.mustChangePassword}`);
  console.log(`Firebase Auth UID   : ${result.uid}`);
  console.log(`Firestore Path      : ${result.firestorePath}`);
  console.log(`Permissions Granted : ${result.permissions.length}`);
  console.log(`Temporary Password  : ${result.temporaryPassword}`);
  console.log('============================================================');
  console.log('IMPORTANT: Save this temporary password securely. It will');
  console.log('NOT be displayed again. You must change it on first login.');
  console.log('============================================================\n');
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`[CampusSpace] Provisioning aborted: ${message}`);
  process.exit(1);
});
