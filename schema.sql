CREATE TABLE IF NOT EXISTS today (
 slot TEXT PRIMARY KEY CHECK(slot IN ('morning','evening')),
 day TEXT NOT NULL,
 person TEXT NOT NULL CHECK(person IN ('Mamma','Pappa','Emil','Boende')),
 at TEXT NOT NULL
);