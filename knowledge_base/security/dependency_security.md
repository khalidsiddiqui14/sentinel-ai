# Dependency Security

Tumhare project ki libraries mein known vulnerabilities (CVE) ho sakti hain.

## Kya karein
- requirements.txt ya package.json ko OSV-Scanner jaise tool se scan karo.
- Scan result mein fixed version dikhe to usi par upgrade karo.
- Upgrade ke baad tests chalao, kyunki major version badalne par code toot sakta hai.
- Versions pin karo taaki build repeatable ho.
- Jo libraries use nahi hoti unhe hata do.
- Updates ko regular schedule par check karo.

## Severity
CRITICAL aur HIGH pehle fix karo. Agar vulnerable function tumhara code call hi nahi karta, to risk kam ho sakta hai, lekin upgrade phir bhi behtar hai.
