-- start: wanneer een geplande avond begint (leeg = meteen); voorraad: wat er in huis is, als JSON
ALTER TABLE nights ADD COLUMN start INTEGER;
ALTER TABLE nights ADD COLUMN voorraad TEXT;
-- lb: 0 = niet in ranglijsten, 1 = alleen bij vrienden, 2 = bij iedereen
ALTER TABLE users ADD COLUMN lb INTEGER NOT NULL DEFAULT 0;
-- made: wanneer de server het drankje voor het eerst zag, zodat achteraf verzonnen avonden niet meetellen
ALTER TABLE entries ADD COLUMN made INTEGER;
CREATE TABLE cache(k TEXT PRIMARY KEY, v TEXT NOT NULL, t INTEGER NOT NULL);
