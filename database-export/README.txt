HUTECH IT Intern database schema export

This package contains the SQLite schema used by this project's Node.js backend.
It contains table definitions only; it does not contain database records or secrets.

Import with SQLite:
  sqlite3 hutech.db ".read schema.sql"

The screenshot shows a Microsoft SQL Server connection. This project backend uses
SQLite, so this script is not a SQL Server backup and cannot restore that remote
SQL Server database. To export that connected database with schema and data, use
the SQL Server extension's Backup Database action and save a .bak, or use
Tasks > Generate Scripts in SQL Server Management Studio. A .bak cannot be
converted into a ZIP archive of .sql files by this workspace without access to
the database connection.
