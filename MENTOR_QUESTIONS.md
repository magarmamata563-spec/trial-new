
# Mentor Interview Questions - OTP Authentication Project

## 📋 Table of Contents
1. [Authentication & Authorization](#authentication--authorization)
2. [JWT Tokens](#jwt-tokens)
3. [Cookies vs LocalStorage vs SessionStorage](#cookies-vs-localstorage-vs-sessionstorage)
4. [OTP System](#otp-system)
5. [Password Security](#password-security)
6. [Database & Models](#database--models)
7. [API Design & Routes](#api-design--routes)
8. [Error Handling](#error-handling)
9. [Security Best Practices](#security-best-practices)
10. [Frontend-Backend Communication](#frontend-backend-communication)
11. [Code Architecture](#code-architecture)
12. [Advanced Questions](#advanced-questions)

---

## 🔐 Authentication & Authorization

### Basic Questions

**Q1: Explain the difference between authentication and authorization in your project.**
- **Expected Answer:** 
  - Authentication = verifying who the user is (login, OTP verification)
  - Authorization = checking what the user can do (isAdmin middleware, role-based access)
  - Example: Login authenticates the user, isAdmin middleware authorizes admin-only routes

**Q2: How does your login flow work for regular users vs admin users?**
- **Expected Answer:**
  - Regular users: `/auth/login` - checks email/password, returns token
  - Admin users: `/auth/admin/login` - checks email/password AND verifies role === "ADMIN"
  - Both use bcrypt to compare passwords, but admin login has additional role check

**Q3: What happens when a normal user tries to access admin login endpoint?**
- **Expected Answer:**
  - Backend checks `user.role !== "ADMIN"` and returns 403 status with "Access denied. Admin privileges required."
  - This prevents regular users from accessing admin routes even if they know admin credentials


**Q4: Explain the signup flow with OTP verification.**
- **Expected Answer:**
  1. User submits signup form → creates user with `isVerified: false`
  2. OTP sent to email via `sendOtpForEmail()`
  3. User enters OTP → `verifyOtp` with context "SIGNUP"
  4. OTP verified → sets `isVerified: true` and returns JWT token
  5. User can now login

---

## 🎫 JWT Tokens

### Basic Questions

**Q5: What is a JWT token and why do you use it?**
- **Expected Answer:**
  - JWT = JSON Web Token, a stateless authentication mechanism
  - Contains user info (userId, email, role) signed with secret key
  - Allows server to verify user identity without storing session data
  - Used because it's scalable and works across multiple servers

  pass token while signup

**Q6: What information is stored in your JWT token?**
- **Expected Answer:**
  ```javascript
  {
    userId: user._id,
    email: user.email,
    role: user.role  // For authorization checks
  }
  ```
  - Signed with `JWT_SECRET` and expires in 7 days

**Q7: How do you verify a JWT token in your middleware?**
- **Expected Answer:**
  - `isLoggedIn` middleware extracts token from cookies/headers
  - Uses `jwt.verify(token, JWT_SECRET)` to decode and verify
  - If valid, attaches user info to `req.user` for use in controllers

token works as a id card and middleware as a security guard

  token is extract fron cookies, backend verify token and useer login

**Q8: What happens if a JWT token expires?**
- **Expected Answer:**
  - Token expires after 7 days
  - `jwt.verify()` throws error → middleware returns 401 "Invalid or expired token"
  - User must login again to get new token

**Q9: Why do you include the role in the JWT token?**
- **Expected Answer:**
  - Allows quick authorization checks without database query
  - `isAdmin` middleware can check `decoded.role === "ADMIN"` from token
  - More efficient than querying database every time

### Advanced Questions

**Q10: What are the security risks of storing sensitive data in JWT tokens?**
- **Expected Answer:**
  - JWT tokens are base64 encoded, not encrypted (can be decoded)
  - Should never store passwords, credit cards, or sensitive PII
  - Only store non-sensitive identifiers (userId, email, role)
  - If token is stolen, attacker can use it until expiration

**Q11: How would you implement token refresh in your system?**
- **Expected Answer:**
  - Create refresh token (longer expiry, stored in database)
  - Access token (short expiry, 15-30 min)
  - When access token expires, use refresh token to get new access token
  - Refresh token can be revoked if compromised

---

## 🍪 Cookies vs LocalStorage vs SessionStorage

### Basic Questions

**Q12: Explain the difference between localStorage, sessionStorage, and cookies in your project.**
- **Expected Answer:**
  - **localStorage**: Persists after browser closes, used when "Remember me" is checked
  - **sessionStorage**: Cleared when tab closes, used when "Remember me" is unchecked
  - **Cookies**: Used in `isLoggedIn` middleware (`req.cookies.authToken`), can be httpOnly for security

**Q13: Why do you use localStorage/sessionStorage instead of cookies for storing tokens?**
- **Expected Answer:**
  - Easier to access from JavaScript (cookies require parsing)
  - More storage space (5-10MB vs 4KB for cookies)
  - However, cookies with httpOnly flag are more secure (not accessible to JavaScript)

**Q14: What are the security implications of storing JWT tokens in localStorage?**
- **Expected Answer:**
  - **Risk**: Vulnerable to XSS attacks (malicious scripts can read localStorage)
  - **Mitigation**: 
    - Sanitize all user inputs
    - Use Content Security Policy (CSP)
    - Consider httpOnly cookies for production
    - Implement token expiration

**Q15: In your code, when do you use localStorage vs sessionStorage?**
- **Expected Answer:**
  - **localStorage**: When user checks "Remember me" checkbox
  - **sessionStorage**: When "Remember me" is unchecked
  - This gives users control over session persistence

**Q16: How would you implement secure token storage using httpOnly cookies?**
- **Expected Answer:**
  ```javascript
  res.cookie('authToken', token, {
    httpOnly: true,  // Not accessible to JavaScript
    secure: true,    // Only sent over HTTPS
    sameSite: 'strict', // CSRF protection
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });
  ```

---

## 📱 OTP System

### Basic Questions

**Q17: Explain how your OTP system works end-to-end.**
- **Expected Answer:**
  1. Generate 6-digit OTP using `otp-generator` package
  2. Store in database with email, expiry time (5 min), isUsed flag
  3. Send OTP to user's email via nodemailer
  4. User enters OTP → verify against database
  5. Check: OTP matches, not expired, not used
  6. Mark OTP as used, proceed with action (signup/password reset)

**Q18: Why do you mark OTP as "used" after verification?**
- **Expected Answer:**
  - Prevents replay attacks (using same OTP multiple times)
  - One-time use ensures security
  - After verification, OTP is invalid even if not expired

**Q19: What happens if a user requests multiple OTPs?**
- **Expected Answer:**
  - `sendOtpForEmail()` checks if OTP record exists for email
  - If exists: Updates existing record with new OTP and expiry
  - If not: Creates new OTP record
  - Only the latest OTP is valid

**Q20: How do you handle OTP expiration?**
- **Expected Answer:**
  - OTP expires after 5 minutes (configurable via `OTP_EXPIRE_MINUTES`)
  - Stored as `expiresAt` timestamp in database
  - During verification: `if (otpRecord.expiresAt < new Date())` → reject
  - User must request new OTP if expired

**Q21: What are the three contexts for OTP verification in your system?**
- **Expected Answer:**
  1. **SIGNUP**: Verifies email, sets `isVerified: true`, returns token
  2. **RESET_PASSWORD**: Verifies identity, returns reset token or directly resets password
  3. **NEW_DEVICE_LOGIN**: Verifies new device, updates `lastLoginDevice`, returns token

### Advanced Questions

**Q22: How would you prevent OTP brute force attacks?**
- **Expected Answer:**
  - Rate limiting: Max 3 OTP requests per email per hour
  - Max 5 failed verification attempts before locking account
  - Implement exponential backoff
  - Use CAPTCHA after multiple failed attempts

**Q23: Why do you normalize OTP (String conversion and trim) before comparison?**
- **Expected Answer:**
  - User might enter OTP with spaces: "123 456"
  - Database stores as string, but comparison might fail with whitespace
  - `String(otp).trim()` ensures consistent comparison
  - Prevents false negatives due to formatting

---

## 🔒 Password Security

### Basic Questions

**Q24: How do you hash passwords in your system?**
- **Expected Answer:**
  - Use `bcrypt.hash(password, 10)` - 10 is the salt rounds
  - Salt rounds = number of iterations (higher = more secure but slower)
  - One-way hashing: cannot reverse to get original password

**Q25: Why use bcrypt instead of MD5 or SHA-256 for passwords?**
- **Expected Answer:**
  - MD5/SHA-256 are fast hashing algorithms (vulnerable to brute force)
  - bcrypt is slow by design (intentionally slow to prevent brute force)
  - bcrypt automatically handles salting (unique salt per password)
  - Industry standard for password hashing

**Q26: Explain the password verification process.**
- **Expected Answer:**
  ```javascript
  const isPasswordValid = await bcrypt.compare(plainPassword, hashedPassword);
  ```
  - `bcrypt.compare()` hashes the plain password with the same salt
  - Compares with stored hash
  - Returns true if match, false otherwise

**Q27: What happens if two users have the same password?**
- **Expected Answer:**
  - bcrypt generates unique salt for each password
  - Same password → different hashes
  - Even if database is compromised, attacker can't identify users with same password

**Q28: Why do you require minimum 8 characters for passwords?**
- **Expected Answer:**
  - Longer passwords = more combinations = harder to brute force
  - Minimum 8 is basic security standard
  - Could add: uppercase, lowercase, numbers, special characters

---

## 🗄️ Database & Models

### Basic Questions

**Q29: Explain your User model schema.**
- **Expected Answer:**
  ```javascript
  {
    fullname: String (required),
    email: String (required, unique, validated),
    password: String (required, min 8 chars),
    isVerified: Boolean (default: false),
    role: String (enum: ['ADMIN', 'USER'], default: 'USER'),
    lastLoginDevice: String (for new device detection)
  }
  ```

**Q30: What is the purpose of the `isVerified` field?**
- **Expected Answer:**
  - Tracks if user has verified their email via OTP
  - New signups: `isVerified: false` until OTP verified
  - Admin users: `isVerified: true` (pre-verified)
  - Can be used to restrict unverified users from certain actions

**Q31: How does the OTP model work?**
- **Expected Answer:**
  ```javascript
  {
    otp: String (the 6-digit code),
    email: String (user's email),
    isUsed: Boolean (default: false),
    expiresAt: Date (5 minutes from creation)
  }
  ```
  - One OTP record per email (updated if new OTP requested)
  - Deleted or marked used after verification

**Q32: Why do you use MongoDB instead of SQL database?**
- **Expected Answer:**
  - Flexible schema (easy to add fields)
  - Good for rapid development
  - JSON-like documents match JavaScript objects
  - However, SQL might be better for complex relationships

**Q33: How does admin seeding work?**
- **Expected Answer:**
  - Runs automatically when database connects
  - Checks if admin exists by email
  - If not, creates admin from `.env` variables
  - Hashes password before storing
  - Sets `role: "ADMIN"` and `isVerified: true`

---

## 🛣️ API Design & Routes

### Basic Questions

**Q34: List all your authentication routes and their purposes.**
- **Expected Answer:**
  - `POST /auth/signup` - User registration, sends OTP
  - `POST /auth/login` - Regular user login
  - `POST /auth/admin/login` - Admin login (with role check)
  - `POST /auth/forgot-password` - User password reset (sends OTP)
  - `POST /auth/admin/forgot-password` - Admin password reset (sends OTP)
  - `POST /auth/reset-password` - Reset password with token
  - `POST /otp/send-otp` - Send OTP to email
  - `POST /otp/verify-otp` - Verify OTP (with context)

**Q35: Why do you have separate routes for admin login?**
- **Expected Answer:**
  - Security: Clear separation of admin and user authentication
  - Easier to add admin-specific logic (logging, monitoring)
  - Prevents accidental admin access through user login
  - Better for role-based access control

**Q36: Explain the middleware chain: `isLoggedIn` → `isAdmin`.**
- **Expected Answer:**
  - `isLoggedIn`: Verifies JWT token, checks if user exists
  - `isAdmin`: Checks if user role === "ADMIN"
  - Both must pass for admin routes
  - Example: `router.get("/admin/users", isLoggedIn, isAdmin, getUsers)`

**Q37: What HTTP status codes do you use and why?**
- **Expected Answer:**
  - `200`: Success
  - `201`: Created (signup)
  - `400`: Bad Request (validation errors, missing fields)
  - `401`: Unauthorized (invalid credentials, expired token)
  - `403`: Forbidden (not admin trying to access admin route)
  - `500`: Internal Server Error (server issues)

---

## ⚠️ Error Handling

### Basic Questions

**Q38: How do you handle errors in your controllers?**
- **Expected Answer:**
  - Try-catch blocks around all async operations
  - Specific error messages for different scenarios
  - Console logging for debugging
  - Return appropriate HTTP status codes
  - Never expose sensitive error details to frontend

**Q39: What's the difference between returning 401 and 403?**
- **Expected Answer:**
  - **401 Unauthorized**: Authentication failed (wrong password, no token)
  - **403 Forbidden**: Authenticated but not authorized (user trying admin route)
  - 401 = "Who are you?", 403 = "You don't have permission"

**Q40: How do you prevent information leakage in error messages?**
- **Expected Answer:**
  - Generic messages: "Invalid email or password" (doesn't reveal if email exists)
  - Don't expose database errors directly
  - Log detailed errors server-side, send generic messages to client
  - Example: Don't say "User not found" vs "Password incorrect"

---

## 🛡️ Security Best Practices

### Basic Questions

**Q41: What security measures have you implemented?**
- **Expected Answer:**
  - Password hashing with bcrypt
  - JWT tokens with expiration
  - OTP expiration (5 minutes)
  - Role-based access control
  - Input validation
  - CORS enabled
  - Environment variables for secrets

**Q42: How do you protect against SQL injection?**
- **Expected Answer:**
  - Using MongoDB with Mongoose (parameterized queries)
  - Mongoose automatically escapes inputs
  - Never concatenate user input into queries
  - Use Mongoose methods: `findOne()`, `create()`, etc.

**Q43: What is CORS and why do you enable it?**
- **Expected Answer:**
  - CORS = Cross-Origin Resource Sharing
  - Allows frontend (localhost:3000) to call backend (localhost:5000)
  - Without CORS, browser blocks requests to different origin
  - In production, should restrict to specific domains

**Q44: Why do you store secrets in .env file?**
- **Expected Answer:**
  - Never commit secrets to Git
  - `.env` file is in `.gitignore`
  - Secrets loaded at runtime via `dotenv`
  - Different secrets for dev/production environments

**Q45: How would you implement rate limiting?**
- **Expected Answer:**
  - Use `express-rate-limit` middleware
  - Limit login attempts: 5 per 15 minutes per IP
  - Limit OTP requests: 3 per hour per email
  - Prevents brute force and DoS attacks

---

## 💻 Frontend-Backend Communication

### Basic Questions

**Q46: How does your frontend send authentication requests?**
- **Expected Answer:**
  - Uses Axios for HTTP requests
  - POST requests with JSON body
  - Example: `axios.post('http://localhost:5000/auth/login', { email, password })`
  - Handles responses and errors with try-catch

**Q47: How do you handle authentication state in the frontend?**
- **Expected Answer:**
  - Store token in localStorage/sessionStorage
  - Store user object as JSON string
  - Check for token on app load to determine if logged in
  - Clear storage on logout

**Q48: What happens when an API call fails?**
- **Expected Answer:**
  - Axios throws error in catch block
  - Extract error message: `err.response?.data?.message`
  - Display error to user via toast notifications
  - Log error to console for debugging

**Q49: How do you send the JWT token with authenticated requests?**
- **Expected Answer:**
  - Currently: Token stored in localStorage, but not automatically sent
  - Should add: `axios.defaults.headers.common['Authorization'] = 'Bearer ' + token`
  - Or: Add interceptor to include token in all requests
  - Backend reads from `req.headers.authorization`

---

## 🏗️ Code Architecture

### Basic Questions

**Q50: Explain the MVC pattern in your project.**
- **Expected Answer:**
  - **Models**: User, OTP (database schemas)
  - **Views**: React components (Login, Signup, etc.)
  - **Controllers**: authcontroller.js, verifyOTPController.js (business logic)
  - **Routes**: authroutes.js, otpRoutes.js (URL mapping)

**Q51: Why do you separate middleware from controllers?**
- **Expected Answer:**
  - Reusability: `isLoggedIn` used in multiple routes
  - Separation of concerns: Auth logic separate from business logic
  - Easier testing and maintenance
  - Can chain multiple middlewares

**Q52: How is your code organized in the backend?**
- **Expected Answer:**
  ```
  controllers/ - Business logic
  middleware/ - Auth, validation
  models/ - Database schemas
  routes/ - API endpoints
  services/ - External services (email)
  utils/ - Helper functions (OTP generator)
  config/ - Database connection
  ```

**Q53: What is the purpose of the `sendOtpForEmail` helper function?**
- **Expected Answer:**
  - Reusable function for sending OTP
  - Can be called from multiple places (signup, forgot password)
  - Centralized OTP generation and storage logic
  - Reduces code duplication

---

## 🚀 Advanced Questions

**Q54: How would you implement "Remember Me" functionality securely?**
- **Expected Answer:**
  - Current: Stores token in localStorage (less secure)
  - Better: Use refresh token in httpOnly cookie
  - Access token: Short expiry (15 min) in memory
  - Refresh token: Long expiry (30 days) in httpOnly cookie
  - On token expiry, use refresh token to get new access token

**Q55: How would you add two-factor authentication (2FA)?**
- **Expected Answer:**
  - After password login, require OTP
  - Send OTP to registered phone/email
  - User enters OTP to complete login
  - Store 2FA status in user model
  - Optional: Use authenticator apps (TOTP)

**Q56: How would you implement session management?**
- **Expected Answer:**
  - Store active sessions in database (Redis recommended)
  - Session ID in JWT or separate session token
  - Track: login time, last activity, IP address
  - Allow users to see/revoke active sessions
  - Logout invalidates session

**Q57: How would you prevent account enumeration attacks?**
- **Expected Answer:**
  - Don't reveal if email exists in "forgot password"
  - Same response time for existing/non-existing emails
  - Generic error messages: "If email exists, OTP sent"
  - Rate limit regardless of email existence

**Q58: How would you implement password strength requirements?**
- **Expected Answer:**
  - Minimum 8 characters
  - Require: uppercase, lowercase, number, special character
  - Use regex validation: `/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/`
  - Check against common passwords list
  - Show strength meter in frontend

**Q59: How would you handle concurrent login sessions?**
- **Expected Answer:**
  - Option 1: Allow multiple sessions (current approach)
  - Option 2: Single session (logout previous on new login)
  - Option 3: Limit sessions (max 3 devices)
  - Store session info in database
  - Track device/user-agent for identification

**Q60: How would you implement password history (prevent reusing old passwords)?**
- **Expected Answer:**
  - Store last N passwords in user model (array)
  - On password change, check against history
  - Hash and compare with bcrypt
  - Reject if matches any previous password
  - Example: Prevent reusing last 5 passwords

---

## 📝 Quick Reference Answers

### Token Flow
1. User logs in → Backend generates JWT
2. Frontend stores token in localStorage/sessionStorage
3. Frontend sends token in Authorization header (should implement)
4. Backend middleware verifies token
5. If valid → allow request, if invalid → 401

### OTP Flow
1. Request OTP → Generate 6-digit code
2. Store in DB with email, expiry, isUsed
3. Send via email
4. User enters OTP
5. Verify: match, not expired, not used
6. Mark as used, proceed with action

### Password Reset Flow
1. User requests reset → Send OTP
2. User verifies OTP → Get reset token
3. User submits new password with token
4. Backend verifies token, hashes new password
5. Update password in database

---

## 🎯 Tips for Answering

1. **Be Specific**: Reference actual code, file names, function names
2. **Explain Why**: Don't just say "we use bcrypt" - explain why it's better
3. **Show Understanding**: Connect concepts (e.g., "We use JWT because it's stateless, which means...")
4. **Admit Limitations**: If asked about something not implemented, explain how you would do it
5. **Security Focus**: Always think about security implications
6. **Trade-offs**: Understand pros/cons of different approaches

---

## 📚 Study Checklist

Before the interview, make sure you can:
- [ ] Explain every route in your project
- [ ] Walk through complete signup/login flow
- [ ] Explain JWT token structure and verification
- [ ] Compare localStorage vs cookies vs sessionStorage
- [ ] Explain bcrypt hashing and why it's secure
- [ ] Describe OTP generation and verification process
- [ ] Explain middleware chain and how it works
- [ ] Discuss security measures and potential vulnerabilities
- [ ] Explain error handling and status codes
- [ ] Describe database models and relationships

---

**Good luck with your interview! 🚀**









