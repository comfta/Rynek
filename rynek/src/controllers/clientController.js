const db = require('../config/db');

// Panel klienta
exports.getDashboard = async (req, res) => {
    try {
        const [products] = await db.execute('SELECT * FROM products');
        const [user] = await db.execute('SELECT balance FROM users WHERE id = ?', [req.session.userId]);
        
        res.render('client_dashboard', { 
            products, 
            cartCount: req.session.cart ? req.session.cart.length : 0,
            balance: user[0].balance 
        });
    } catch (error) {
        res.status(500).send("Błąd ładowania panelu");
    }
};

// Dodawanie ID produktu do sesji (koszyka)
exports.addToCart = (req, res) => {
    const productId = req.params.id;
    if (!req.session.cart) {
        req.session.cart = [];
    }
    req.session.cart.push(productId);
    res.redirect('/client/dashboard');
};

// Wyświetlanie zawartości koszyka
exports.getCart = async (req, res) => {
    try {
        if (!req.session.cart || req.session.cart.length === 0) {
            return res.render('cart', { cartItems: [], total: 0 });
        }

        // Pobieramy dane produktów na podstawie ID zapisanych w sesji
        // SQL: SELECT * FROM products WHERE id IN (1, 2, 5)
        const [items] = await db.query('SELECT * FROM products WHERE id IN (?)', [req.session.cart]);
        
        const total = items.reduce((sum, item) => sum + parseFloat(item.price), 0);
        res.render('cart', { cartItems: items, total });
    } catch (error) {
        console.error(error);
        res.status(500).send("Błąd przy ładowaniu koszyka");
    }
};

// Finalizacja zakupu (płatność)
exports.checkout = async (req, res) => {
    const userId = req.session.userId;
    const cart = req.session.cart;

    if (!cart || cart.length === 0) return res.redirect('/client/dashboard');

    try {
        const [products] = await db.query('SELECT * FROM products WHERE id IN (?)', [cart]);
        const totalCost = products.reduce((sum, p) => sum + parseFloat(p.price), 0);

        const [user] = await db.execute('SELECT balance FROM users WHERE id = ?', [userId]);
        
        if (user[0].balance < totalCost) {
            return res.send("Masz za mało pieniędzy! Zarób coś jako sprzedawca.");
        }

        // 1. Odejmij kasę kupującemu
        await db.execute('UPDATE users SET balance = balance - ? WHERE id = ?', [totalCost, userId]);

        // 2. Dodaj kasę sprzedawcom i usuń kupione produkty
        for (let product of products) {
            await db.execute('UPDATE users SET balance = balance + ? WHERE id = ?', [product.price, product.seller_id]);
            await db.execute('DELETE FROM products WHERE id = ?', [product.id]);
        }

        req.session.cart = []; // Wyczyść koszyk po zakupie
        res.send("<h1>Sukces!</h1><p>Kupiono przedmioty. Twoje saldo zostało zaktualizowane.</p><a href='/client/dashboard'>Wróć do sklepu</a>");

    } catch (error) {
        console.error(error);
        res.status(500).send("Błąd transakcji");
    }
};

// Wyświetla stronę doładowania
exports.getAddBalance = (req, res) => {
    res.render('add_balance');
};

// Logika dodawania pieniędzy
exports.postAddBalance = async (req, res) => {
    try {
        const amount = parseFloat(req.body.amount);
        const userId = req.session.userId;

        if (isNaN(amount) || amount <= 0) {
            return res.send("Podaj poprawną kwotę!");
        }

        // Aktualizacja salda w bazie danych
        await db.execute('UPDATE users SET balance = balance + ? WHERE id = ?', [amount, userId]);

        // Przekierowanie z powrotem do dashboardu
        res.redirect('/client/dashboard');
    } catch (error) {
        console.error(error);
        res.status(500).send("Błąd podczas doładowywania konta.");
    }
};