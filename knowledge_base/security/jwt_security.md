# JWT (JSON Web Token) Security

JWT ek signed token hai jo login ke baad user ko identify karta hai.

## Common galtiyan
- Kamzor ya default SECRET_KEY, ya code mein hardcode ki hui key.
- Token ki expiry na rakhna.
- Algorithm ko token se padhna. Server par allowed algorithms fix karo (jaise HS256).
- Token mein sensitive data (password) rakhna. JWT encoded hota hai, encrypted nahi.
- Role ko sirf token par bharosa karke check karna.

## Best practices
- SECRET_KEY lambi aur random ho (kam se kam 32 bytes) aur sirf environment variable mein rahe.
- Access token chhota-sa expiry rakho, zarurat ho to refresh token alag se.
- Har request par user aur role database se verify karo, taaki blocked user ka token turant band ho.
- Token ko HTTPS par hi bhejo.
- Browser mein localStorage XSS se chori ho sakta hai. HttpOnly cookie zyada safe option hai.
- Key leak ho jaye to nayi key lagao, isse purane tokens bekaar ho jate hain.
