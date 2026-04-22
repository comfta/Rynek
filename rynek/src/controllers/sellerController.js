const db = require('../config/db');

// Wyświetla panel sprzedawcy z listą jego produktów i saldem
exports.getDashboard = async (req, res) => {
    try {
        const sellerId = req.session.userId;
        
        const [products] = await db.execute('SELECT * FROM products WHERE seller_id = ?', [sellerId]);
        const [user] = await db.execute('SELECT balance FROM users WHERE id = ?', [sellerId]);
        
        res.render('seller_dashboard', { 
            products, 
            balance: user[0].balance 
        });
    } catch (error) {
        console.error(error);
        res.status(500).send('Błąd serwera');
    }
};

// Wyświetla formularz dodawania nowego produktu
exports.getAddProduct = (req, res) => {
    res.render('add_product');
};

// Obsługuje wysyłkę formularza i zapisuje produkt w bazie
exports.postAddProduct = async (req, res) => {
    try {
        const { name, description, price } = req.body;
        const sellerId = req.session.userId;

        // Walidacja czy cena jest liczbą
        if (isNaN(price) || price <= 0) {
            return res.send("Cena musi być liczbą dodatnią!");
        }

        await db.execute(
            'INSERT INTO products (seller_id, name, description, price) VALUES (?, ?, ?, ?)',
            [sellerId, name, description, parseFloat(price)]
        );

        res.redirect('/seller/dashboard');
    } catch (error) {
        console.error("Błąd przy dodawaniu produktu:", error);
        res.status(500).send('Wystąpił błąd podczas dodawania przedmiotu do bazy.');
    }
};