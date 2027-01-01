-- waar een avond was: bij een gedeelde avond (code, gezet door wie hem startte) of bij je eigen avond (dag)
CREATE TABLE plekken(user TEXT NOT NULL, code TEXT, dag INTEGER, lat REAL NOT NULL, lon REAL NOT NULL, naam TEXT);
CREATE UNIQUE INDEX plek_code ON plekken(code) WHERE code IS NOT NULL;
CREATE UNIQUE INDEX plek_dag ON plekken(user,dag) WHERE dag IS NOT NULL;
-- wie mag het zien: 0 = niemand, 1 = vrienden, 2 = iedereen. kz: avonden op de kaart, pz: cijfers op je profiel
ALTER TABLE users ADD COLUMN kz INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN pz INTEGER NOT NULL DEFAULT 0;
-- pw: welke cijfers, opgeteld: 1 drankjes, 2 avonden uit, 4 meest gedronken, 8 aantal vrienden
ALTER TABLE users ADD COLUMN pw INTEGER NOT NULL DEFAULT 15;
