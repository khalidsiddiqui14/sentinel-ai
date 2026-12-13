# Password Hashing

Password kabhi plain text mein store nahi karna chahiye.

## Sahi tareeka
- argon2id ya bcrypt jaise slow, salted algorithms use karo.
- Salt har password ke liye alag hota hai, library ise khud sambhalti hai.
- MD5 aur SHA-1/SHA-256 akele password ke liye galat hain, kyunki ye bahut tez hain aur brute-force asaan hota hai.
- Python mein pwdlib (PasswordHash.recommended()) ya argon2-cffi use kar sakte ho.

## Extra suraksha
- Kam se kam 8 characters ki policy rakho, lambe passphrase ko allow karo.
- Login par rate limiting lagao.
- Error message mein na batao ki email galat hai ya password ("Invalid email or password").
- Sab kuch HTTPS par karo.
