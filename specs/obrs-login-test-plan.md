# RJSC Online Registration System Login and Account Access Test Plan

## Application Overview

Test the public RJSC login entry point, password recovery, registration, and public navigation, then verify the authenticated dashboard and key application pages. The observed login form has email and password fields; empty submission displays required-field errors. Password recovery shows a generic reset confirmation, including after an empty submission during exploration. Registration branches by nationality: Bangladeshi registration requests NID, date of birth, full name, email, phone, and terms acceptance; foreign registration requests passport details, date of birth, first/last names, email, phone, country, passport scan, and terms acceptance. Both public and authenticated views display bilingual NBR e-TIN service notices. For authenticated automation, load BASE_URL, RJSC_EMAIL, and RJSC_PASSWORD from the local .env file in the local Playwright process; never hardcode or log credential values. Use fresh signed-out browser state for each test. Run submissions only in an authorized test environment with synthetic accounts and synthetic identity data; do not use real identity documents or personal data. Keep authenticated application exploration read-only and do not expose account-specific application rows in logs or reports.

## Test Scenarios

### 1. Login and password recovery

**Seed:** `tests/seed.spec.ts`

#### 1.1. Login rejects a submission with missing credentials

**File:** `tests/auth/login-required-validation.spec.ts`

**Steps:**
  1. Start from a fresh signed-out browser state and open https://obrs.rjsc.innovatorslab.net/login.
    - expect: The Login form is displayed with Email, Password, Forgot password?, and Login controls.
  2. Leave both credential fields empty and select Login.
    - expect: The form remains on the login page.
    - expect: Required-field validation is shown for both Email and Password.

#### 1.2. Login handles invalid credentials safely

**File:** `tests/auth/login-invalid-credentials.spec.ts`

**Steps:**
  1. Start from a fresh signed-out browser state and open the login page in an authorized test environment.
    - expect: The login form is ready for input.
  2. Enter a syntactically valid but unregistered test email and an incorrect synthetic password, then submit.
    - expect: Authentication is denied and the user remains unauthenticated.
    - expect: A clear error is shown without revealing whether an email address is registered.
    - expect: The password is not exposed in plain text and no sensitive credential is placed in the URL.

#### 1.3. A valid test account can sign in

**File:** `tests/auth/login-valid-credentials.spec.ts`

**Steps:**
  1. Start from a fresh signed-out browser state and open the login page in an authorized test environment with an active QA account available.
    - expect: The login form is displayed.
  2. Enter the QA account email and password, then select Login.
    - expect: The account is authenticated and navigates to the expected signed-in landing page.
    - expect: The page does not retain the password in a visible field or URL.

#### 1.4. Password reset validates missing and malformed email values

**File:** `tests/auth/password-reset-validation.spec.ts`

**Steps:**
  1. Start from a fresh signed-out browser state and open /forgot-password.
    - expect: The page displays an Email field and Reset Password button.
  2. Submit the form with the email field empty.
    - expect: The page requires an email and does not indicate that a reset email was sent for an empty value.
  3. Enter a malformed email address and submit.
    - expect: The malformed address is rejected with clear validation and no reset confirmation is shown.

#### 1.5. Password reset request gives a privacy-safe confirmation

**File:** `tests/auth/password-reset-request.spec.ts`

**Steps:**
  1. Start from a fresh signed-out browser state in an authorized test environment and open /forgot-password.
    - expect: The password recovery form is available.
  2. Enter a valid-format email address for a controlled QA account and select Reset Password.
    - expect: A clear confirmation is displayed without exposing whether the address is registered.
    - expect: The user remains on the password recovery flow and can return to Login.
  3. Repeat with a valid-format address that is not registered.
    - expect: The same privacy-safe confirmation is shown as for a registered address.

### 2. Registration

**Seed:** `tests/seed.spec.ts`

#### 2.1. Bangladeshi registration validates identity fields and terms

**File:** `tests/registration/bangladeshi-registration-validation.spec.ts`

**Steps:**
  1. Start from a fresh signed-out browser state and open /signup. Keep Bangladeshi selected.
    - expect: The form shows NID number (10 or 17 digits), date of birth, full name, email, phone number, and the terms agreement.
  2. Attempt to continue without entering data or accepting the terms.
    - expect: Sign up cannot proceed while required information or terms acceptance are missing.
  3. Try NID values of invalid lengths and invalid characters; then try valid 10-digit and 17-digit synthetic test values.
    - expect: Invalid NID values are rejected with clear feedback.
    - expect: Supported NID lengths are accepted for further validation.
  4. Enter malformed email, phone, and date values, then replace them with valid synthetic test values and accept the terms.
    - expect: Malformed values are rejected with field-specific feedback.
    - expect: The form permits submission only when all required fields are valid and terms are accepted.

#### 2.2. Foreign registration displays and validates passport requirements

**File:** `tests/registration/foreign-registration-fields.spec.ts`

