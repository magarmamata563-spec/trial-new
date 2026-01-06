# Quick Reference - Project Overview

## 🔑 Key Concepts to Remember

### Authentication Flow
```
User Signup → Create User (isVerified: false) → Send OTP → Verify OTP → Set isVerified: true → Return JWT Token
User Login → Check Email/Password → Verify Role (if admin) → Return JWT Token
Admin Login → Check Email/Password → Verify Role === "ADMIN" → Return JWT Token
```

### OTP Flow
```
Request OTP → Generate 6-digit → Store in DB (email, otp, expiresAt, isUsed) → Send Email → User Enters → Verify (match, not expired, not used) → Mark Used → Proceed
```

### Password Reset Flow
```
Forgot Password → Send OTP → Verify OTP → Get Reset Token → Enter New Password → Hash & Save
```

### JWT Token Structure
```javascript
{
  userId: user._id,
  email: user.email,
  role: user.role  // For authorization
}
// Signed with JWT_SECRET, expires in 7 days
```

### Storage Comparison
| Storage | Persistence | Security | Use Case |
|---------|-----------|----------|----------|
| localStorage | Survives browser close | Vulnerable to XSS | Remember me = true |
| sessionStorage | Cleared on tab close | Vulnerable to XSS | Remember me = false |
| Cookies (httpOnly) | Configurable | More secure | Production (not implemented) |

### Security Measures
- ✅ Password hashing: bcrypt (10 rounds)
- ✅ JWT tokens with expiration (7 days)
- ✅ OTP expiration (5 minutes)
- ✅ OTP one-time use (isUsed flag)
- ✅ Role-based access control
- ✅ Input validation
- ✅ Environment variables for secrets

### HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation)
- `401` - Unauthorized (auth failed)
- `403` - Forbidden (not authorized)
- `500` - Server Error

### Key Files
- `authcontroller.js` - Login, signup, password reset
- `verifyOTPController.js` - OTP verification (3 contexts)
- `sendOtp.js` - OTP generation and email sending
- `isLoggedIn.js` - JWT token verification
- `isAdmin.js` - Admin role verification
- `usermodel.js` - User schema
- `otp.js` - OTP schema

### OTP Contexts
1. **SIGNUP** - Email verification
2. **RESET_PASSWORD** - Password reset
3. **NEW_DEVICE_LOGIN** - New device verification

### API Endpoints
```
POST /auth/signup
POST /auth/login
POST /auth/admin/login
POST /auth/forgot-password
POST /auth/admin/forgot-password
POST /auth/reset-password
POST /otp/send-otp
POST /otp/verify-otp
```

### Database Models

**User Model:**
- fullname, email, password, isVerified, role, lastLoginDevice

**OTP Model:**
- otp, email, isUsed, expiresAt

### Common Questions & Answers

**Q: Why bcrypt?**
A: Slow by design, prevents brute force. Auto-salting. Industry standard.

**Q: Why JWT?**
A: Stateless, scalable, works across servers. Contains user info.

**Q: Why separate admin login?**
A: Security, clear separation, easier to add admin-specific logic.

**Q: localStorage vs cookies?**
A: localStorage easier to use, but cookies with httpOnly more secure.

**Q: Why mark OTP as used?**
A: Prevents replay attacks. One-time use only.

---

## 🎯 Top 10 Questions You MUST Know

1. **Explain JWT token flow** - Generation → Storage → Verification
2. **How does OTP verification work?** - Generate → Store → Send → Verify
3. **Difference between authentication and authorization** - Who vs What
4. **Why bcrypt for passwords?** - Slow, salted, secure
5. **localStorage vs sessionStorage** - Persistence difference
6. **How admin login differs from user login** - Role check
7. **OTP expiration and one-time use** - Security measures
8. **Middleware chain** - isLoggedIn → isAdmin
9. **Password reset flow** - OTP → Verify → Reset
10. **Security measures implemented** - Hashing, tokens, validation

---

**Review the full MENTOR_QUESTIONS.md for detailed answers!**









