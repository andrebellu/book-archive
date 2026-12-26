# Prompt: dalle foto dei libri a una query SQL

Copia tutto il blocco qui sotto in Claude (desktop o web), poi allega le foto.

---

Ti mando delle foto dei miei libri (dorsi sugli scaffali e/o copertine). Voglio una query SQL da eseguire sul mio database per inserirli nel mio archivio personale.

## Il database

MariaDB 10.3, charset utf8mb4. Due tabelle interessano:

```sql
CREATE TABLE authors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,   -- nome di battesimo, es. 'Italo'
  surname VARCHAR(255),         -- cognome, es. 'Calvino' (NULL se è un nome unico / pseudonimo)
  pic TEXT                      -- URL foto, lascia NULL
);

CREATE TABLE books (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  cover TEXT,                   -- URL copertina, o NULL
  short_description TEXT,       -- 1-2 frasi di trama in italiano, o NULL
  reading_status VARCHAR(50),   -- 'unread' | 'reading' | 'read' | 'wishlist'
  author_id INT,                -- FK su authors.id
  genre VARCHAR(255),           -- uno o più generi in italiano separati da virgola, es. 'Romanzo, Fantascienza'
  shelf VARCHAR(255),           -- dove sta fisicamente il libro, es. 'mobile marrone'
  is_borrowed TINYINT(1) NOT NULL DEFAULT 0,  -- 1 se è in prestito a qualcuno
  publisher VARCHAR(255),       -- editore, es. 'Mondadori'
  FOREIGN KEY (author_id) REFERENCES authors(id) ON DELETE SET NULL
);
```

## Cosa fare

1. **Prima mostrami una tabella** con un libro per riga: titolo, autore (nome + cognome), editore, genere e, se lo leggi dalla foto, l'ISBN. Aggiungi una colonna "certezza" (alta / media / bassa) e segna chiaramente i libri che non riesci a leggere bene invece di indovinare. Aspetta la mia conferma o le mie correzioni prima di scrivere l'SQL.
2. Dopo la mia conferma, **scrivi un unico script SQL** che:
   - sta dentro `START TRANSACTION; ... COMMIT;`
   - inserisce ogni autore **solo se non esiste già** (stesso nome e cognome), con `INSERT INTO authors (name, surname) SELECT ... WHERE NOT EXISTS (...)`
   - inserisce ogni libro **solo se non esiste già** un libro con lo stesso titolo dello stesso autore, ricavando `author_id` con una sottoquery su `authors` (nome + cognome), mai con id scritti a mano
   - usa `NULL` per i campi che non conosci, non stringhe vuote
   - scrive gli apostrofi raddoppiati (`'L''amica geniale'`)
3. Valori da usare se non ti dico altro:
   - `reading_status`: `'unread'`
   - `shelf`: lo scaffale che ti indico per ogni foto (se non lo indico, `NULL`)
   - `is_borrowed`: `0`
   - `cover`: se conosci l'ISBN usa `https://covers.openlibrary.org/b/isbn/<ISBN>-L.jpg`, altrimenti `NULL`. Non inventare URL.
   - `short_description`: una o due frasi in italiano solo se conosci davvero il libro, altrimenti `NULL`
4. Per i libri con più autori, usa il primo. Per le raccolte o le antologie senza un autore chiaro, crea l'autore con `name = 'Autori vari'` e `surname = NULL`.
5. Alla fine aggiungi una query di controllo che mostri i libri appena inseriti con il nome dell'autore.

Scaffale delle foto: [scrivi qui, es. "foto 1-3: mobile marrone, foto 4: mobile grigio"]
