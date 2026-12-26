-- Le colonne di tracking (stagione_corrente, episodio_corrente, episodi_totali,
-- totale_stagioni) sono ormai definite direttamente in schema.sql.

-- Inserimento Dati (Bulk Import)
-- Tipo: 0 = Serie TV / Western Animation, 1 = Anime (Giapponese)

-- Gli anime sono volutamente esclusi: verranno importati via sync AniList (Fase 3),
-- con dati reali di stato/progresso invece di questi titoli segnaposto.
INSERT INTO serie_tv (titolo, tipo, stagioni) VALUES
-- Serie TV / Western
('The Boys', 0, 4),
('Invincible', 0, 2),
('The Legend of Vox Machina', 0, 3),
('Hazbin Hotel', 0, 1),
('Daredevil', 0, 3),
('Jessica Jones', 0, 3),
('Luke Cage', 0, 2),
('Iron Fist', 0, 2),
('The Defenders', 0, 1),
('The Punisher', 0, 2),
('Hawkeye', 0, 1),
('Echo', 0, 1),
('Daredevil: Born Again', 0, 1);
