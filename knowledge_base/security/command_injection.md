# Command Injection

Ye tab hota hai jab user ka input shell command mein jaata hai.

## Risky patterns (Python)
- subprocess.run(cmd, shell=True) jab cmd mein user input ho.
- os.system(...) aur os.popen(...).
- eval() aur exec() user input par.

## Bandit ke findings
Bandit aise code ko subprocess ya shell injection warnings se flag karta hai.

## Prevention
- shell=True mat use karo. List form use karo: subprocess.run(["tool", arg]).
- User input ko allowlist se validate karo.
- Python ke built-in functions ya libraries use karo, shell commands ki jagah.
- Input ko command ke options (-- se shuru hone wale) ki tarah interpret hone se roko.
- App ko kam se kam permissions ke saath chalao.
