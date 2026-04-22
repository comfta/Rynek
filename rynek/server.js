require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path'); 
const app = express();


app.set('view engine', 'ejs');


app.set('views', path.join(__dirname, 'src', 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());


app.use(session({
    secret: process.env.SESSION_SECRET || 'domyslny_klucz_bezpieczenstwa',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false } 
}));


const authRoutes = require('./src/routes/authRoutes');
const clientRoutes = require('./src/routes/clientRoutes');
const sellerRoutes = require('./src/routes/sellerRoutes'); 

app.use('/auth', authRoutes);
app.use('/client', clientRoutes);
app.use('/seller', sellerRoutes);


app.get('/', (req, res) => res.redirect('/auth/login'));


app.use((req, res) => {
    res.status(404).send('Nie znaleziono strony (404)');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Serwer działa na porcie ${PORT}`);
    console.log(`Widoki ładowane z: ${path.join(__dirname, 'src', 'views')}`);
    console.log(`aploikacja: http://localhost:${PORT}`);
});