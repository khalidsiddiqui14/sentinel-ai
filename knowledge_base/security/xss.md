# Cross-Site Scripting (XSS)

XSS tab hota hai jab application user ka diya hua input bina safai ke web page mein dikha deti hai, aur attacker ka JavaScript doosre users ke browser mein chal jata hai.

## Types
- Stored XSS: malicious script database mein save hoti hai (comments, profile) aur har viewer par chalti hai.
- Reflected XSS: script URL ya form input se turant response mein aa jati hai.
- DOM-based XSS: client-side JavaScript khud unsafe tarike se DOM badalti hai (innerHTML, document.write).

## Impact
Session ya token chori, user ki taraf se actions, fake login forms, page defacement.

## Prevention
- Output ko context ke hisaab se escape karo (HTML, attribute, JavaScript, URL).
- Frameworks ki auto-escaping use karo. React default escape karta hai, lekin dangerouslySetInnerHTML se bacho.
- innerHTML ki jagah textContent use karo.
- Content-Security-Policy header lagao taaki inline scripts block hon.
- Cookies par HttpOnly, Secure, SameSite set karo.
- Agar HTML allow karna ho to bharosemand sanitizer library use karo.
- Server par input validate karo, lekin sirf validation kaafi nahi hai.
