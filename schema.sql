CREATE TABLE IF NOT EXISTS acknowledgments (
 day TEXT NOT NULL,
 slot TEXT NOT NULL CHECK(slot IN ('morning','evening')),
 person TEXT NOT NULL CHECK(person IN ('Mamma','Pappa','Emil','Boende')),
 at TEXT NOT NULL,
 revision TEXT NOT NULL,
 undone_at TEXT,
 PRIMARY KEY (day, slot)
);