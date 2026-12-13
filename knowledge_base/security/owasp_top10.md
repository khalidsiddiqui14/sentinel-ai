# OWASP Top 10 (Saar)

OWASP web applications ke sabse common security risks ki list banata hai. Exact categories aur numbering har version mein badalti hai, isliye latest list owasp.org par dekho.

Aam categories:
- Broken Access Control: user ko wo data ya actions milna jo uske nahi hain. Har route par authentication aur ownership check karo.
- Cryptographic Failures: kamzor encryption, plain text passwords, HTTP.
- Injection: SQL, command, template injection. Parameterized queries use karo.
- Insecure Design: security ko design ke waqt sochna.
- Security Misconfiguration: default passwords, debug mode on, khule ports.
- Vulnerable and Outdated Components: purani libraries. OSV jaise tool se check karo.
- Identification and Authentication Failures: kamzor login, session aur token handling.
- Software and Data Integrity Failures: unverified updates ya dependencies.
- Logging and Monitoring Failures: attacks ka pata na chalna.
- Server-Side Request Forgery (SSRF): server se user ke diye URL par request karwana. URLs ko allowlist se validate karo.
