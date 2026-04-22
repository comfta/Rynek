module.exports = {
    isLoggedIn: (req, res, next) => {
        if (req.session && req.session.userId) {
            return next();
        }
        res.redirect('/auth/login');
    },
    isClient: (req, res, next) => {
        if (req.session && req.session.role === 'klient') {
            return next();
        }
        res.status(403).send('Brak dostępu. Tylko dla klientów.');
    },
    isSeller: (req, res, next) => {
        if (req.session && req.session.role === 'sprzedawca') {
            return next();
        }
        res.status(403).send('Brak dostępu. Tylko dla sprzedawców.');
    }
};