
# SQL Injection Security Knowledge

## What is SQL Injection?

SQL Injection is a security vulnerability that occurs when an
application inserts untrusted user input directly into SQL queries.

An attacker may manipulate the query to access, modify or delete
database information.

## Common Causes

- Building SQL queries using string concatenation.
- Not using parameterized queries.
- Trusting user input without proper handling.

## Security Impact

SQL Injection can potentially lead to:

- Unauthorized access to sensitive information.
- Authentication bypass.
- Modification or deletion of database records.
- Exposure of confidential application data.

## Prevention

1. Always use parameterized SQL queries.
2. Use SQLAlchemy query parameters or ORM methods safely.
3. Avoid constructing SQL queries through string concatenation.
4. Apply least-privilege database permissions.
5. Validate inputs as an additional security layer.

## Example of Unsafe SQL

    query = "SELECT * FROM users WHERE username = '" + username + "'"

## Safer SQLAlchemy Example

    from sqlalchemy import text

    query = text(
        "SELECT * FROM users WHERE username = :username"
    )

    result = db.execute(
        query,
        {"username": username}
    )
