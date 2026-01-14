const fs = require('fs');
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();

function corsPostavke(req, callback) {
    callback(null, { origin: 'http://localhost:5173' });
}

app.use(cors(corsPostavke));
app.use(express.json());


app.post('/api/greska', (req, res) => {
    throw new Error('greska');
    //res.send({ message: 'uredno' });
});

app.post('/api/greska-asinkrona', async (req, res, next) => {
    try {
        await Promise.reject('greska');
    } catch (e) {
        next(e);
    }
});










class Korisnik {
    constructor(ime, uloga, punoIme, lozinka) {
        this.ime = ime;
        this.uloga = uloga;
        this.punoIme = punoIme;
        this.lozinka = lozinka;
    }
}

const provjeriUlogu = (uloga) => (req, res, next) => {
    console.log(req.korisnik);
    if (req.korisnik && req.korisnik.uloga === uloga) {
        next();
    } else {
        res.status(403).send(`Zabranjen pristup - vaša uloga je ${req.korisnik.uloga} `);
    }
};
const provjeriToken = (req, res, next) => {
    const authZaglavlje = req.headers['authorization'];
    if (!authZaglavlje) return res.status(403).send('Ne postoji autorizacijsko zaglavlje');

    const token = authZaglavlje.split(' ')[1];
    if (!token) return res.status(403).send('Bearer token nije pronađen');

    try {
        const dekodiraniToken = jwt.verify(token, 'tajniKljuc');
        req.korisnik = dekodiraniToken;
    } catch (err) {
        return res.status(401).send('Neispravni Token');
    }
    return next();
};

app.get('/api/movies', provjeriToken, (req, res) => {
    res.send([
        {
            id: 101,
            name: 'Avatar: vatra i pepeo',
            genre: 'Znanstvena fantastika',
            description: 'Film će otkriti dosad neviđene dijelove Pandore, ovaj put gledatelji će upoznati misteriozni narod Ash People, ratobornu zajednicu koja živi u opasnim, vulkanskim krajevima planeta.'
        },
        {
            id: 102,
            name: 'Vječnost',
            genre: 'Drama',
            description: 'U zagrobnom životu, gdje svaka duša ima samo jedan tjedan za odluku gdje će provesti vječnost, Joan (Elizabeth Olsen) suočava se s nemogućim izborom: mora birati između muškarca (Miles Teller) s kojim je dijelila cijeli svoj život i svoje prve ljubavi (Callum Turner), koji je prerano umro i desetljećima čekao njezin dolazak.'
        },
        {
            id: 103,
            name: 'Pun gas',
            genre: 'Akcijski',
            description: 'Najtalentiranijih 10 vozača Europe natjecat će se u nevjerojatnoj utrci u kojoj mogu osvojiti i novčanu nagradu i sve automobile koji sudjeluju.'
        },
        {
            id: 104,
            name: 'Majstori iluzije 3: Sad me vidiš, sad me ne vidiš',
            genre: 'Triler',
            description: 'Treći nastavak hit-sage o vrhunskim iluzionistima briše crtu između stvarnosti i obmane – svaki trik nadmašuje onaj prethodni, a najveće iznenađenje nikada nije ono koje očekujete.'
        },
        {
            id: 105,
            name: 'Trkač',
            genre: 'Triler',
            description: 'U distopijskoj bliskoj budućnosti, najpopularniji televizijski show nije talent-natjecanje — već borba za goli život — okuplja Trkače, očajne kandidate koji 30 dana moraju preživjeti lov profesionalnih ubojica.'
        }
    ]);
});

app.get('/api/provjera', provjeriToken, provjeriUlogu('admin'), (req, res) => {
    res.send({ message: 'provjereno' });
});

const salt = 10;

app.post('/api/registracija', async (req, res) => {
    try {
        const hashLozinka = await bcrypt.hash(req.body.lozinka, salt);
        const noviKorisnik = new Korisnik(req.body.ime, 'korisnik', req.body.punoIme, hashLozinka);
        save(noviKorisnik);
        res.status(201).send('Korisnik uspješno registriran');
    } catch (error) {
        res.status(500).send(error.message);
    }
});

app.post('/api/prijava', async (req, res) => {
    try {
        const korisnik = await read(req.body.ime, req.body.lozinka);
        if (!korisnik) {
            res.status(401).send('Neispravni podaci za prijavu');
        } else {
            console.log('ulogiran korisnik ', korisnik.punoIme);
            const token = jwt.sign({ idKorisnika: korisnik.ime, uloga: korisnik.uloga }, 'tajniKljuc', { expiresIn: '1h' });
            res.send({message: 'bok ' + korisnik.ime, token});
        }
    } catch (e) {
        res.status(500).send(e.message);
    }
});

async function autentifikacija(korisnici, ime, lozinka) {
    for (let i = 0; i < korisnici.length; i++) {
        const korisnik = korisnici[i];
        if (await bcrypt.compare(lozinka, korisnik.lozinka) && korisnik.ime === ime) {
            return korisnik;
        }
    }
    return null;
}





// Pohrana (pomoćno)

function save(korisnik) {
    try {
        fs.writeFileSync('korisnici.csv', '\n' + [korisnik.ime, korisnik.uloga, korisnik.punoIme, korisnik.lozinka].join(','),  { flag: 'a+' });
    } catch (e) {
        console.error('not able to save...');
    }
}
async function read(ime, lozinka) {
    try {
        const data = fs.readFileSync('korisnici.csv', 'utf-8');
        const korisnici = data.split('\n').slice(1)
            .map(redak => redak.split(','))
            .map(([ime, uloga, punoIme, lozinka]) => new Korisnik(ime, uloga, punoIme, lozinka));
        return autentifikacija(korisnici, ime, lozinka);
    } catch (e) {
        console.error('not able to read...');
        return null;
    }
}









app.use((err, req, res, next) => {
    console.log('eeeeeej');
    console.error(err.stack);
    res.status(500).send('Dogodila se pogreška!');
});

const asciiLog = require('./asciiLog');

app.use(asciiLog);

app.get('/api/ej', (req, res) => {
    res.send({ message: 'ej' });
});


const PORT = 8080;
app.listen(PORT, () => {
    console.log(`Server sluša zahtjeve na portu ${PORT}`);
});
