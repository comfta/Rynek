const User = require('../models/User');
const bcrypt = require('bcrypt');

// Wyświetlanie formularzy
exports.getLogin = (req, res) => res.render('login');
exports.getRegister = (req, res) => res.render('register');

// Logika rejestracji
exports.postRegister = async (req, res) => {
    try {
        const { username, password, role, address } = req.body;
        await User.register(username, password, role, address);
        res.redirect('/auth/login');
    } catch (error) {
        res.status(500).send("Błąd przy rejestracji (może login zajęty?)");
    }
};

// Logika logowania
exports.postLogin = async (req, res) => {
    const { username, password } = req.body;
    const user = await User.findByUsername(username);
    
    if (user && await bcrypt.compare(password, user.password_hash)) {
        req.session.userId = user.id;
        req.session.role = user.role;
        
        if (user.role === 'sprzedawca') return res.redirect('/seller/dashboard');
        return res.redirect('/client/dashboard');
    }
    res.send('Błędne dane logowania');
};

// Wylogowanie
exports.logout = (req, res) => {
    req.session.destroy();
    res.redirect('/auth/login');
};