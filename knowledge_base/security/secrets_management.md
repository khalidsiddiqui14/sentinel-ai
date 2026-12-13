# Secrets Management

Secrets matlab API keys, database passwords, tokens aur private keys.

## Risk
Code ya Git history mein secret chala jaye to koi bhi use kar sakta hai. Repository baad mein private karne se bhi purani history mein secret rehta hai.

## Kya karein
- Secrets ko environment variables ya secret manager mein rakho, code mein nahi.
- .env file ko .gitignore mein daalo.
- Secret leak ho jaye to use turant revoke karo aur nayi key banao. Sirf file se hata dena kaafi nahi.
- Alag environments (local, production) ke liye alag keys rakho.
- Keys ko minimum permissions do.
- Gitleaks jaise tool se repository aur history scan karo.
- Secrets ko logs, error messages aur chat mein kabhi paste mat karo.
