const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 8081;

app.use(require('cors')());
app.use(express.json());
app.use(express.static(__dirname)); 

app.post('/api/orders', (req, res) => {
    const order = req.body;
    console.log('Received order:', order);

    const carsPath = path.join(__dirname, 'cars.json');
    const ordersPath = path.join(__dirname, 'orders.json');

    fs.readFile(carsPath, 'utf8', (err, data) => {
        if (err) return res.json({ success: false, message: 'Read car data failed' });

        let carDB;
        try {
            carDB = JSON.parse(data);
        } catch (e) {
            return res.json({ success: false, message: 'Invalid car data' });
        }
        const vin = order.carVin;
        const quantity = Number(order.quantity) || 1;

        const car = (carDB.cars || []).find(car => car.vin === vin);
        if (!car || !car.available || car.availableCount < quantity) {
            return res.json({ success: false, message: 'Sorry, not enough cars available.' });
        }

        car.availableCount -= quantity;
        if (car.availableCount === 0) car.available = false;

        fs.readFile(ordersPath, 'utf8', (oerr, odata) => {
            let orderArr = [];
            if (!oerr && odata) {
                try {
                    orderArr = JSON.parse(odata);
                } catch (e) { orderArr = []; }
            }

            order.status = "confirmed";
            order.orderDate = new Date().toISOString().split('T')[0];
            orderArr.push(order);

            fs.writeFile(ordersPath, JSON.stringify(orderArr, null, 2), err2 => {
                if (err2) return res.json({ success: false, message: 'Write order failed.' });
                fs.writeFile(carsPath, JSON.stringify(carDB, null, 2), err3 => {
                    if (err3) return res.json({ success: false, message: 'Update car data failed.' });
                    res.json({ success: true, message: 'Order created.', order });
                });
            });
        });
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}/`);
});
