-- Schema ricostruito a partire dalle query presenti nel codice (src/routes/api/**),
-- perché il DB originale sul NAS è andato perso e non esisteva nessun CREATE TABLE
-- versionato nel repo. Dopo l'import, lanciare anche query.sql e import_series.sql
-- per ripopolare i dati di serie_tv.

CREATE TABLE IF NOT EXISTS authors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  surname VARCHAR(255),
  pic TEXT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  cover TEXT,
  short_description TEXT,
  reading_status VARCHAR(50),
  author_id INT,
  genre VARCHAR(255),
  shelf VARCHAR(255),
  is_borrowed TINYINT(1) NOT NULL DEFAULT 0,
  publisher VARCHAR(255),
  FOREIGN KEY (author_id) REFERENCES authors(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS serie_tv (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titolo VARCHAR(255) NOT NULL,
  cover TEXT,
  genere VARCHAR(255),
  anno_inizio INT,
  anno_fine INT,
  voto_personale INT,
  tipo TINYINT(1) NOT NULL DEFAULT 0, -- 0 = Serie TV, 1 = Anime
  stagioni INT NOT NULL DEFAULT 0,
  totale_stagioni INT NOT NULL DEFAULT 1,
  stagione_corrente INT NOT NULL DEFAULT 1,
  episodio_corrente INT NOT NULL DEFAULT 1,
  episodi_totali INT NOT NULL DEFAULT 0,
  stato VARCHAR(50), -- 'completa' | 'in corso' | 'da iniziare' | 'droppata'
  id_tmdb INT,
  id_anilist INT NULL -- aggiunta in automatico all'avvio se manca
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