**Steps:**
  1. Start from a fresh signed-out browser state and open /signup; select Foreign.
    - expect: The form replaces Bangladeshi NID fields with Passport number, date of birth, First name, Last name, Email, Phone number, Country, passport scan upload, and terms agreement.
  2. Leave required fields empty, keep Country unselected, and do not attach a file or accept terms.
    - expect: Submission is blocked and missing required fields are identified.
  3. Enter valid synthetic passport/contact details, select a country, attach an approved synthetic passport image, and accept terms.
    - expect: The selected country and uploaded file are displayed or otherwise confirmed.
    - expect: The form can proceed only after all required values and terms acceptance are provided.
  4. Switch back to Bangladeshi and then to Foreign again.
    - expect: The correct nationality-specific fields are displayed each time and values do not appear in unrelated fields.

#### 2.3. Registration handles date and required-field boundaries

**File:** `tests/registration/registration-boundary-cases.spec.ts`

**Steps:**
  1. Start from a fresh signed-out browser state and open /signup.
    - expect: The default Bangladeshi registration form is displayed.
  2. Test impossible dates, future birth dates, leap-day boundaries, blank required fields, and whitespace-only text values using synthetic data.
    - expect: Invalid or incomplete values are rejected with clear validation.
    - expect: The form does not proceed based only on whitespace or impossible dates.

### 3. Public page shell and navigation

**Seed:** `tests/seed.spec.ts`

#### 3.1. Login shell exposes working public navigation and bilingual service notice

**File:** `tests/public/login-shell-navigation.spec.ts`

**Steps:**
  1. Start from a fresh browser state and open /login.
    - expect: The RJSC identity, login and sign-up links, public navigation, and footer are visible.
    - expect: The NBR e-TIN availability notice is presented in English and Bangla.
  2. Open each public navigation item: Home, Downloads, Fees, Tutorials, FAQs, About us, and Contacts.
    - expect: Each link navigates to its corresponding public page without an error or broken page.
    - expect: The user can return to Login using the header link or browser navigation.
  3. Use Sign Up/Register, Login, and Forgot password? links from their available pages.
    - expect: Each account-flow link opens the correct route: /signup, /login, and /forgot-password.

### 4. Authenticated login automation and application exploration

**Seed:** `tests/seed.spec.ts`

#### 4.1. Sign in from environment and explore authenticated pages without changing data

**File:** `tests/authenticated/rjsc-login-exploration.spec.ts`

**Steps:**
  1. Begin with a fresh signed-out browser context in the local Playwright project; confirm the local .env file exists and load it using the configured Node.js environment loader.
    - expect: The browser context has no prior authenticated session.
    - expect: The environment file is loaded by the local test runner, not read from browser page JavaScript.
  2. Read BASE_URL, RJSC_EMAIL, and RJSC_PASSWORD from process.env and verify each is present without printing any value.
    - expect: All three required variables are non-empty.
    - expect: No credential value appears in console output, test report, traces, or error messages.
  3. Launch Chromium and navigate to the login route formed from BASE_URL and /login.
    - expect: The RJSC login page loads successfully over HTTPS.
  4. Verify the login page exposes Email, Password, and Login controls.
    - expect: Both credential inputs and the Login button are visible and usable.
  5. Fill the Email field with the value from RJSC_EMAIL.
    - expect: The email field contains the environment-provided email without logging or exposing it elsewhere.
  6. Fill the password field with the value from RJSC_PASSWORD.
    - expect: The password field masks its value and the password is not exposed in page text or the URL.
  7. Submit the Login form and wait for navigation to the authenticated dashboard.
    - expect: Authentication succeeds and the application navigates to /dashboard.
    - expect: No credential value is included in the resulting URL.
  8. Inspect the dashboard navigation and main content without triggering any application action.
    - expect: The authenticated RJSC dashboard is visible with links for name clearance, name change, and registration.
    - expect: The service notice indicates temporary manual e-TIN verification and appears in both English and Bangla.
  9. Open the My activities menu from the dashboard.
    - expect: The menu opens without leaving the dashboard or modifying account data.
  10. Verify My activities exposes Registration applications, Name clearance applications, and Invoices.
    - expect: All three activity destinations are available as navigable links.
  11. Open the Registration applications list and inspect its route and table structure.
    - expect: The registration-application list page loads successfully.
    - expect: Table headers and pagination controls, if present, are inspectable without logging or asserting account-specific row contents.
  12. Open the Name clearance applications list and inspect its route and table structure.
    - expect: The name-clearance list page loads successfully.
    - expect: Table headers and pagination controls, if present, are inspectable without logging or asserting account-specific row contents.
  13. Open the Invoices list and inspect its route and table structure.
    - expect: The invoice list page loads successfully.
    - expect: Table headers and pagination controls, if present, are inspectable without logging or asserting account-specific row contents.
  14. Visit the name-clearance application form, registration entity-type form, and name-change form in read-only mode; inspect visible required fields and controls only.
    - expect: Name clearance exposes entity type and English entity name fields with a Search action.
    - expect: Registration exposes entity type and liability type fields with Save & Next.
    - expect: Name change exposes a registration-number field and Continue action.
    - expect: Do not submit, save, search, or continue any application form.
  15. Close the browser context and summarize the run using status and page routes only.
    - expect: The browser context is closed without creating or changing an application record.
    - expect: The result summary contains no credential values or account-specific record data.
